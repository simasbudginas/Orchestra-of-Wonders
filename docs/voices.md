# Stories and spoken guidance

Six stories and fourteen prompts in each of two languages produce 40 MP3 files in public/stories. The spoken guides include profile setup, twelve journey activities and the encore. No microphone is needed.

An illustrated story combines three spoken scenes, a short musical example and a question in one 48 kHz stereo track. Stage arrangements supply examples by Vivaldi, Mozart, Beethoven, Rossini, Grieg and Tchaikovsky. The Grieg excerpt accelerates and grows louder for contrast. Short guidance tracks are 24 kHz mono at 80 kb/s.

Both voices are synthetic. Lithuanian uses Reginutė 1.0.0 with the LIEPA corpus, Piper and accent corrections. English uses Kokoro-82M 1.0 with af_heart through sherpa-onnx. See [model attribution](../public/voices/CREDITS.txt), [music credits](../public/music/CREDITS.txt) and [setup](../VOICES.md). Check names and word stress with native speakers before relying on the narration in class.

## Rendering

[Story text](../src/places/tales.json) and [guidance](../src/content/prompts.json) use Lithuanian followed by English. A story needs four pairs ending in a question. With Node.js, Playwright, Chromium, FFmpeg and the configured Python environment available, run the following at the project root.

```sh
CHROMIUM_PATH=/usr/bin/chromium node scripts/render-tales.mjs /tmp/istraukos
/tmp/orkestras-tts/bin/python src/content/render_stories.py /tmp/balsai --excerpts /tmp/istraukos
```

Append --ids spring garden to regenerate only the Spring story and the garden prompt. The generator inserts pauses between sentences, filters noise and adjusts loudness. Each [marker array](../src/places/narration.ts) lists the three scene starts, musical example, question and end time in seconds.
