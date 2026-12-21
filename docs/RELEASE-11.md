# Orchestra of Wonders 11

[Play online](https://simasbudginas.github.io/Orchestra-of-Wonders/) · [Offline ZIP](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-11.zip) · [Implementation plan](PLAN-11.md) · [Original specification](STEBUKLU_ORKESTRAS_IMPROVEMENT_SPEC.md)

![A performance in the attic](screens/v11/theatre.png)

## First visit and returning players

Create a portrait, give it an optional name and press **Play**. On the next visit select the portrait. The **+** button creates a new player. A pencil edits the selected person. Each player keeps their own progress and music on this browser. The player button at the bottom switches profiles. A guest in a shared game has no saved progress unless the family chooses a saved player for that seat.

Language, volume, accessibility and device preferences stay on the device. **Export** and **Import** move a copy of the player to another browser. A previously shared profile retains its original history as one profile. [Profile behavior and migration](PROFILES-11.md)

| Choose a player | Invite a friend | Change an outfit |
| --- | --- | --- |
| ![Returning players with example names](screens/v11/welcome.png) | ![Hall and three musicians](screens/v11/hall.png) | ![Outfit and color choices](screens/v11/outfit.png) |

## A living room for music

**My home** opens the hall, sunroom or attic. Each has its own soundtrack and cast. A new room starts with a trio. An existing room uses the earlier choice of soloist and instrument for its first musician. Furniture remains in the decoration editor. Toggle its display without changing the saved layout.

1. Tap a friend while the music is stopped or use **Who will play?**. Choose from a mouse, rabbit, owl, cat, puppy, deer, fox, squirrel or the original bear. Pick a dress or jacket, choose a swatch or a custom color and enter a nickname. Every musician can use any instrument.
2. Select **Instrument** to browse the five families. Select an instrument to hear a sample. The 27 orchestral choices include tuned and untuned percussion. Classical guitar brings the total to 28. The speaker repeats the preview.
3. Invite another player with **+**. Keep up to eight musicians or send friends home for a solo. Settings are saved per room. Back at home, choose **My music** to search the unlocked catalog by title or composer, select a favorite or write and save a new piece.
4. Start the performance. Tap a player to mute their part and tap again to restore it. Try silencing the bass, then the melody. The next button changes the work. Stop to return to free movement.
5. The expand button hides the controls. Tap the screen or press Escape to bring them back. Where native browser fullscreen is unavailable the room still fills the game viewport. Landscape suits a television or larger ensemble.

| Choose a sound | Eight players on a phone | Find or create a tune |
| --- | --- | --- |
| ![Instrument choices](screens/v11/instrument.png) | ![Ensemble with one part muted](screens/v11/ensemble.png) | ![Search on a narrow phone](screens/v11/shelf.png) |

### Three ways to enjoy the room

- **Free movement** starts without audio. Friends take turns walking, waving and rehearsing. Reduced motion keeps the scene still.
- **Performance** loops a selected arrangement. The player assigns parts based on the instruments present, reuses scored lines where available, and derives accompaniment for short teaching melodies. Saved compositions can supply several voices. A single musician or a percussion-only group expresses the parts it can play. The game schedules short audio windows on a common clock, reusing up to eight decoded sample sets. Tap a musician to hear the other parts in isolation. [Arrangement](../src/cottage/ensembleScore.ts) · [Audio transport](../src/cottage/ensembleAudio.ts)
- **Dance to music** silences game playback. Tap the microphone and explicitly allow access. Clap or play music on a nearby speaker. The device estimates sound level, attacks and the median interval between pulses. Performers react to the sound the microphone hears. No audio is stored, sent or played back. No streaming account, direct Spotify integration or song identification is used. Headphones, noise suppression and competing mobile audio sessions can prevent detection. Switching rooms, exiting, hiding the page or opening the profile panel stops capture. No permission is required for the other modes. [Input processing](../src/cottage/listenRoom.ts)

## Listening and family play

| Owl’s Library | Little Concert | Name that tune |
| --- | --- | --- |
| ![Owl quiz](screens/v11/owl.png) | ![Keyboard lesson](screens/v11/academy.png) | ![Two-note opening](screens/v11/challenge.png) |

- **Owl’s Library** has 75 works, including 45 new teaching excerpts. Ten additions are Lithuanian folk melodies. Fifteen works are available immediately. Exploring different tasks unlocks five at a time up to sixteen distinct achievements. Existing unlocks stay available.
- **Quiz** offers three difficulties and rounds of five. A beginner might count notes or compare two tempos. More experienced listeners can identify a composer, compare intervals or find a changed note. There are 205 distinct combinations of task and work at the start and 852 with all works unlocked. The quiz prioritizes unanswered topics and remembers them per profile. Each language has 64 newly narrated prompts and 10 short question clips taken from the illustrated stories. The ten illustrated stories and six adventures remain available. [Quiz design](QUIZ-11.md) · [Voice production](voices.md)
- **Together → Name that tune → 2 notes** works solo and in groups. Hear two notes for full points, extend to four for 80% or eight for 60%. Compare choices after two, four or eight notes depending on difficulty. After answering, play the eight notes individually. The game avoids alternatives with the same first two pitches. Recent draws inform later rounds. **Spot the mistake** also draws patterns from unlocked scores.
- **Note Academy → Little Concert** adds 22 short playable excerpts to 14 existing classroom pieces. Practice waits for the next key. Try the timed performance after learning the phrase. [Lesson selection](ACADEMY-11.md)

## Adding repertoire

The short-score catalog uses a compact text notation. For example, the opening bars of Garnys are `G2B4 | G2B4 | B2c2B2 | ^F2G4`. Enter the complete excerpt once with its title, educational cues, source, meter, tempo and artwork reference, then add a rights entry. The game builds the next pack, listening exercises, quiz topics, room performance and eligible game phrases automatically. A melody with suitable bars and pitch range can also become a keyboard lesson. Rerun the catalog tests before shipping. [Step-by-step guide](catalog.md#adding-a-short-score)

A short score supplies teaching material. Full orchestral concert staging, timed rhythm charts, dance choreography, sung karaoke tracks and narrated stories still require their own arrangements or assets. New melodies use the existing instrument samples. [Rights inventory](../licenses.json)

## Delivery and verification

Use the browser version on phones. For offline desktop use, extract both files in the download and open Stebuklu-orkestras.html with Music.js beside it. The single HTML edition can also be generated with `npm run portable`. Profile data stays with the browser and site, so use player export before changing editions.

- 278 tests across 40 files passed. TypeScript, Vite, single-file and two-file builds passed. Vite still reports a size advisory for the 3D module.
- Chromium checks used touch emulation and keyboard input, including a 320 × 568 phone layout, landscape and desktop. Checks included saving eight performers, a custom song, profile creation, switching between tabs, export and import, the new keyboard lessons and a complete three-level quiz run with a reload. All twenty short picture prompts decoded in Chromium. A cold playback check ran the spoken question to its end without playing the story.
- A synthetic audio stream exercised microphone activity, denial, canceling pending access and releasing the stream. The sample test decoded all 28 choices and checked for sound, mute and stop. Both extracted packages ran with further network traffic disabled after local loading. Their 454 embedded resources matched. All 45 decoded companion assets matched the project source bytes.
- Direct file URLs are restricted in the managed test browser. Physical phones, a television, real speaker-to-microphone behavior and a supervised family playtest still need checking. Narration uses synthetic voices and would benefit from native-speaker review.
