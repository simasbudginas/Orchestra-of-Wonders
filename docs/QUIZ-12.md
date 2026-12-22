# Owl’s Library instrument quiz

Choose **Owl’s Library → Quiz → Orchestra**. The green check marks the focused set. Tap **Orchestra** again to return to the mixed quiz. All twenty new riddles also appear in ordinary rounds from the first visit. The counter shows how many different instrument questions the player has answered, including attempts in mixed rounds.

**Read aloud** speaks the question. **Listen** plays the first six notes of a familiar melody in the instrument’s register. A snare drum, triangle or tambourine taps the rhythm at its recorded pitch. A clue describes how to recognize the instrument or make the sound. A player can answer from the riddle or the illustrations even when sound is off.

Easy pairs the answer with one contrasting instrument. Medium draws two alternatives from a list of three. Hard uses the two closer alternatives. Each five-question round uses the existing scoring and dated record. The selected filter, difficulty and answered IDs belong to the profile and travel with its export. Older profiles open the mixed quiz. The focused set uses unseen questions first, then the least recently answered question. Four uninterrupted rounds cover all twenty instruments, including when some have already appeared in mixed play.

| Level | Topics at first visit | Topics at full unlock |
| --- | ---: | ---: |
| Easy | 90 | 330 |
| Medium | 125 | 412 |
| Hard | 140 | 487 |
| Distinct across levels | 225 | 872 |

A topic is a combination of a question and a work. The twenty new instrument questions are individually written, each with a Lithuanian and an English recording. See the [earlier quiz](QUIZ-11.md) for shared question templates and catalog additions.

## Content and validation

- [Instrument lessons](../src/instruments.ts) provide the teaching context, bilingual names and instrument IDs. [Orchestra riddles](../src/places/owlOrchestra.ts) contain original prompts, clues, three alternatives in order of difficulty, a starter work and an octave offset or rhythm assignment.
- Keep the work and instrument identifiers stable for saved progress. The [quiz selector](../src/places/quizQuestions.ts) uses unlocked works. Choose a first-pack work to keep the focused set available to new players. Check that the first six notes fit the recorded range.
- [Voice rendering](voices.md#rendering) reuses the credited Reginutė and Kokoro models. Each riddle needs both local recordings. The music examples reuse the [shared score catalog](catalog.md) and [credited samples](../public/music/CREDITS.txt). Each option uses the existing thumbnail for that instrument.
- [Quiz tests](../tests/owlQuiz.test.ts) exercise all five families, three levels, pictured answers, playable pitches, both sets of recordings, filter persistence, mixed history and four-round coverage. Test narration and listening in the browser as well. A native speaker should review synthetic pronunciation before classroom use.
