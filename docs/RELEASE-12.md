# Orchestra of Wonders 12

[Play online](https://simasbudginas.github.io/Orchestra-of-Wonders/) · [Offline ZIP](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-12.zip) · [Implementation plan](PLAN-12.md)

## Choose who plays the tune

1. Open **My home** and choose a piece under **My music**. Open **Parts** using the crown at the top left.
2. Select **Melody** and tap the pianist. With sound enabled, hear the opening of the actual piano part. Try the same line on violin. Tap **Second voice** for the answering phrase or **Bass** for the supporting line. A second pitched player makes these choices available. Invite more friends in **Who will play?**.
3. Add a snare drum or another untuned percussion instrument to get **Rhythm**. The chosen percussionist can tap the tune's rhythm while other percussionists keep their accompaniment.
4. Tap **Play together**. The crown marks the leader. Tap a performer to mute or restore that part. Open **Parts → Auto** to let the game choose again.

| My home | Assigning the tune | Orchestra riddles |
| --- | --- | --- |
| ![A crown marks the melody](screens/v12/hall.png) | ![Guitar on melody, violin on second voice, double bass on bass](screens/v12/parts.png) | ![A clue and illustrated answers](screens/v12/orchestra.png) |

[Assignments](../src/cottage/parts.ts) belong to each musician in the player's room and survive profile export. Reassigning a principal line can exchange the two players' parts. Earlier profiles keep automatic casting. Changes of instrument and departures release conflicting assignments. A pitched ensemble keeps one melody. Bass and melody lines move by octaves into the instrument's playable register. A selected second voice gets the second audible track in a saved composition. The optional [audition](../src/cottage/ensembleAudio.ts) skips opening rests and takes up to 2.4 seconds of notes.

[Playing gestures](../src/cottage/performanceMotion.ts) follow the final part after arrangement and transposition. The audio clock drives bow travel, hand choice, key reach, strikes, pitch and release. A chord produces a single gesture. A drum kit distinguishes the bass pedal, snare and hi-hat. Muting and rests stop playing motions. The free movement, microphone and reduced motion modes stay independent. The movement illustrates phrasing and relative pitch. Fingering and the physical mechanics of playing are approximate.

The three concert rooms now load their own artwork without a furniture layer. The [dollhouse](../src/cottage/Dollhouse.tsx) opens separately through **Map → Daily quests → Decorate the dollhouse**. It still uses each player's saved furniture, arrangements and earned decorations. Changing its room leaves the chosen concert room alone.

## Catch a note

The butterfly staff reserves space for the label throughout the turn. Showing the correct answer or a hint keeps the same drawing scale. The countdown has a separate strip. Short landscape layouts also keep the changing hint text from taking space away from the staff.

![All five lines, the caught note, its name and the timer](screens/v12/catch.png)

## Owl’s Library

Choose **Quiz → Orchestra** for four rounds of five new instrument riddles. Tap the filter again to return to the mixed quiz. Each riddle includes spoken Lithuanian and English versions, illustrated answers, a hint and a six-note musical example. [Question selection and assets](QUIZ-12.md) describes the twenty new cards, profile history and level coverage. The examples use existing credited samples and scores. The 40 new speech clips use the project's [narration pipeline](voices.md).

## Verification

- All 293 tests across 42 files passed. TypeScript, Vite and both portable builds succeeded. The existing 3D module still triggers a bundle size warning.
- Chromium touch checks covered 12 viewport sizes from 320 × 568 to 1600 × 900. Timed and untimed note catching, hints and correct answers kept the staff visible. A full seven-note turn passed while rotating the display.
- Checked all 28 instruments' gestures in Chromium, including both reduced motion controls. A running ensemble responded independently to mute and unmute. The production subpath checks included three and eight musicians, role changes, full screen, the separate dollhouse and saved choices after reload.
- The twenty new questions were played across four rounds, including voice and music playback. All forty MP3 files decoded. Both language layouts were checked at eight viewport sizes.
- Offline testing used extracted packages served locally, with further network requests blocked. Both packages contain the same 494 resources. To play from the GitHub ZIP, extract both files to the same folder and open Stebuklu-orkestras.html. Use the browser link on phones.
- Physical phone testing and native-speaker review of the synthetic narration remain open.
