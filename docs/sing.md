# Singing editions

Both players start each song in its designated singing language, independently of the interface. All eight have Lithuanian and English versions. Two have German originals, for 18 timed texts. No microphone is needed.

| Song ID | Default | Text and adaptation credits | Seconds per mix |
| --- | --- | --- | ---: |
| bells | EN | James Lord Pierpont, 1857, familiar refrain with interjections | 69.408 |
| wish | EN | Traditional English greetings and pudding verses | 86.448 |
| silent | DE | Joseph Mohr, 1816. English version after John Freeman Young, 1859 | 62.856 |
| halls | EN | Traditional English variant after Thomas Oliphant, 1862, sung to the Welsh Nos Galan | 70.608 |
| tree | DE | Ernst Anschütz, 1824. English singing adaptation by the project using familiar phrases | 73.944 |
| joycarol | EN | Isaac Watts, 1719, selected verses with repetitions for Antioch | 67.056 |
| snowflake | LT | Snaigių valsas, original project words and melody, project English adaptation | 17.352 |
| lantern | EN | Little Lantern, original project words and melody, project Lithuanian adaptation | 19.392 |

Historical credits identify the public-domain source tradition. Punctuation, verse selection and familiar sung variants may differ from first editions. For example, [Peter Chubb's CC0 transcription of Stille Nacht](https://github.com/MutopiaProject/MutopiaProject/blob/f0ea248460277d69abe497f962c492d35886b1d4/ftp/GruberFX/stille-orig/stille-orig.ly) credits Gruber and Mohr and documents the voice and guitar setting. The game uses its own arrangement.

All six Lithuanian carol adaptations are credited to Stebuklų orkestras. We could not verify permission for a commonly published Lithuanian adaptation. Treat these as game lyrics. Before wider publication, have a native singing teacher check stress, breathing, the historical variants and any overlap with modern adaptations. Keep the historical text rights separate from [composition credits](../licenses.json), project arrangements, game artwork and [sample credits](audio.md).

## Timing and maintenance

[carols.ts](../src/carols.ts) maps score IDs to editions. Each version has a language, credit, rights category and synchronized lines. Spaces separate words, hyphens separate syllables and each tilde continues a syllable across another melody attack. All attacks must be accounted for. The three count-in chimes take six quarter beats. Subtract that lead-in from the audio position before looking up the current line.

For a new song, provide its score and melody, add its text arrays and edition metadata, and render with `node scripts/render-carols.mjs SONG_ID` using Playwright, Chromium and FFmpeg. Each stereo 48 kHz MP3 pair in `public/karaoke` has the same encoded duration, measured above with ffprobe. The backing track mutes the theme and answer parts.

Extend [karaoke tests](../tests/karaoke.test.ts) with phrase boundaries and held notes. They compare syllables to score onsets and encoded frame counts to score duration plus count-in. This cannot verify pronunciation or perceived latency. Sing through both mixes, check line changes after seeking, and test the next singer's cue at phone size.
