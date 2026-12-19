# Instrument narration

The 27 orchestral introductions in src/instruments.ts each have a Lithuanian and an English track. Reginutė and several Kokoro speakers are synthetic voices. Pronunciation and stress can be imperfect, particularly for proper names. See [model and data credits](public/voices/CREDITS.txt). The guitar and singing lessons also have playable recorded notes, documented in [lesson audio](docs/audio.md).

## Tracks and sentence markers

The game uses local mono 64 kb/s MP3 recordings under public/voices/lt and public/voices/en. Instrument IDs 0 through 26 correspond to the numbered filenames. Lithuanian audio uses 22.05 kHz and English 24 kHz. The target level is −18 LUFS. The current sentence is highlighted and can be replayed. A stored narration rate from 0.8× to 1.2× leaves music tempo unchanged.

The matching arrays in src/content/lt.json and src/content/en.json hold sentence start times in seconds. Each begins at zero. To replace a track with a human recording, keep its ID and update the script, marks and attribution.

The Academy uses public/academy/voice-lt.mp3 and voice-en.mp3 at 24 kHz, 80 kb/s mono. Each holds seven 0.8-second slots, including trailing silence. The seventh syllable is SI in Lithuanian and TI in English. Preserve the spacing or adjust voiceSlot in src/academy/sound.ts.

## Reproduction

The generator uses Node.js 24, Python 3.12 and FFmpeg 7.1.5 with libmp3lame. No speech engine is needed at runtime.

```sh
python3 -m venv /tmp/orkestras-tts
/tmp/orkestras-tts/bin/python -m pip install piper-tts==1.9.1 onnxruntime==1.32.0 sherpa-onnx==1.12.29 numpy==2.5.5
```

Place the following in a model folder such as /tmp/balsai.

- [Reginutė 1.0.0](https://github.com/RobertasTa/reginute/releases/tag/v1.0.0) provides lt_LT-reginute1-medium.onnx and its .onnx.json configuration. The renderer uses the Lithuanian Piper phonemizer and accent dictionary.
- Extract the [Kokoro model bundle](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2) as kokoro-multi-lang-v1_0. The archive SHA-256 is 60703707bc05ccd48d60e1eb723f38b07d6e474795a0b6a588d7220400e0f7a4. The renderer checks the main files for both models.

These commands overwrite instrument tracks and their timing data. Append --ids 0 7 to restrict the render to violin and clarinet. Use --dest /tmp/listen --timings /tmp/listen for an isolated render.

```sh
/tmp/orkestras-tts/bin/python src/content/render.py lt /tmp/balsai
/tmp/orkestras-tts/bin/python src/content/render.py en /tmp/balsai
npm test -- src/content/voices.test.ts
```

The distribution excludes models and training data. Review sound, terminology, pronunciation and usage rights after rendering. See [story production](docs/voices.md) for additional tracks.
