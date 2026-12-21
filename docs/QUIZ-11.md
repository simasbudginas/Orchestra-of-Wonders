# Owl’s Library quiz

Choose **Quiz** in Owl’s Library. Each round has five questions. **Read aloud** speaks the prompt and **Listen** plays the example. Listening questions accept an answer after playback or a visual clue. Speech and music take turns. Correct answers add one point each. Continue for another five, change difficulty or return to the book.

| Level | Examples | Starting topics | Fully unlocked |
| --- | --- | ---: | ---: |
| Easy | Choose a picture, count notes, compare tempos, follow pitch direction or identify an instrument from two options | 70 | 310 |
| Medium | Recognize a tune, identify its composer, compare first and last pitches or recall a story with three options | 105 | 392 |
| Hard | Identify a family, count semitones, compare lengths or find a changed note with three options | 120 | 467 |

The three levels share topics. With 15 starting works there are **205 distinct topic IDs**. With all 75 works there are **852**. Each ID pairs a question type or story tag with a work. For example, counting the notes of Garnys and identifying its instrument are two topics. Generated examples, distractors and answer order vary. These counts describe the available combinations, including repeated use of the same spoken prompt.

The [question selector](../src/places/quizQuestions.ts) prioritizes unanswered topics and tries to avoid recent works and question types. Once a pool is exhausted it samples the oldest third. Each player keeps their difficulty and the last 4,096 distinct answered IDs in [quiz history](../src/places/owlProgress.ts). The profile export includes this history and the dated library record. The current round and running point total last for the session.

## Extending the deck

- [Add a score](catalog.md#adding-a-short-score) for automatic listening questions. The selector skips composer questions for traditional tunes and pitch comparisons for constant melodies.
- To add a historical question, insert one row in [owlFacts.ts](../src/places/owlFacts.ts) for a work without its own fact. Give the ID, then the Lithuanian and English versions. Each version contains the question, correct answer and two plausible alternatives in that order. Check that the catalog context supports the answer.
- The [shared prompts](../src/places/owlPrompts.ts), [story questions](../src/places/book.ts) and catalog facts account for 11, 30 and 23 voice clips per language. The ten picture questions use short clips copied from the end of each narrated story. Run `node scripts/quiz-clips.mjs` after regenerating the stories and their timing data. For a new fact or prompt follow the [rendering instructions](voices.md#rendering). A score using existing question types needs no new audio files.
- Run `npm test` and check [the quiz tests](../tests/owlQuiz.test.ts) for coverage of unlocked works, distinct answers, clue timing, history and local narration.
