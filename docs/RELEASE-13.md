# The Owl’s story shelf

[Play online](https://simasbudginas.github.io/Orchestra-of-Wonders/) · [Download version 13](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-13.zip)

## Family guide

Open **Stories → All stories**. The shelf has 160 narrated stories in each language. Choose any piece, search by title or composer, or ask **Surprise me** to pick an unfinished story from the current results. The **Unfinished only** filter hides completed entries. Under **Music**, open **Stories for this piece** to go straight to the matching shelf.

Each of the 75 pieces has two new stories. The ten classic stories and the ten original composer book pages remain available. Try these pairs.

| Music | Fairy tale | Discovery |
| --- | --- | --- |
| Eine kleine Nachtmusik | The night watch. Catch the statues dancing. | Leaping over silence. Freeze in the rests. |
| Prélude · Suite I | An orchestra in a case. Count the strings. | How many chairs on stage? Learn how a single cellist can suggest chords. |
| Flee as a Bird | First flight. Help a chick follow its mother. | Measure a flight. Show the opening interval with your wings. |

Each tale has three narrated scenes, a short performance on sampled harp and a question with two illustrated answers. Each discovery has a puzzle, musical context, a listening task, a longer piano or celesta example and a question. The pitch display follows groups of eight notes during the music. Reduced motion keeps the display still. Pause, repeat, advance a line or replay the music at the question. A missed answer allows another attempt. The paired-story button moves between fiction and discovery for the same score.

**Quiz → Discoveries** offers all 75 new musical questions across fifteen five-question rounds. It prioritizes unseen questions including after mixed play, then revisits the oldest. Tap the active filter again to return to the mixed quiz. Easy uses two choices. Medium and hard use three. Listen to the example, use the clue or play the spoken question. The orchestra set remains separate.

## Progress and scope

The whole story shelf and focused discovery quiz are open immediately. The listening room and ordinary mixed quiz still follow the player's unlocked repertoire. Completing a new story can unlock more listening-room pieces. Each successful story has a stable per-profile key under `library:story-`. Existing keys, the ten-story badge and the original recordings are intact. A second badge tracks the full shelf. The three filters for mixed play, orchestra and discoveries share answered IDs, independently of story completion.

Each new discovery question also appears at its story ending. This is one question in two places. Counting unique topics, the mixed quiz grows from 240 at first visit to 947 at full unlock. A topic can also be an existing exercise applied to a different score. The 75 fairy-tale questions stay with their stories so that listeners have enough context.

## Checks

All 297 tests across 43 files passed. The new tests cover per-score coverage, answer uniqueness, both languages, recording durations and cue boundaries, saved progress, search and a full 75-question rotation. FFmpeg decoded all 450 new clips. TypeScript, Vite and both portable builds succeeded. The existing large-bundle warning remains.

Chromium checks covered touch layouts from 320 × 568 to 1366 × 800, landscape and portrait, both languages at a production subpath, the last pair of stories, retry, seeking, highlighted notes, surprise selection, filter switching, a five-question round and progress after reload. Both extracted downloads were served locally with network access disabled after loading the package. All 944 embedded assets matched across builds. Direct file navigation is restricted in the test browser. Physical devices and native-speaker review of every synthetic recording remain unverified.

For offline play on a computer, extract the whole GitHub ZIP and keep **Music.js**, **Stories.js** and **Stebuklu-orkestras.html** together. Open the HTML file. The online version fetches only the current episode. Use the browser link on a phone.
