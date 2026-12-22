# Stebuklų orkestras (Wonder Orchestra) — Product Improvement Specification

**Audience:** AI coding agent working on the existing game repository
**Purpose:** Turn the owner's consolidated playtesting feedback into an actionable, incremental product and engineering roadmap.
**Product:** A family-friendly musical learning adventure, primarily for children aged six and above, enjoyable for parents and other adults, and useful as preparation for music school.

> Implement these improvements in the existing game. Do not rebuild it from scratch, remove successful activities, replace its visual identity unnecessarily, or assume unverified details about its current implementation. Inspect the repository and running application first.

## 1. Mandatory project rules

### 1.1 Engineering language — non-negotiable

**All specifications, source code, code identifiers, code comments, technical documentation, README files, architecture decisions, test names, commit messages and agent-facing instructions must be written in English.**

- Update the existing repository's persistent agent instructions (e.g. `AGENTS.md`, if appropriate) and README to record this rule for all future work.
- Write new and modified engineering material in English. Do not indiscriminately rename stable identifiers or public interfaces if that would break compatibility.
- The player-facing game remains multilingual. Preserve Lithuanian and English localization, including instructions, stories, instrument descriptions, navigation, feedback, and accessibility labels.
- Original musical work titles and authentic lyrics are explicit content exceptions; do not translate them mechanically.
- Keep localized content in the project's existing localization/content system rather than embedding translated UI strings in game logic.

### 1.2 Design philosophy

- Preserve the existing beautiful illustrations, welcoming atmosphere, map, solo/family modes and activities that already work well.
- Make the experience approachable for a six-year-old who has no musical training, yet sufficiently deep for adults and returning players.
- Teach through listening, doing, experimenting, creating and playing together, not through lengthy lectures.
- Provide guidance, not forced linear progression: the recommended next step must never prevent players from exploring other locations.
- Reward curiosity, practice and creativity. Avoid punitive failure loops, pressure to play continuously, paid progression or manipulative reward mechanics.
- Maintain excellent musical authenticity, accurate educational content and high-quality sound. A child should come away curious about real instruments and music school.
- Prioritize mobile browsers, including the deployed GitHub-hosted version, without sacrificing desktop functionality.
- Reuse the existing technology stack, architecture and asset pipeline where sensible. Introduce dependencies or infrastructure only when justified.

## 2. Start with a repository and UX audit

Before implementing changes:

1. Read the README, agent instructions, existing specs, game routes, content schemas, locale files, audio engine, loading behavior and progress persistence.
2. Run the existing game and baseline checks. Inventory the actual game screens, their mechanics, difficulty curves, audio assets, repertoire, family modes and known accessibility issues.
3. Reproduce the reported problems on mobile and desktop. Inspect the deployed build where available, including GitHub hosting paths and behavior on a cold cache.
4. Identify what already exists and should be reused; map the Lithuanian names in this spec to actual routes/components.
5. Produce a concise implementation plan in English with affected modules, dependencies, risks, estimated scope and test strategy. Distinguish observed findings from owner-reported behavior and proposed ideas.
6. Implement in small, testable phases. Preserve existing player progress, unlocked content and working functionality. Do not perform destructive resets or silently replace copyrighted material.

## 3. Guided musical adventure and navigation

**Priority: P0/P1 — foundational experience**

### Problem

The current entrance separates solo play, family play, stories and the map nicely. Once inside the map, leaving or navigating elsewhere can be difficult. Individual activities are enjoyable but feel like separate mini-games rather than a coherent musical education.

### Requirements

- Preserve the existing entrance and map structure where it works.
- Provide consistent, visible navigation: Back, Map and Home, using recognizable icons and localized labels where necessary. Never trap the player in a location or modal.
- Respect browser back/forward behavior and existing routing. Warn before abandoning an unfinished round only if there is genuinely unsaved work.
- Design an optional guided learning journey (working concept: the Music Adventure / Arts Workshop).
- Introduce an original, friendly recurring musical mentor (e.g. a conductor or music teacher) who briefly explains:
  - what the player is about to try;
  - why it matters in music;
  - how to do it;
  - what to try next.
- Make the guidance short, age-appropriate, skippable and replayable. Use contextual demonstrations and sound rather than walls of text.
- Suggested learning arc, to be adapted to existing activities:
  1. Discover sounds, pitch and instruments.
  2. Learn notes, melodic direction and musical patterns.
  3. Explore pulse, rhythm and tempo.
  4. Recognize compositions and their stories.
  5. Play, sing, move and conduct.
  6. Compose, arrange and share a small performance.
- Show a clear recommended next activity and visible journey progress. After a successful round, offer Continue, Try Again or Explore the Map.
- All existing locations remain available for free exploration, regardless of journey completion. Unlock *additional content and rewards*, not entire core educational locations.
- Give parents a prominent, easy-to-find family activities entry point, with clear descriptions of how many players participate, what they do and whether they need a microphone or movement.
- Surface standout games prominently: Moon Lake, family rhythm imitation and melodic-direction games, the rhythm lane game and the proposed musical platformer. Do not bury them deep inside the map.
- Keep story mode and guided learning distinct; the adventure should feel like active music education, not an obligatory sequence of stories.

**Acceptance criteria**
- From any playable activity, a child can return to the map and home without getting stuck.
- A new player understands the suggested next action and can skip it or visit any location.
- A parent can quickly find a game for two or more people without searching every map location.
- Completing a recommended activity updates journey progress and proposes a sensible next step.

## 4. Progression, replayability and difficulty

**Priority: P1 — applies across the game**

The current pattern of three difficulty labels (easy, medium, hard) can result in abrupt difficulty increases and very short play sessions. Moon Lake is an excellent experience that should continue beyond its current rounds. Apply the same progression principles to all suitable games.

- Preserve existing difficulty choices if useful, but introduce a genuinely accessible beginner level or tutorial mode and multiple gradual steps within each band.
- Let players continue collecting points and playing new rounds within the same level. Do not force them to stop after three exercises or jump to the next difficulty band prematurely.
- Offer an endless practice or replay mode where appropriate, with meaningful variation, a clear voluntary stopping point, and the ability to resume.
- Increase complexity incrementally by adjusting one or a few dimensions at a time: tempo, rhythm density, note range, pattern length, number of choices, simultaneous inputs and timing tolerance.
- Recommend the next level after consistent success; allow the player to stay, move up, or move down freely.
- Use gentle feedback that explains errors and supports retrying. Do not shame beginners or compare children negatively.
- Track achievements, personal bests, mastery by skill, completed activities, musical discoveries and unlock progress consistently.
- In family modes, support cooperation and turn-taking as appropriate rather than defaulting to competitive scoring.
- Choose actual thresholds after playtesting. Avoid assuming that a score alone proves musical understanding.

### Rhythm lane game (currently described as Guitar Hero-style)

This is a core attraction, but even its current easy mode can be demanding for an adult. Keep the existing advanced challenge for skilled players and build a much easier on-ramp.

- Use the existing rhythm mechanic or an original implementation: no copied branding, proprietary layouts, levels, artwork or music from other games.
- Introduce a practice/demo round with one lane and one input, then two lanes, a slower tempo, fewer notes and a generous hit window.
- Add visible or audible count-ins, predictable patterns, optional practice speed and progressive introduction of new lanes.
- Calibrate or account for device/audio latency where relevant.
- Offer repeated practice at the same difficulty; add family turn-taking or a cooperative mode where practical.
- Timing should be based on the audio/game clock, not frame count.

**Acceptance criteria**
- A complete beginner can understand and successfully finish the introductory rhythm round using touch or keyboard.
- Moon Lake and other replayable activities offer additional rounds without forcing a difficulty increase.
- The same activity remains engaging on replay through varied patterns, content and gradual challenges.
- Advanced difficulty remains available and progress survives reloads.

## 5. Musical repertoire and educational content

**Priority: P1 — shared content foundation**

### Original titles and localization

- Keep the historically established original/canonical title of each musical work, with the original language/script where appropriate or an authoritative conventional title where no unique original title exists.
- Do not replace canonical names with literal Lithuanian or English translations. If useful, add a recognized localized alias as a secondary label and a short localized description explaining the title or musical idea.
- Display composer names, work numbers and movement information consistently where applicable. Distinguish a work from an excerpt, arrangement or recording.
- Use natural, verified Lithuanian and English text, not machine-literal translations.

### Repertoire expansion

Target **approximately 30 distinct musical works**, available through progressive content packs:

| Stage | Newly available works | Cumulative target |
| --- | ---: | ---: |
| Starter collection | 10 | 10 |
| Pack 2 | 5 | 15 |
| Pack 3 | 5 | 20 |
| Pack 4 | 5 | 25 |
| Pack 5 | 5 | 30 |

- Audit the existing repertoire first; retain suitable works and avoid duplicate counting.
- Research real introductory music-school curricula, listening recommendations and educational resources in Lithuania and, secondarily, Europe. Consult credible music education and cultural institutions; record source links and selection rationale in English.
- Curate a varied, age-appropriate selection including recognizable classical works, different historical periods, Lithuanian musical heritage, varied instruments and ensembles, accessible vocal music and different musical moods and structures.
- Select pieces for specific educational value (e.g. rhythm, pitch, timbre, form, dynamics or tempo), not merely popularity. Do not claim a piece is curriculum-mandated without evidence.
- Verify title, composer, historical context and relevant musical facts. Do not fabricate anecdotes.
- For each item, provide a short, engaging child-friendly introduction, an interesting listening cue (e.g. what instrument or motif to notice), and optional deeper context for older players and adults.
- Unlock groups of five additional works through reasonable play and exploration milestones. Unlocks should enrich existing games and collection-building rather than restrict access to core activities.
- Reuse appropriate unlocked works in the Orchestra Stage, Owl Library, composition-recognition games, rhythm activities, dance and other relevant locations. Randomize reasonably and avoid excessive immediate repetitions; do not put every work into every mechanic if unsuitable.
- Distinguish full works from short motifs and arrangements so players can recognize what they actually hear.
- Verify rights separately for the composition, score/arrangement, recording, lyrics, translation and any images. Use public-domain, appropriately licensed or owned assets; retain attribution and license records. Do not assume a modern recording is free to use because the underlying composition is old.

### Data-driven architecture

Create or extend a single shared catalog rather than maintaining duplicate hardcoded lists in each mini-game. Adapt the schema to the existing codebase. Suggested fields:

- Stable work ID, canonical title, composer, work/movement identifiers.
- Localized description, optional recognized title aliases, listening cue and story.
- Educational tags, instrument tags, difficulty, available activity types and unlock pack.
- Audio/notation references, matching excerpts, optional tempo and cue metadata.
- Sources, creator credits, license, attribution requirements and rights verification status.

Add validation for uniqueness, required fields, valid asset paths, locale coverage and appropriate activity compatibility. Document in English how to add a new composition without editing multiple game components.

**Acceptance criteria**
- The starter set contains about ten works and subsequent unlocks introduce batches of five toward a total of roughly thirty.
- New content appears consistently wherever appropriate after unlocking; unlocked works persist.
- One catalog addition is sufficient to make a suitable new work available to configured activities.
- Switching languages preserves canonical titles and changes localized descriptions correctly.
- Every released work has verified content sources and documented usage rights.

## 6. Instruments and music-school preparation

**Priority: P1/P2**

The existing symphonic and wind instrument coverage is valuable, but the game should also reflect the broader range of choices a prospective music-school student may encounter.

- Preserve existing instrument families and expand coverage after reviewing Lithuanian music-school offerings.
- Explicitly add or strengthen classical guitar and singing/voice as real musical disciplines alongside piano, violin, winds, other strings and percussion. Consider other verified, relevant instruments where useful.
- Make each instrument compelling to both a child and an adult: what it looks like, how sound is produced, its characteristic timbre, where it is used, and one memorable fact or listening challenge.
- Link explanations to hands-on experiences: recognize a timbre, compare instruments, explore a string or keyboard layout, imitate a short phrase, or hear instruments play together.
- Explain fundamental musical skills through existing activities: pulse, rhythm, pitch, melodic direction, note reading, listening, dynamics and tempo.
- For guitar, consider a simple virtual string/plucking activity, ascending/descending notes and beginner-friendly melody challenges.
- For singing, include echo patterns, pitch exploration and optional microphone-based feedback without requiring formal technique or perfect intonation.
- Make the experience inviting, not a substitute for music school or a claim that the game formally assesses readiness.

**Acceptance criteria**
- Children can discover guitar and singing as distinct options, hear good representative examples, and try an age-appropriate interactive activity for each.
- Instrument descriptions are accurate, engaging and localized; audio matches the instrument shown.

## 7. Audio quality and playback

**Priority: P0 — high importance for a music education product**

The piano is currently perceived as reasonably good, while the violin sounds notably unnatural or unappealing. Poor approximations can create a misleading impression of real instruments.

- Audit all instrument sounds and representative musical recordings by listening on headphones, phone speakers and desktop speakers. Prioritize violin, but improve every instrument where necessary.
- Prefer authentic, good-quality instrument samples or suitable licensed recordings; evaluate the existing synthesizer/sampler before deciding on a replacement.
- Capture or source sufficiently representative registers, attacks, articulations and sustain behavior. Avoid crude waveforms, unnatural looping, excessive distortion or abrupt cut-offs where they undermine instrument recognition.
- Normalize perceived loudness consistently without destroying musical dynamics; prevent clipping and avoid sudden loud peaks.
- Ensure music, voice, effects and instrument previews do not conflict. Support sensible volume controls, mute and clean pause/resume behavior.
- Ensure audio starts only after appropriate user interaction in browsers requiring it. Stop or fade obsolete sounds on navigation; avoid duplicate playback and leaking audio nodes.
- Keep audio responsive in rhythm games. Balance download size and sample quality through reasonable compression, selective preloading and caching.
- Record asset origin, usage rights, format, duration and attribution. Do not fetch unlicensed audio at runtime.
- Have a human reviewer compare especially the violin against a credible reference recording before considering audio quality complete.

**Acceptance criteria**
- Each instrument is recognizable and pleasant to listen to, with a specific verified improvement to violin timbre.
- Audio is consistent, free of obvious clipping, interruptions and unwanted overlap across all major activities.
- Mobile and desktop playback and rhythm timing are tested, including the first interaction after a fresh load.

## 8. Karaoke — songs, language and family experience

**Priority: P1**

- Increase the limited repertoire with suitable, verified songs in both Lithuanian and other languages.
- Preserve the original language of songs by default, including songs such as We Wish You a Merry Christmas.
- If a Lithuanian singing version exists, research an authentic, commonly sung adaptation and verify permission to use its lyrics. A word-for-word translation is not acceptable as singable karaoke text.
- If a suitable permitted adaptation is unavailable, use the original lyrics with an optional localized non-singable explanation. Include original or public-domain Lithuanian songs and original commissioned adaptations as appropriate.
- Maintain a distinct song/lyric-version model with language, synchronized phrases, timing, license and credit metadata. Verify lyrical syllables and timing against the actual audio.
- Improve family karaoke to match the helpful visibility of solo karaoke: show the current line and upcoming line(s), with a clear highlight for what to sing now. Keep enough context to prepare for the next phrase.
- For alternating singers or parts, identify whose turn it is using text/icons as well as color, without hiding the upcoming lyrics.
- Make lyrics readable on a phone and avoid frequent scrolling or abrupt layout shifts; ensure players can pause, replay and restart.
- Do not require a microphone for normal karaoke. Optional feedback must not replace the basic sing-along experience.

**Acceptance criteria**
- Songs remain singable in their selected language and lyrics align with the recording.
- Family singers can clearly read both current and next lines without pausing or scrolling during the song.
- The catalog can accept additional songs and lyric variants without hardcoded changes throughout the UI.

## 9. New original musical platformer

**Priority: P2 — flagship addition**

Create a playful original side-scrolling musical adventure for touch and keyboard. The owner likes the jumping, obstacle-navigation and collectible-based gameplay of classic platformers. This is a genre reference, not a request to reproduce any specific game's characters, assets, levels, music or interface.

### Creative direction

- Prototype a charming original mouse musician or tiny conductor moving through a cozy miniature home, garden and outdoor musical environments.
- The owner likes the warmth of miniature fabric-toy mouse homes. Use an original character design, distinctive illustrations, costumes and environments. Do not reproduce Maileg characters, logos or identifiable proprietary designs unless documented permission is provided.
- Match the existing game's visual quality, palette and world.

### Core loop

- Run or move, jump over gentle obstacles, and collect musical notes or fragments. Use simple forgiving controls, particularly on mobile.
- Associate note pickups with musical pitches, rhythmic patterns or phrases, not only generic points.
- Complete a section to assemble a recognizable or original melody. Let the player hear the completed melody and add newly discovered items to the shared melody collection and Musician's Home.
- Add optional hidden notes, secret melodies, alternate routes and visual discoveries. Preserve the existing map's hidden-note mechanic and integrate it with the same collection system where practical.
- Offer small levels and checkpoints, forgiving retries, increasing complexity and replay opportunities. Avoid excessively difficult timing for children.
- Add meaningful music-learning objectives without interrupting the flow: melodic sequence, rhythmic timing or matching note patterns.
- MVP: a polished playable introductory level with original assets, accessible controls, a melody reward and replay.
- Expand only after verifying the core loop is fun, understandable and responsive.

**Acceptance criteria**
- A child can play a complete level on mobile without keyboard input.
- Collected notes assemble a coherent audible melody, which is saved and usable elsewhere.
- The game is original, integrated into the map/guided journey, replayable and visibly highlighted.

## 10. Musician's Home (Muzikanto namai) and My Music

**Priority: P2**

The current decoration feature is a good starting point, but it should become a living personal musical space rather than merely arranging objects on a static image.

- Redesign around **My Music** as the main interaction:
  - compose a new melody with a simple note editor or virtual instrument;
  - listen to and save original creations;
  - collect discovered, earned and unlocked melodies;
  - select favorite available pieces and choose a home soundtrack.
- Let a selected musician/character perform the chosen music on a selected compatible instrument, with suitable simple animation. If exact instrument playback is not available, communicate the limitation honestly rather than presenting mislabeled audio.
- Preserve and improve customization: furniture, decorations, instrument placement and replacement. Connect selected unlocks to achievements and discoveries.
- Prototype a cozy original miniature home with multiple rooms (e.g. music room, living room and studio). Each room can have its own selected music and instrument setup. Use transitions so room soundtracks do not play simultaneously.
- Make saved arrangements, room assignments and melodies persistent. Keep editing and auditioning easy on touch screens.
- Support playing, pausing and muting the room's music; avoid forced background playback.
- Consider a small composer workshop that lets a player's creation be performed on the Orchestra Stage. Use the same melody model across collection, home and composition features.
- Keep original handcrafted-looking visual direction; no unauthorized branded character reproductions.

**Acceptance criteria**
- A player can create or earn a melody, find it in My Music, assign it to a room, hear it performed, and retrieve it after reload.
- Players can customize more than one room and assign different music to each.
- Decoration and music feel connected, not like unrelated mini-apps.

## 11. Dance Studio (Šokių studija)

**Priority: P2 — interaction and visual redesign**

The existing ballet-related content is a good concept, but the owner and family find its current 3D characters visually unappealing. The studio needs both a more attractive visual direction and a deeper interactive experience.

### Visual redesign

- Prototype **original stylized 2D animated dancers** that harmonize with the game's successful illustrated aesthetic.
- Replace unattractive 3D characters if the 2D prototype is approved; do not add more of the current 3D aesthetic by default.
- Present a small coherent art/animation sample for review before committing to a large character production pipeline.
- Use appealing proportions, clear silhouettes, expressive gestures, distinctive characters and fluid movement. Make the actual ballet positions and transitions recognizable and educational.
- Provide a reduced-motion option and avoid visual clutter.

### Gameplay redesign

- Teach several basic ballet or musical-movement gestures through short animated demonstrations and simple instructions.
- Move beyond watching: ask the player to select or imitate movements on the beat, gradually combine them, and create a short choreography.
- Let children stand up and move with the music, with a family mode in which people dance together.
- Offer a sequence builder and a short virtual recital where the original character performs the choreography to selected music.
- Start with a very accessible sequence and expand repertoire, movement patterns and complexity over time.
- Use safe, simple movement guidance; no camera is required. Do not claim to evaluate real body technique without an actual validated mechanism.

**Acceptance criteria**
- A reviewable 2D art direction and animated prototype replace or provide a clear alternative to the disliked 3D look.
- A player can learn a movement, combine movements into choreography, play it with music and repeat or increase complexity.
- Family participation is possible without extra hardware.

## 12. New interactive musical experiences and device capabilities

**Priority: P2/P3 — prototype feasibility before scaling**

### Microphone rhythm echo

- Play a short rhythm and ask the player to clap it back.
- On devices that support it, capture microphone input only with explicit user permission and detect transient onsets locally where feasible; compare timing intervals against a reference pattern with beginner-friendly tolerance.
- Add count-in, calibration, clear feedback, repeated rounds and gradual progression. Provide a visual timing representation without overwhelming young players.
- Consider environment noise, microphone gain, echo from speakers and device latency. Do not misrepresent unreliable detections as definitive mistakes.
- Always provide a touch/keyboard tapping fallback with equivalent learning and progression. If permission is denied or unavailable, continue gracefully.
- Do not store or upload raw microphone recordings by default. Display an understandable microphone-active state, stop capture when the activity ends or leaves the foreground, and document handling.

### Optional conducting with device motion

- Explore a small motion-sensor prototype: the player moves the phone gently to mark beats or conduct a tempo, with visual and musical response.
- Verify browser, permission, secure-context and device support before relying on sensors. Use capability detection and an explicit activation gesture.
- Provide equivalent touch, mouse or keyboard controls and avoid activities requiring vigorous swinging or shaking.
- If the prototype is unreliable, keep it experimental rather than blocking release.

### Additional candidate activities

- **Musical Echo:** listen to a short pitch or rhythm pattern and imitate it using voice, claps, virtual instruments or input controls. Optional real-instrument analysis is exploratory, not a requirement for the first release.
- **Interactive Musical Stories:** choose instruments, change tempo and dynamics, and immediately hear how the mood or arrangement changes. Make a guided listening experience rather than a long written story.
- **Family Ensemble:** assign simple roles (rhythm, melody, vocals, conductor), practice individually, then perform together. Start with one shared device and turn-taking/cooperation as suitable.
- **Composer Workshop:** create a melody, choose instruments and hear an original arrangement on the Orchestra Stage; save it in My Music.

**Acceptance criteria**
- Progressive microphone rhythm practice works on verified supported devices and has a fully functional non-microphone alternative.
- Optional permissions are never required to access the core game or learning journey.
- New interactions reinforce musical learning and share progress, repertoire and collection systems rather than becoming isolated demos.

## 13. Mobile UX, accessibility and performance

**Priority: P0 — fix before adding large amounts of content**

### Mobile usability

Perform a screen-by-screen review as a mobile UX specialist, especially instrument-identification games with answer buttons below the viewport.

- Arrange question, audio replay, choices, feedback and next action so essential controls are visible together at typical phone sizes. Where content must scroll, keep the primary action reachable and avoid repeated jumping between top and bottom on every question.
- Use responsive layouts, appropriately sized touch targets (aim for at least 44 CSS pixels per main control), safe-area handling and compact layouts that remain legible.
- Ensure touch and keyboard parity where appropriate. Avoid hover-only interactions and unintended page scrolling during timed play.
- Test portrait and landscape, small phones, tablets and desktop. Handle browser UI changes, virtual keyboards and resizing without losing current selection or round state.
- Keep text readable, clear focus indicators, adequate contrast and non-color-only cues. Provide optional reduced motion and understandable audio controls.
- Avoid hiding necessary navigation behind excessive menus or horizontal overflow.
- Maintain the original visual aesthetic; fix layout rather than applying a generic redesign.

### Asset loading and perceived performance

On mobile using the GitHub-hosted version, images visibly load one after another and backgrounds sometimes appear after entering a mini-game. Fix these transitions.

- Measure cold-cache performance and identify the slow assets and load waterfalls.
- Preload critical shell/map assets and assets for the current activity; consider selectively prefetching the likely recommended next activity during idle time.
- Lazy-load noncritical and later-stage images, audio and modules; do not preload the entire repertoire or game at startup.
- Optimize appropriately sized responsive images and audio; use supported efficient formats with fallbacks where necessary, explicit dimensions/aspect ratios, and avoid layout shifts.
- On entering an activity, render its recognizable layout immediately using a tasteful skeleton or loading state matching the intended screen.
- Keep start/play disabled until assets essential to that activity are loaded, decoded and ready (including background and timing-critical audio). Preserve navigation while loading.
- If measurable progress is available, show a truthful progress indicator. Do not display fake percentages. For asset failures, offer an accessible retry or graceful fallback instead of an indefinite spinner.
- Cache stable assets appropriately; if service workers are introduced, handle version invalidation and avoid stale deployments or indiscriminate caching of large files.
- Test relative asset URLs, case-sensitive paths and deployed base paths on GitHub hosting; no broken assets or failed route refreshes.
- Measure before and after under representative slow-network and mobile CPU conditions. Record results; set performance budgets based on the baseline rather than inventing unsupported guarantees.

**Acceptance criteria**
- On small phone viewports, an instrument quiz can be completed repeatedly without scrolling back and forth to reach answers and confirmation.
- Entering a game on a cold or throttled connection presents intentional loading UI and never starts a timed round before critical assets are ready.
- Backgrounds do not visibly pop in after active gameplay begins; failures are recoverable.
- Existing desktop functionality remains intact; no layout overflow, console errors or duplicate audio during navigation.

## 14. Progress storage and optional cross-device support

**Priority: P3 — nice to have, not a release blocker**

- Audit the current persistence model; the owner suspects progress is stored only on each device. Confirm instead of assuming.
- Preserve current local/offline progress and make the data model versioned, migration-friendly and independent of UI components.
- Store relevant state: stable profile ID, skill progress, scores, unlocked content packs, discoveries, melodies, home rooms/customization, preferences and guided journey.
- First consider a manual export/import of a validated, versioned progress file. Include a preview and clear merge/replace semantics; prevent accidental overwrites and handle older or invalid files gracefully.
- Later, evaluate optional cross-device synchronization and separate household profiles. Do not add a mandatory account, collect unnecessary children's personal data or require cloud infrastructure solely for this optional improvement.
- Keep local persistence working if synchronization is unavailable. Document conflict resolution and security/privacy requirements before implementing a backend.

**Acceptance criteria**
- Phase 1 retains progress across reloads and compatible app updates.
- If manual transfer is implemented, a profile exported from one device can be imported on another without losing its supported content.
- Cross-device support remains optional and does not compromise free, accountless play.

## 15. Implementation priorities and sequencing

The following phased order is a recommendation. Validate dependencies and scope after auditing the actual codebase.

| Phase | Priority | Deliverables |
| --- | --- | --- |
| A — Reliability | P0 | Repository audit, English engineering rule, navigation, mobile layout fixes, asset readiness/loading, audio audit and violin improvement, progress migration safeguards |
| B — Learning foundation | P1 | Guided journey and family discovery, shared progression and beginner modes, unified music catalog, first content packs, title/localization fixes, karaoke lyrics UX, richer instrument education |
| C — Expanded content and creativity | P1/P2 | Complete target repertoire packs where rights allow; guitar/voice activities; My Music and multi-room home; original musical platformer prototype; original 2D dance-studio prototype and gameplay |
| D — Advanced interactivity | P2 | Microphone rhythm echo with fallback, musical echo, interactive arranging/stories, family ensemble, conducting feasibility |
| E — Optional portability | P3 | Versioned export/import and possible later accountless-friendly sync design |

Do not treat this as a single giant patch. Finish and validate a coherent milestone before building the next. If licensed content, original art review, platform permissions or technical limitations block part of a milestone, document the blocker and implement independent improvements first.

## 16. Testing and definition of done

For each milestone, use the project's actual tooling and add automated tests where practical.

### Required checks

- [ ] Existing build, lint/type checks and automated tests pass, or pre-existing failures are identified and reported separately.
- [ ] Solo and family paths, guided/free exploration and direct screen navigation work.
- [ ] Mobile touch controls and desktop keyboard/mouse inputs work. Test small phone viewport (e.g. 360×640), typical phone, tablet and desktop in supported iOS Safari and Android Chrome where available.
- [ ] Critical assets load on cold cache, under slow network and after navigation; offline/error behavior is graceful where supported.
- [ ] Timed activities never start before required audio/visual assets are ready; audio pauses/stops correctly when leaving an activity.
- [ ] Beginner difficulty is genuinely beginner-friendly, and progression continues beyond initial rounds without abrupt forced jumps.
- [ ] Content unlocks, scores, discoveries, user-created melodies, home state and journey progress persist correctly.
- [ ] Lithuanian and English UI is coherent; canonical work titles are preserved; karaoke text is correctly timed and singable.
- [ ] Released music, sound, lyrics, art and other external assets have documented usage rights and required credits.
- [ ] New original visual assets fit the current illustrated world; dance characters receive visual review before final replacement.
- [ ] Microphone/motion activities work with granted, denied and unsupported permissions, and ordinary play remains possible without them.
- [ ] No destructive loss of existing progress or regression in successful games (including Moon Lake and family rhythm activities).
- [ ] Specifications, source code, technical docs, README, test names and agent instructions follow the English-only engineering rule.

### Agent reporting

At the end of every milestone, provide an English summary of:

1. What changed and why; affected components/files.
2. Screenshots or short recordings of significant visual/interaction changes where practical.
3. Tests run, devices/browsers actually tested, performance measurements where relevant, and results.
4. Content research sources, rights/attribution status and any outstanding asset needs.
5. Known limitations, unresolved decisions and risks.
6. Next prioritized tasks.

Never claim that research, rights clearance, testing or audio/visual review was completed if it was not. Maintain this specification and the README as features evolve.

---

**Final product goal:** A child can enter a beautiful musical world, get a friendly recommendation from a mentor, play at their own pace, discover authentic music and instruments, create and collect melodies, personalize a musical home, sing and dance with family, and return to increasingly interesting challenges — without navigation friction, harsh difficulty jumps or misleading sound quality.

## Version 13 · Stories for every piece

1. Preserve the ten classic stories, the book and every earned completion. Give every catalogue entry a distinct illustrated fairy tale and a separate factual listening investigation. Each needs its own bilingual narration, musical example, question and replay controls.
2. Make the whole shelf accessible at first launch. Group by score, link from the listening room, support accent-insensitive search, show uncompleted stories and let children draw a surprise from the results.
3. Offer the factual questions as a focused quiz and include them in normal play as each piece unlocks. Keep answer history across sessions and language changes. Alternate with instrument riddles without resetting the round.
4. Check all scores and clips, the old ten-story milestone, phone layouts and both portable packages. See [the release guide](RELEASE-13.md) and [content workflow](voices.md#catalogue-episodes).
