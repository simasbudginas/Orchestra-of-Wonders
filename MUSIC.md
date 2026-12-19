# Music playback

## Recordings and arrangements

The ten listening performances or excerpts under public/recordings have [individual credits](public/recordings/CREDITS.txt). Nine are stereo and the Can-can is mono. The source material does not establish whether the Sugar Plum Fairy and Happy Birthday performances were recorded live. Recording.tsx uses each track’s duration and 110 amplitude values in src/music/waves.json. Playback stops when changing pieces or entering the stage.

The ten interactive scores in src/music/scores.ts each have six independent parts. Their attacks, dynamics, lengths and roles determine stage animation, rhythm cues and lyrics where applicable. See the [listening catalog and selection evidence](docs/catalog.md) for shared repertoire and the distinction between a theme, an arrangement and a recording.

## Sample playback

The original 27 numbered instrument sets hold 453 excerpts. See [the complete credits](public/music/CREDITS.txt) and [version 9 sample changes](docs/audio.md) for the additional guitar, voice and solo violin banks. The first 100 ms of a bank provide an inaudible alignment reference. Subsequent 960 ms or 2880 ms regions follow src/music/bank.ts. Preserve the order, articulation and measured pitch of each recording.

The sampler uses 48 kHz buffers. Its dynamics select or crossfade sample layers. Small deterministic attack differences help the wind and string sections breathe. Ensemble parts feed gain, panning and hall reverb nodes on a single Web Audio timeline. A scored rhythm round plays five accompanying parts continuously. A successful cue enables the selected part until the next cue. A miss never triggers a new attack. Lane speed can increase independently of the song clock. Device timing adjustment is particularly useful with Bluetooth headphones.

## Karaoke and ballet

[Eight song pairs](docs/sing.md) share their arrangement, three-count pickup and synchronized lyrics. The backing track omits the melody. Use node scripts/render-carols.mjs with Playwright, Chromium and FFmpeg with libmp3lame after editing scores. The renderer also prepares the original ballet soundtrack. The [interactive ballet](docs/dance.md) prepares excerpts from stage arrangements.

## Verification

Run npm test for score checks, MP3 coverage, cue accuracy, pause and transport tests. Synthetic decoder fixtures verify timing but cannot establish perceived sound quality. Review the real samples in a browser with the instrument catalog, orchestra and rhythm activities. Listen through headphones and phone speakers before drawing conclusions about tone or loudness.
