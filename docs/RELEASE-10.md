# Orchestra of Wonders 10

[Play online](https://simasbudginas.github.io/Orchestra-of-Wonders/) · [Get the offline ZIP](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-10.zip) · [Product specification](STEBUKLU_ORKESTRAS_IMPROVEMENT_SPEC.md) · [Previous release](RELEASE-9.md)

This update gives returning players a choice of unfinished adventures, a longer musical journey and personal records to beat. The original twelve guided steps still count. After those steps, the home screen prioritizes missing library discoveries and trail tunes. Other suggestions rotate with the local date. **Another idea** cycles through ten options without waiting for tomorrow.

## A trail that continues

| Player action | Outcome |
| --- | --- |
| Tap the scene or press Space or Up | Jump over a stone to catch a high note. The mouse waits at the first demonstration stone. |
| Stay on the ground | Catch low notes and pass under hanging bells from level 5. |
| Miss a note | End the combo. A collision with a stone or bell also costs one of three hearts. |
| Catch a heart | Restore one heart, or earn 20 extra points at full health. Each eight-note phrase offers one heart and a secret star worth 40 extra points. |
| Collect notes in a row | Earn 10 per note, doubled from the third and tripled from the sixth. Finish the level for 50 points, or 130 for a perfect run. |
| Finish a destination | Add its melody to My Music for use at home. Carry score, combo and remaining hearts into the next level. |
| Leave and return | Resume at a safe checkpoint with the same layout, hearts, score and collected notes. |
| Lose the last heart | Retry that level or start at level one with three hearts and a fresh score. The personal best remains. |

The eight destinations are the meadow, Moon castle, Circus lights, Snow bells, Candy palace, Echo woods, the ballroom and Above the clouds. Each has a tune. Piano, harp and celesta rotate across visits. Levels 1–2 have eight notes. From level 3 a reversed phrase takes the count to sixteen. From level 9 a third phrase plays an octave higher for twenty-four notes. The route cycles through the eight places with changing obstacles. Speed rises through level 16 and then holds steady to keep jumps playable. See [course rules](../src/trail/course.ts) and [melodies](../src/trail/melody.ts).

| Completing a level | Moon castle | Choosing another activity |
| --- | --- | --- |
| ![Trail results](screens/v10/trail.png) | ![Second level](screens/v10/castle.png) | ![Suggested activities](screens/v10/ideas.png) |

## Owl’s Library

- The library offers the first unfinished story. Four additions bring the collection to ten illustrated stories with Lithuanian and English narration. Learn about Jingle Bells, We Wish You a Merry Christmas, Offenbach’s can-can and the classroom melody that became a birthday song.
- **Riddles** contains six narrated adventures with three listening tasks and an ending each. Tap **Read aloud** for the scene, then **Listen** for the examples. Compare tempo, register, a changed note or instrumental tone. Progress returns to the first unsolved scene.
- The eighteen scenes have written plots. Returning to them varies examples and answer positions using unlocked repertoire from the thirty-work catalog. The quiz shuffles thirty questions into rounds of five with a running score.
- See [voice production](voices.md), [story text](../src/places/tales.json) and [adventure scripts and listening rules](../src/places/mysteries.ts).

| Story | Listening task |
| --- | --- |
| ![An illustrated story](screens/v10/story.png) | ![Listening adventure](screens/v10/riddles.png) |

## Records and replay

From home, select **Awards → Records**. The map calls the same panel **Achievements**. Select any row to play. The board lists dated records first, newest first, followed by challenges yet to try. The [22 entries](../src/village/RecordBoard.tsx) include four solo and six shared variants with separate scores.

| Activity | Reason to play another round |
| --- | --- |
| Moon Lake, instrument challenge and Owl’s riddles | Improve an unassisted or first-try streak. Lake crossings carry the streak forward. |
| Fox’s Workshop | Continue beyond four orders with new phrases, rearranged choices and a bonus for playing by ear. |
| Note Academy | Keep scoring across ear, memory, piano or note-catching rounds with varied material. |
| Rhythm practice and full tours | Follow a sequence of works and changing parts. At least 50% accuracy carries the total forward. A lower result starts a fresh score on the next attempt. |
| Solo and family rounds | Keep the group and settings for the next round and build a total. Shared scores belong to the active profile. |
| Music creation and free singing | Explore without a competitive score. |

The game stores a positive personal best, its timestamp and a level or round where applicable. Equal scores keep the first date. Older saves retain their progress without invented dates. Dates come from the device clock and display in the selected language. Some session totals, including workshop, quiz, academy and family scores, reset when leaving. The bests persist. Profile export and import carry the record book and trail checkpoint. Storage is local to the browser and site. See [transfer instructions](../README.md#save-and-transfer-a-profile).

| Playing together | Returning to a challenge |
| --- | --- |
| ![Family games](screens/v10/family.png) | ![Records after six workshop orders](screens/v10/records.png) |

## Distribution and checks

Use the browser link on a phone. For a computer, extract the whole GitHub ZIP and keep **Music.js** beside **Stebuklu-orkestras.html**. Open the HTML in a browser. The companion file keeps each file below GitHub’s size limit without recompressing recordings. Run `npm run portable -- --archive` to recreate the pair, or `npm run portable` for one self-contained HTML file. The website uses the separate `dist/` build.

- 249 tests in 37 files passed, including simulated completion of levels 1–32, checkpoint recovery, records, ties and profile compatibility. TypeScript, Vite and both portable builds passed. Vite reports a size advisory for the 3D module.
- Chromium checks used touch emulation and keyboard input, including 320 × 568 portrait and 740 × 360 landscape. Longer collections scroll. Checks covered a perfect 360-point opening level, progression, reload, loss and retry, narrated scenes, listening tasks, quiz continuation, a six-order workshop session and the record board.
- A profile imported into a clean browser kept a level-five checkpoint with two hearts, a dated record, the selected room and a composition.
- Both portable packages were served locally and exercised with external networking disabled. Narration, examples and trail startup worked. Managed Chromium blocked direct file URLs. Physical phone testing, a child playtest and native-speaker review of the synthetic narration remain open.
