"""Render narration MP3s and their sentence marks. See VOICES.md for dependencies."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

import numpy as np


def check(path, expected):
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != expected:
        raise ValueError(f'Unexpected SHA-256 for {path.name}')


def english(root):
    import sherpa_onnx as sh

    model = root / 'kokoro-multi-lang-v1_0'
    check(model / 'model.onnx', 'b40f62b166ac8164b0627ef48a0b358eda0985e272fb03ef5252e7206305da11')
    check(model / 'voices.bin', '1c5a5b983d3d50d8586d437a51f3faa2da7919ce76a013c081e65671a3447c29')
    check(model / 'tokens.txt', '6ebb6bb288f20f3ae8d004d3c2ca27697da27c037d75e81a60e2a6a663f95425')
    check(model / 'lexicon-us-en.txt', '7daaab53a181be9885b853a8582bf1838186317e5dadacbcef9c426d6fa0da14')
    config = sh.OfflineTtsKokoroModelConfig(
        model=str(model / 'model.onnx'), voices=str(model / 'voices.bin'),
        tokens=str(model / 'tokens.txt'), data_dir=str(model / 'espeak-ng-data'),
        lexicon=str(model / 'lexicon-us-en.txt'), lang='en-us',
    )
    engine = sh.OfflineTts(sh.OfflineTtsConfig(
        model=sh.OfflineTtsModelConfig(kokoro=config, num_threads=2), max_num_sentences=1))
    # US English speaker IDs, assigned per musician.
    speakers = [3, 5, 16, 14, 2, 9, 3, 5, 14, 2, 16, 18, 18, 14, 3, 5, 16,
                18, 2, 14, 5, 3, 18, 9, 16, 9, 2]

    def render(sentence, instrument):
        # Resolve homographs in the source pronunciation dictionary.
        sentence = re.sub(r'\bbass\b', 'base', sentence)
        sentence = re.sub(r'\bC\b', 'see', sentence)
        sentence = sentence.replace('the A that', 'the ay that')
        sentence = sentence.replace('’', "'")
        return np.asarray(engine.generate(sentence, sid=speakers[instrument], speed=.89).samples,
                          dtype=np.float32)

    return 24000, render


def lithuanian(root, *, accents=None):
    from piper_tts import PiperVoice, SynthesisConfig
    from piper_tts.config import PiperConfig
    import onnxruntime as ort

    model = root / 'lt_LT-reginute1-medium.onnx'
    config = root / 'lt_LT-reginute1-medium.onnx.json'
    check(model, '0417c4ef351686ec0b0e7bf63426aefc72faea4a7693cfcb2f01ea8f6ee986ee')
    check(config, 'cce5719a544d416fb9c1992013a568215caf4d236117f58b459ce780d049bba9')
    settings = json.loads(config.read_text(encoding='utf-8'))
    # The GitHub export expects pre-phonemized tokens. Piper now ships the
    # Lithuanian phonemizer and its accent dictionary as an explicit mode.
    settings['phoneme_type'] = 'lithuanian'
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    engine = PiperVoice(
        session=ort.InferenceSession(str(model), sess_options=options, providers=['CPUExecutionProvider']),
        config=PiperConfig.from_dict(settings),
    )

    from piper_tts.phonemize_lithuanian import LithuanianPhonemizer

    phonemizer = LithuanianPhonemizer(espeak_data_dir=engine.espeak_data_dir)
    if accents:
        # Keep context-specific accents local to this recording session.
        phonemizer.dictionary.update(accents)

    def render(sentence, _):
        config = SynthesisConfig(normalize_audio=False, length_scale=1.5, noise_scale=.54, noise_w_scale=.52)
        phrases = (engine.phonemes_to_ids(part) for part in phonemizer.phonemize(sentence) if part)
        return np.concatenate([engine.phoneme_ids_to_audio(ids, config) for ids in phrases])

    return 22050, render


def write_clip(path, speech, rate):
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / 'speech.mp3'
        # Speech-focused low cut, gentle presence boost and loudness matching.
        effects = 'highpass=f=73,equalizer=f=3000:t=q:w=1:g=1.35,loudnorm=I=-18:LRA=7:TP=-2'
        subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1',
                        '-i', 'pipe:0', '-af', effects, '-ar', str(rate), '-ac', '1', '-codec:a',
                        'libmp3lame', '-b:a', '64k', str(target)],
                       input=speech.astype('<f4').tobytes(), check=True)
        path.write_bytes(target.read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('lang', choices=['lt', 'en'])
    parser.add_argument('models', type=Path)
    parser.add_argument('--dest', type=Path, default=Path('public/voices'))
    parser.add_argument('--timings', type=Path, default=Path('src/content'))
    parser.add_argument('--ids', nargs='+', type=int)
    args = parser.parse_args()
    output = args.dest / args.lang
    output.mkdir(exist_ok=True, parents=True)
    args.timings.mkdir(exist_ok=True, parents=True)
    cue_path = args.timings / f'{args.lang}.json'
    cues = json.loads(cue_path.read_text()) if cue_path.exists() and args.ids else {}
    data = subprocess.check_output(['node', '--input-type=module', '-e',
        'import { instruments } from "./src/instruments.ts"; console.log(JSON.stringify(instruments))'])
    rate, render = (english if args.lang == 'en' else lithuanian)(args.models)
    for instrument in json.loads(data):
        i = instrument['id']
        if args.ids and i not in args.ids:
            continue
        text = instrument['intro'][int(args.lang == 'en')]
        chunks = [np.zeros(round(rate * .12))]
        marks = []
        for sentence in re.split(r'(?<=[.!?])\s+', text):
            marks.append(round(sum(map(len, chunks)) / rate, 3) if marks else 0)
            samples = render(sentence, i)
            if not np.all(np.isfinite(samples)) or not np.any(abs(samples) > .02):
                raise ValueError(f'Silent or invalid audio for {sentence}')
            # Trim very long leading/trailing silences but preserve weak
            # consonants. Keep a predictable pause at sentence boundaries.
            idx = np.flatnonzero(abs(samples) >= .003)
            start = max(0, idx[0] - round(rate * .08))
            stop = min(len(samples), idx[-1] + round(rate * .14))
            samples = samples[start:stop]
            chunks.extend([samples, np.zeros(round(rate * .35))])
            print(i, round(len(samples)/rate, 2), round(len(sentence)*rate/len(samples), 2), sentence,
                  flush=True)
        speech = np.concatenate(chunks)
        write_clip(output / f'{i}.mp3', speech, rate)
        cues[str(i)] = marks
        print(args.lang, i, round(len(speech)/rate, 2), flush=True)

    lines = [f'  "{key}": {json.dumps(cues[key])}' for key in sorted(cues, key=int)]
    cue_path.write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf-8')


if __name__ == '__main__':
    main()
