# Instrument audio and verification

[Sample credits](../public/music/CREDITS.txt) list source revisions, filenames in playback order, creators, licenses and processing. Retain them with redistributed audio. [Listening performances](../public/recordings/CREDITS.txt), [narration](../public/voices/CREDITS.txt) and [karaoke mixes](sing.md) have separate provenance. The sampler loads local MP3 banks on demand. Only the optional build script downloads source WAVs.

## Lesson additions

These stereo 48 kHz MP3 durations include encoder padding, measured with ffprobe. Bank 29 is a second sound for instrument 0. There are 29 instruments.

| File | Seconds | Content | Source and terms |
| --- | ---: | --- | --- |
| 27.mp3 | 17.424 | E2, A2, D3, G3, B3, E4 nylon guitar plucks | [quartertone, ClassicalGuitar MultiSampled](https://freesound.org/people/quartertone/packs/11573/) via Nicholaus P. Brosowsky, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| 28.mp3 | 14.544 | Sung open vowel on C4 through G4 | Karoryfer Samples, [Hadzi-Fia](https://github.com/sfzinstruments/legato_vocal_tutorial/tree/fac6461ee4c7f498b23246eced644616fa58d2ec), [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| 29.mp3 | 63.504 | Eleven bowed pitches from G3 to C6 at two dynamics | Sam Gossner and Simon Dalzell, sample cutting by Elan Hickler, [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e), CC0 |

Run `python3 scripts/lesson-samples.py` with Python 3.10+, NumPy, SciPy and FFmpeg to rebuild. The script trims, filters, level-matches and fades samples. Each bank starts with a 100 ms alignment region. Notes occupy up to 2.84 seconds in each 2.88-second slot. Keep pitch measurements and slot order in sync with [bank.ts](../src/music/bank.ts).

## Violin comparison

The existing sampler already uses recorded instruments. Short classroom violin notes previously triggered section spiccato. [renderPart](../src/music/sampler.ts) now selects a single soft or strong bowed take for violin parts without an ensemble role. Scored ensemble parts retain their section articulations. The euphonium remains a processed tenor trombone approximation.

A seven-second stereo render of each instrument preview at 48 kHz in Chromium gave a maximum absolute sample value of 0.934 across 29 previews. Violin peak changed from 0.610 to 0.527 and RMS from 0.086 to 0.090. These are digital level checks only. They do not measure perceived quality, simultaneous mixes or speaker performance.

Human listening remains open. Compare the solo against the credited John Harrison performance of Vivaldi's Spring, then compare the classroom and ensemble attacks at matched volume. Review all previews, sustained and repeated notes, speech over music, mute, pause and navigation on headphones, phone and desktop speakers. Record reviewer, device, browser and any harsh attacks, clicks, masked speech or timing issues before audio sign-off.
