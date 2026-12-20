"""Generate bilingual story and activity narration. See docs/voices.md."""

import argparse
import json
from pathlib import Path
import re
import subprocess

import numpy as np

from render import lithuanian, english


ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'public/stories'
MARKS = ROOT / 'src/places/narration.ts'
RATE = 48000
# Context-specific accents for names, homographs and missing dictionary words.
ACCENTS = {
    'mėgstama': (0, 'ˈ'), 'šuoliuojančius': (1, 'ˈ'), 'oloje': (2, 'ˋ'),
    'apie': (1, 'ˌ'), 'peras': (0, 'ˈ'), 'perą': (0, 'ˈ'), 'garsesnė': (2, 'ˌ'),
    'vivaldis': (1, 'ˌ'), 'žvaigždės': (0, 'ˌ'), 'bethovenas': (0, 'ˈ'),
    'grigas': (0, 'ˈ'), 'rosinis': (1, 'ˈ'), 'čelesta': (1, 'ˋ'), 'čelestos': (1, 'ˋ'),
    'natų': (1, 'ˌ'), 'pagrok': (1, 'ˈ'), 'lapino': (0, 'ˈ'), 'suderink': (1, 'ˋ'),
    'atsakyk': (2, 'ˈ'), 'įsimink': (2, 'ˌ'),
    'užsimerk': (2, 'ˌ'), 'linksmai': (1, 'ˌ'), 'įspėdavo': (1, 'ˈ'),
    'varpeliais': (1, 'ˌ'), 'figomis': (0, 'ˋ'), 'skanėsto': (1, 'ˌ'),
    'ofenbachas': (0, 'ˈ'), 'operete': (3, 'ˋ'), 'kankaną': (1, 'ˌ'),
    'pašokdink': (2, 'ˋ'), 'uždainuos': (2, 'ˌ'), 'sveikindavosi': (0, 'ˈ'),
}


def pcm(data, rate):
    """Use one sample clock for cues, narration, stereo excerpts and pauses."""
    fx = ('highpass=f=70,equalizer=f=2900:t=q:w=1:g=1.0,'
          'loudnorm=I=-20:LRA=8:TP=-2.5')
    audio = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1',
        '-i', 'pipe:0', '-af', fx, '-ar', str(RATE), '-f', 'f32le', 'pipe:1'
    ], input=data.astype('<f4').tobytes())
    return np.frombuffer(audio, dtype='<f4')


def speak(line, rate, render):
    chunks = []
    # In English, the note "do" sounds like "dough", not the verb.
    line = line.replace("hear do or sol", "hear dough or sol")
    line = line.replace('...', '.').replace('„', '').replace('“', '')
    for sentence in re.split(r'(?<=[.!?])\s+', line):
        samples = render(sentence, 0)  # instrument 0 uses Kokoro af_heart
        if not np.all(np.isfinite(samples)) or np.max(np.abs(samples)) < .02:
            raise ValueError(f'Invalid audio for {sentence}')
        sounding = np.flatnonzero(abs(samples) >= .002)
        start = max(0, sounding[0] - round(rate * .06))
        stop = sounding[-1] + round(rate * .11)
        if chunks:
            chunks.append(np.zeros(round(rate * .25)))
        chunks.append(samples[start:stop])
    return pcm(np.concatenate(chunks), rate)


def music(path):
    data = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
        '-ar', str(RATE), '-ac', '2', '-f', 'f32le', 'pipe:1'])
    return np.frombuffer(data, dtype='<f4').reshape(-1, 2)


def encode(filename, samples):
    stereo = samples.ndim == 2
    if not np.isfinite(samples).all() or np.max(abs(samples)) >= 1:
        raise ValueError(f'Clipped or invalid mix for {filename}')
    flags = ['-q:a', '5'] if stereo else ['-ar', '24000', '-b:a', '80k']
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
        '-ac', str(2 if stereo else 1), '-i', 'pipe:0', '-codec:a', 'libmp3lame',
        *flags, str(DEST / filename)
    ], input=samples.astype('<f4').tobytes(), check=True)
    print(filename, round(len(samples)/RATE, 3), flush=True)


def tell(name, spoken, excerpt):
    chunks = []
    times = []
    for i, part in enumerate(spoken[:3] + [excerpt, spoken[3]]):
        times.append(round(sum(map(len, chunks))/RATE, 3))
        if i == 0:
            chunks.append(np.zeros((int(.12*RATE), 2)))
        chunks.append(part if i == 3 else np.repeat(part[:, None], 2, axis=1))
        chunks.append(np.zeros((round(RATE * (.45 if i in (2, 3) else .32)), 2)))
    times.append(round(sum(map(len, chunks))/RATE, 3))
    encode(name, np.concatenate(chunks))
    return times


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path)
    parser.add_argument('--excerpts', type=Path, default=Path('/tmp'))
    parser.add_argument('--ids', nargs='+', help='Render only selected story or prompt IDs')
    args = parser.parse_args()
    DEST.mkdir(exist_ok=True, parents=True)
    prompts = json.loads((ROOT / 'src/content/prompts.json').read_text(encoding='utf-8'))
    stories = json.loads((ROOT / 'src/places/tales.json').read_text(encoding='utf-8'))
    times = {}
    if args.ids:
        unknown = set(args.ids) - (prompts.keys() | stories.keys())
        if unknown:
            parser.error(f'Unknown IDs {unknown}')
        # A new story has no markers yet. Keep existing entries on partial renders.
        times.update(json.loads(MARKS.read_text(encoding='utf-8').split(' = ', 1)[1]))
    for n, lang in enumerate(['lt', 'en']):
        rate, render = english(args.models) if n else lithuanian(args.models, accents=ACCENTS)
        for key, text in prompts.items():
            if args.ids and key not in args.ids:
                continue
            voice = speak(text[n], rate, render)
            encode(f'guide-{key}-{lang}.mp3', np.pad(voice, (4800, 9600)))
        for key, text in stories.items():
            if args.ids and key not in args.ids:
                continue
            excerpt = music(args.excerpts / f'stories8-{key}.wav')
            voice = [speak(pair[n], rate, render) for pair in text]
            times.setdefault(key, [[], []])[n] = tell(f'{key}-{lang}.mp3', voice, excerpt)
    write_marks(times)


def write_marks(times):
    # Keep one entry per story and allow partial re-renders to read this as JSON.
    lines = [f'  "{key}": {json.dumps(value)}' for key, value in times.items()]
    header = ('// Generated by src/content/render_stories.py. Seconds from MP3 start.\n'
              '// prettier-ignore\nexport const timings: Record<string, number[][]> = {\n')
    MARKS.write_text(header + ',\n'.join(lines) + '\n}\n', encoding='utf-8')



if __name__ == '__main__':
    main()
