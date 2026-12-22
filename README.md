# Stebuklų orkestras · Orchestra of Wonders

[Play in your browser](https://simasbudginas.github.io/Orchestra-of-Wonders/) · [Download version 13 for offline play](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-13.zip) · [Product specification](docs/STEBUKLU_ORKESTRAS_IMPROVEMENT_SPEC.md) · [Version 13 changes and checks](docs/RELEASE-13.md)

A bilingual music playground for children from age six and their families. Open the browser link on a phone. To play offline on a computer, **extract the entire ZIP**. Keep **Music.js** and **Stories.js** beside **Stebuklu-orkestras.html** and open the HTML file in a browser. The online edition loads assets as needed. Some mobile file viewers disable JavaScript, so use the browser link on a phone.

## First session

1. Choose your portrait on the welcome screen or select **Add player** for a separate profile. On your first visit, pick a picture and tap **Play**. A nickname is optional. The language switch offers Lithuanian and English. Tap **Explain** to hear Rūta the conductor.
2. **My journey** suggests the first unfinished step. Touch seven flowers, listen for direction at Moon Lake, hear and repeat notes and rhythm, explore a story, remember a phrase, repair a lyre and play a little concert. Then collect a tune on the Dewdrop trail, practice rhythm, dance and save a composition. Completing the activities through the map also counts. After twelve steps, revisit unfinished discoveries or tap **Another idea**.
3. **Solo** groups activities into Play, Learn, Create and Stage. The map opens twelve places. Try the instrument challenge, play the six open strings on a classical guitar or match a sung vowel. The library has [160 narrated stories](docs/RELEASE-13.md), six listening adventures and a collection that grows from 15 works to 75. Try **Stories → All stories** or **Quiz → Discoveries** for the 75 new musical questions. The [20 instrument riddles](docs/QUIZ-12.md) are in **Quiz → Orchestra**. Conduct a story excerpt one beat at a time.
4. **Together** offers local shared-device games, family dancing and an ensemble. Try **Name that tune → 2 notes** and ask for extra clues. Pass a rhythm, clap in turn, play separate duet parts or sing with the lyrics. Use a larger screen or landscape for simultaneous parts.
5. Under **My home**, choose a room. Tap a friend to choose a name, color, outfit and one of 28 instruments. Invite up to eight musicians. Choose or write a song in **My music**. Open **Parts**, choose a line and tap a portrait to hear it. **Play together** starts the performance. A crown marks the leader. Tap a musician to mute or restore their part. Try **Full screen** or let the musicians move to sounds around you using the optional microphone. The full composer keeps drafts and exports WAV, MIDI and printable scores. Earlier decorations can be edited in **Map → Daily quests → Decorate the dollhouse**.

## Playing and practicing

- Dewdrop trail starts with three hearts. Tap or use Space or Up to jump for high notes. Stay on the ground for low notes and to pass under hanging bells. Each eight-note phrase offers a heart. Complete a level to add its tune to My Music and keep moving through eight destinations. Return later to resume at a checkpoint. Explore the map for another seven-note discovery.
- Rhythm Adventure begins with one button. Try the demonstration, choose from three speeds and stay at the same level as long as desired. Full arrangements offer A S D, A S D F and A S D F G by default. Change the key bindings and device timing adjustment in settings. Missing a cue leaves the selected part silent while the accompaniment advances.
- Note Academy has six activities. Compare DO and SOL, read clefs, explore accidentals, catch notes with or without a time limit and repeat a phrase. In [Little Concert](docs/ACADEMY-11.md), practice waits for the player while performance follows the score. Progress shows first attempts and awards for individual lessons.
- Christmas Karaoke has eight songs and eighteen timed lyric sets. A song starts in its original language. Both guided and backing mixes have a count-in. Dance Studio teaches nine movements and plays a custom routine in 2D. The earlier 3D production is available for comparison.

## Save and transfer a profile

Open **Awards → Records** from the home screen to see personal bests, dates and untried challenges. Tap a row to play. A tie keeps the original date. Some round totals restart when you leave a game. Records are local to the browser and site. No account, password, advertising, purchases or server database is required. Private browsing, clearing storage, opening a different local file or changing domains can affect access to progress.

Choose **My profile → Export**. Move the JSON file privately to the second device. Choose **Import**, review the preview and press **Add**. Import always creates a separate profile. No previous work is merged or deleted. The optional settings checkbox replaces device preferences. Keep a safe copy before clearing site data. There is no automatic cloud sync. Microphone and motion input are optional and processed locally. See [data handling and controls](docs/RELEASE-9.md).

## Adding music

See the [shared score guide](docs/catalog.md#adding-a-short-score) for the compact notation, source credits and activity eligibility. An addition can appear in the library, quiz, room, family games and keyboard lessons.

## Development

All engineering material must be written in English, including technical documentation, code, identifiers, comments, test names, agent instructions and commits. Localize player-facing strings, speech and accessible labels in Lithuanian and English. Keep original titles, names and authentic lyrics in their appropriate language. See [AGENTS.md](AGENTS.md).

Use Node.js 24 and run the following in the project directory.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
npm run portable
```

| Command | Output |
| --- | --- |
| npm run build | TypeScript check and Vite site in dist/ |
| npm run preview | Local HTTP preview of dist/ |
| npm run portable | Single HTML file under release/ |
| npm run portable -- --archive | Offline HTML with Music.js and Stories.js under release/archive/ |
| npm run portable -- --academy | Standalone Note Academy |
| npm run portable -- --karaoke | Standalone Christmas Karaoke |
| npm run portable -- --composer | Standalone Composer’s Studio |

Deploy the contents of dist/ at the root of gh-pages, with .nojekyll, keeping the directory structure. GitHub Pages serves the project subpath with relative URLs. The site in dist/ needs an HTTP server. The manifest supports a home-screen shortcut. Both portable builds include all music and artwork.

## Engineering map

| Modules | Responsibility |
| --- | --- |
| main.tsx, ui.tsx, village/ | Routes, browser history, map, local profiles, the journey and loading states |
| academy/, Learning.tsx, SoundLesson.tsx | Ear training, staff, pitch, instrument previews, keyboard and voice |
| catalog/, places/, family/ | [Repertoire, listening prompts and unlocks](docs/catalog.md), lake, workshop, story conducting and shared games |
| trail/, cottage/, composer/ | Side-scrolling garden, room assignments, editor, drafts and exports |
| Concert.tsx, stage/, models/, music/ | [Scores, recordings and sample playback](MUSIC.md), clock-driven 3D players |
| rhythm.ts, RhythmGame.tsx, RhythmPractice.tsx | Audio-clock challenges, scoring and practice. Increment chartVersion if full-score timing changes |
| Studio.tsx, ballet/ | [Movement, poses and rehearsal](docs/dance.md) |
| carols.ts, Karaoke.tsx, useTrack.ts | [Lyrics, timing and recordings](docs/sing.md) |
| content/, public/voices/, public/stories/ | [Instrument voices](VOICES.md) and [spoken guidance](docs/voices.md) |

Use asset() for runtime media paths and register new formats in scripts/portable.mjs. Run scripts/cover-sizes.sh and scripts/singing-thumbnails.sh with ImageMagick when changing source covers. Check both the website and an offline build after asset changes.

## Credits and previous editions

[Rights inventory](licenses.json) · [Sample sources](public/music/CREDITS.txt) · [Performance credits](public/recordings/CREDITS.txt) · [Voice sources](public/voices/CREDITS.txt) · [Library notices](public/NOTICES.txt) · [Audio review](docs/audio.md)

- [Version 12](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-12.zip) · [Version 12 notes](docs/RELEASE-12.md)
- [Version 11](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-11.zip) · [Version 11 notes](docs/RELEASE-11.md)
- [Version 10](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-10.zip) · [Version 10 notes](docs/RELEASE-10.md)
- [Version 9](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/zaidimas-9/Stebuklu-orkestras-9.zip?raw=true) · [Version 9 notes](docs/RELEASE-9.md)
- [Version 8](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/zaidimas-8/Stebuklu-orkestras-8.zip?raw=true) · [Version 8 specification](docs/ZAIDIMAS-8.md)
- [Version 7](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/zaidimas-7/Stebuklu-orkestras-7.zip?raw=true) · [Christmas Karaoke 7](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/karaoke-7/Kaledine-karaoke-7.zip?raw=true)
- [Version 6](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-6.zip) · [Composer 6](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/kompozitoriaus-studija-6.zip) · [Academy 6](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/natu-akademija-6.zip)
- [Version 5](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-5.zip) · [Academy 5](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/natu-akademija-5.zip)
