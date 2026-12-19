# Version 9 implementation plan and validation record

[Product specification](STEBUKLU_ORKESTRAS_IMPROVEMENT_SPEC.md)

## Audit of 22cb207

The React application switches views by component state in main.tsx. The map query survives refresh, but activity changes have no history entries. The entry screen already has an eight-step optional path with recorded prompts, four solo groups and a family gallery. The map has eleven places and seven secret notes. Academy lessons, family bests, composer pieces, rooms and instrument results use different localStorage records, including unqualified keys for the original solo player. There is no account service. Existing quiz and score identifiers must remain stable.

The activity audit found six Academy activities, seven family games, four solo adaptations, ten stage arrangements with six playable parts each, three rhythm difficulties starting at three inputs, fourteen Academy melodies, twenty-five recognition themes, six illustrated stories, six carols, 27 orchestral instrument banks and nine ballet demonstrations. The lake ends after a short crossing. The owner reported unsatisfying violin timbre and 3D dancers. Human listening and child usability require separate review. The mobile instrument quiz overflow was reproduced at 360 × 640 with 714 px of content in 505 px of available height.

GitHub reports Pages built from the root of gh-pages. The runtime network returned HTTP 403 for the public site. Testing therefore uses the exact branch files under the project prefix on localhost. A cold Chromium run with a 360 × 640 touch viewport, 3× CPU throttling, 120 ms latency and 500,000 bytes/s down transferred 2,919,037 body bytes before idle on a local server without HTTP compression. Largest contentful paint was 5.86 s. The map thumbnail requested a 961,476 byte background, the Academy sprite 625,098 bytes. Target a smaller initial transfer and earlier paint than this baseline. Measure again with the same configuration. These are synthetic observations, not field data.

## Planned increments

| Scope | Dependencies and risks | Verification |
| --- | --- | --- |
| A · Large | Add route history, persistent exits, small shell artwork, scene readiness and recovered errors in the app shell. Retain profile keys. Address quiz layout and instrument fidelity. Existing fixed layouts and delayed audio callbacks need checks. | Baseline 175 passing tests. Exercise back/forward, cold and failed assets, touch and keyboard at small sizes, compare sample sources. |
| B · Large | Extend journey, stage practice and lake progression. Share repertoire and unlocks, improve singing and instrument lessons. Keep score and recording IDs intact. | Check both locales, pack counts, replay, permissions, playback readiness and persisted awards. |
| C · Large | Build a new mouse adventure, music rooms and a 2D choreography alternative. Reuse the sampler, composer, per-player achievements and existing art. Keep the 3D production for comparison. | Complete a touch level, hear its melody in another room after reload, perform a dance and replay. |
| D · Medium | Add optional microphone echo and experimental conducting or arrangement controls, with equally usable non-sensor paths. | Emulate granted, denied and absent APIs. Check capture cleanup, movement alternatives and mute. |
| E · Medium | Versioned profile transfer. Validate before copying records, retain prior profiles and avoid server accounts. | Round-trip, reject invalid inputs and exercise independent profiles. Check both distribution formats. |
## Delivered milestones

### A · Returning to an activity and hearing the instruments

The shell in `src/main.tsx` and `src/village/` restores browser navigation and keeps a way back to the map and home. Scene preparation in `readiness.tsx` decodes essential artwork, retains up to nine image promises, discards failed entries and offers retry after a failure or a 25-second timeout. Small covers replace full scene downloads on the first screen. A delayed hint prepares artwork for a likely next activity when the connection permits. Timed games also prepare their audio before the first cue.

A browser test traversed history in both directions, interrupted the workshop image request and recovered through Retry. The instrument quiz had equal content and available heights at 320 × 568, 360 × 640, 740 × 360 and 1360 × 800. At 360 × 640 the answer area fit in 441 px. Long galleries still allow vertical scrolling.

| Cold start in the audit configuration | Version 8 | Version 9 |
| --- | ---: | ---: |
| Encoded resource body bytes through network idle | 2,919,037 | 983,401 |
| First contentful paint | 2.256 s | 2.084 s |
| Largest contentful paint | 5.856 s | 2.084 s |

The new sample used 66.3% fewer initial body bytes before deferred loading. Use 1 MB and 2.5 seconds to largest contentful paint as initial regression thresholds for this local setup. Repeat any regression across several cold runs. These figures exclude later activities and the standalone build.

The solo violin in `src/music/sampler.ts` uses eleven recorded bowed pitches at two dynamics. Ensemble articulations remain available. A Chromium render of all 29 previews peaked at 0.934. See [measurements, source licenses and listening protocol](audio.md). The euphonium remains an approximation. Digital signal checks cannot assess naturalness.

### B · Learning at a chosen pace

[Rūta's bilingual guide](voices.md) now offers twelve optional steps. The map and free exploration can earn the same milestones. The profile keeps previous award keys. [Journey](screens/journey.png) · [Practice](screens/practice.png) · [Collection](screens/collection.png) · [Guitar](screens/guitar.png) · [Karaoke](screens/karaoke.png)

- `RhythmPractice.tsx` starts with one, two or three lanes and 4, 6 or 8 cues. Speeds are 60, 76 and 92 BPM. The corresponding timing windows are ±480, ±400 and ±320 ms. The full charts still cover ten arrangements, six parts and three difficulty levels. Moon Lake offers three courses with three variants each and saves the current crossing.
- The [shared catalog](catalog.md) starts with ten works. Two, four, six and eight distinct awards each unlock another five. Ten works have full interactive stage arrangements. Shorter excerpts and solo studies also count in the collection. Original work titles remain visible. Guitar and voice activities in `SoundLesson.tsx` introduce open strings and pitch matching.
- [Eight karaoke songs](sing.md) have 18 timed lyric sets, including Lithuanian and English for each song. Singing language defaults to the song's original language. Both a guide and accompaniment are available.

Browser checks covered profile switching and return, beginner rounds and saved results, repeat lake crossings, speed and instrument selection, lesson completion, concert mixing and solo playback. Check the historical references, [rights inventory](../licenses.json) and [narration sources](../public/voices/CREDITS.txt) before expanding the catalog. Direct access to Lithuanian institutional curriculum pages was limited during research.

### C · Making and keeping music

- [Dewdrop trail](screens/trail.png) in `src/trail/` introduces four jumps, safe waiting points, a checkpoint and a hidden star. A touch run collected eight notes and opened the earned melody in My Music.
- [Musician's Home](screens/room.png) in `src/cottage/` supports three rooms, separate soundtracks, favorite pieces and saved compositions. Browser checks changed the soloist and furnishings, saved a melody and restored room state.
- [Family performance](screens/dance.png) shows an original 2D mouse ensemble. [Dance Studio](dance.md) supports nine movements, up to eight in a saved sequence, beat practice and a shared recital. Browser checks covered rehearsal, a family performance, persistence and a return to the 3D option. Keep the 3D production available pending family and ballet teacher review.

### D · Taking turns and conducting

[Conducting](screens/conduct.png) in `src/places/Conduct.tsx` advances an excerpt with taps or keyboard input. Motion is experimental. A simulated motion event and denied permission were tested alongside touch completion of an eight-pulse sequence. Family players can clap and hum together without body tracking. Rhythm echo accepts optional microphone input, taps or Space. A synthetic stream exercised permission, capture, cancellation and cleanup, including leaving the page. Unavailable and denied microphone paths kept manual play accessible. Sensor and microphone processing stays on the device.

### E · Moving a profile

`src/village/transfer.ts` exports a version 1 `orchestra-player` JSON file and validates incoming files up to 5 MiB. The preview creates a separate copy on confirmation, with a new ID. Existing profiles keep their records, including the legacy solo player's keys. Replacing device settings requires a separate choice. A test transferred a profile with a composition into a clean browser context and verified both profiles, progress, room and composition after reload. Automated tests cover invalid files and rollback on storage failure.

Keep exported names and compositions private. Each browser retains local progress. There is no account service or background synchronization. Before adding one, require guardian consent, minimal identifiers, authenticated access to each household, deletion and recovery controls, and an offline queue. Preserve conflicting compositions as separate revisions, combine unique awards, retain best scores and let the household choose between conflicting room layouts. Never silently overwrite a child's work.

## Distribution checks and remaining review

- `npm test` passed 210 tests in 34 files. `npm run build` passed TypeScript and Vite. The lazy Three.js chunk still triggers the 500 kB advisory. There is no separate lint script.
- Playwright drove Linux Chromium with keyboard, mouse and emulated touch. All twelve locations opened under the project prefix at 320 × 568, 740 × 360, 768 × 1024 and 1360 × 820 without horizontal page overflow. Additional checks at 360 × 640 and 390 × 844 covered individual activities. Both interface languages were exercised.
- `npm run portable` produced a standalone HTML file. The extracted ZIP entry matched the source build byte for byte. Chromium loaded it through a loopback server and played a story and music recognition with subsequent networking disabled and no external requests. Mobile file viewers and direct file URLs were outside this test.
- The [offline ZIP](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/zaidimas-9/Stebuklu-orkestras-9.zip?raw=true) contains one HTML file. Archive SHA-256 is `b32462c486a7901197cb89998381872b0e2606c9831dc3427f93830c6adce409`.

Next, verify the live site on physical iOS Safari and Android Chrome, including audio unlock, real microphone delay and motion permissions. Observe first-time six-year-olds and families trying the suggested route and shared controls. Then review the recorded samples on headphones and phone speakers, have native speakers sing the translations and check the synthetic narration, and ask music and dance teachers to review the progression and choreography.
