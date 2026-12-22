# Stories and spoken guidance

In the original public/stories folder, each language has ten stories, fourteen guidance prompts, twenty-four adventure tracks and ninety-four quiz prompts. Together they make **284 MP3 files** in public/stories. The [Owl quiz](QUIZ-12.md) uses short copies of the ten story endings for picture questions. These clips work even when a host does not support seeking. The twenty [orchestra questions](../src/places/owlOrchestra.ts) have their own dialogue in each language. An optional six-note example plays separately with the local instrument sampler. The spoken guides include profile setup, twelve journey activities and the encore. No microphone is needed.

An illustrated story combines three spoken scenes, a short musical example and a question in one 48 kHz stereo track. Stage arrangements supply examples by Vivaldi, Mozart, Beethoven, Rossini, Grieg, Tchaikovsky, Pierpont, Offenbach and the Hill sisters, plus a traditional English carol. The Grieg excerpt accelerates and grows louder for contrast. Short guidance tracks are 24 kHz mono at 80 kb/s.

Each of the six [listening adventures](../src/places/mysteries.ts) has three spoken questions and a closing scene. The player starts the musical examples separately. This lets the game vary the examples and repeat them without speaking over the music.

Both voices are synthetic. Lithuanian uses Reginutė 1.0.0 with the LIEPA corpus, Piper and accent corrections. English uses Kokoro-82M 1.0 with af_heart through sherpa-onnx. See [model attribution](../public/voices/CREDITS.txt), [music credits](../public/music/CREDITS.txt) and [setup](../VOICES.md). Check names and word stress with native speakers before relying on the narration in class.

## Rendering

[Story text](../src/places/tales.json) and [guidance](../src/content/prompts.json) use Lithuanian followed by English. A story needs four pairs ending in a question. With Node.js, Playwright, Chromium, FFmpeg and the configured Python environment available, run the following at the project root.

```sh
CHROMIUM_PATH=/usr/bin/chromium node scripts/render-tales.mjs /tmp/istraukos
/tmp/orkestras-tts/bin/python src/content/render_stories.py /tmp/balsai --excerpts /tmp/istraukos
/tmp/orkestras-tts/bin/python src/content/render_mysteries.py /tmp/balsai
/tmp/orkestras-tts/bin/python src/content/render_quiz.py /tmp/balsai
node scripts/quiz-clips.mjs
```

Use `--ids spring garden` with render_stories.py to regenerate only the Spring story and the garden prompt. Use `--episodes 0 1` with render_mysteries.py for the first two adventures. Use `--ids count tempo fact-elise orchestra-7` with render_quiz.py to replace just those questions in both languages. The generator inserts pauses between sentences, filters noise and adjusts loudness. Each [marker array](../src/places/narration.ts) lists the three scene starts, musical example, question and end time in seconds.

## Catalogue episodes

[Version 13](RELEASE-13.md) adds 150 stories and 75 question clips per language under `public/chapters`. These 450 files complement the original 284 recordings. The new stories total about 72 minutes in Lithuanian and 67 minutes in English including music. The local voices and sample sources above also apply to these tracks.

For each stable work ID in the [catalogue](catalog.md), add one entry to [adventures.json](../src/places/adventures.json) and one to [discoveries.json](../src/places/discoveries.json). Each string pair is Lithuanian followed by English. A fairy tale needs a title, three lines, three scene symbols, a question and two answers. A discovery needs a title, opening, question and three answers. Each answer has a symbol and two labels. Put the correct answer first. The game shuffles its position. [Episode assembly](../src/places/episodes.ts) uses the catalogued musical context and listening cue. Override tasks that need interactive tempo or instrument controls. Check the actual excerpt and adapt prompts that refer to later bars.

Run the following from the project root using the same model setup as the original stories. Use a fresh working folder after changing models, pronunciation rules or sample processing. The cache uses the language and line text to reuse unchanged speech.

```sh
CHROMIUM_PATH=/usr/bin/chromium node scripts/render-chapters.mjs /tmp/chapters
/tmp/orkestras-tts/bin/python src/content/render_chapters.py /tmp/balsai /tmp/chapters lt
/tmp/orkestras-tts/bin/python src/content/render_chapters.py /tmp/balsai /tmp/chapters en
npm test
```

The first command renders the game's sampled instruments from the same score timing used in the pitch display. Use `--script-only` for script revisions with unchanged WAV files. The Python step produces mono 24 kHz MP3 at 64 kb/s, alternate standalone question clips and language-specific cue sheets. Commit the MP3s and both marker files alongside the texts. A normal build requires no voice models or generation services.
