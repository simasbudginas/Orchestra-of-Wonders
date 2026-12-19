# Listening collection

The 30 entries combine ten stage works, four additional carol tunes, eleven distinct Academy tunes and five new solo studies. The Academy also teaches `bells`, `joy` and `birthday`. Each shares its stage ID. The two new karaoke originals have separate songbook entries and do not inflate the collection count.

## Selection and evidence

- The [Gargždai music school theory and choir learning page](https://github.com/averkinasernestas-ops/gmmteorinis-chorinis/blob/f0acc4a94a69752f301f0b652259c90eeaa2fb01/index.html) pairs solfège exercises and dictation with choir scores and recorded parts. This is a public page prototype with placeholder links. It suggests pairing listening with singing back a short phrase. Direct Lithuanian institutional curriculum pages were inaccessible during this review. A Lithuanian teacher should still assess the sequence and local music school coverage.
- The [Vaidilutė kanklės collection](https://github.com/vaidilute-kankles/vaidilute-kankles.github.io/tree/f268fe18c52373bab524730ef6e3751d9fcafe2d/assets/musicxml) supplies local melody references. Put one Lithuanian tune in each group and use the contrasting metres for movement.
- Estonia's basic-school music outcomes, in the [Praktikal curriculum archive](https://github.com/Praktikal-Education/estonian-curriculum/blob/96246a4470856c4f1335abf2ebcf2ffda60481d7/outcomes.ndjson), connect [attentive listening](https://curriculum.praktikal.ee/o/7d2cff462bc98bc8) with [songs and rounds](https://curriculum.praktikal.ee/o/94333bcc0d9f7425) and [duple and triple metre](https://curriculum.praktikal.ee/o/e0e42866de5df9c2). Try the echo in Frère Jacques, then step in twos for the polka or sway in threes for Wiegenlied.
- The [English music taxonomy in Oak National Academy's draft dataset](https://github.com/oaknational/national-curriculum-dataset/blob/bbeadfe17683104f1cefe6bbd226fbb6de5a6870/data/natcurric-2028/subjects/music/music-knowledge-taxonomy.ttl) recommends attending to musical elements across styles and traditions. Compare the repeating arpeggios in Bach with the long melody notes in Satie. This draft and the other resources inform our choices. No prescribed repertoire or institutional endorsement is implied.

## Sequence

Each positive entry in the profile's saved `earned` map counts once. Improving an existing score keeps the same count. The collection, recognition games and home music shelf read the current pack. Stage scores and Academy pieces retain their existing access.

| Distinct achievements | First encounters | Listening focus |
| ---: | --- | --- |
| 0 | La primavera, Du gaideliai, An die Freude, Frère Jacques, Ah ! vous dirai-je, maman, Eine kleine Nachtmusik, Танец Феи Драже, Hot Cross Buns, Jingle Bells, Für Elise | Repetitions, leaps, rests and the bell-like celesta |
| 2 | Šiaudų batai, Galop infernal, London Bridge Is Falling Down, Stille Nacht, heilige Nacht, Praeludium I | Dividing the beat and spotting returning patterns |
| 4 | Keturinė polka, I Dovregubbens hall, Mary Had a Little Lamb, We Wish You a Merry Christmas, Wiegenlied | Pulse in two and three, dynamics and rising sequences |
| 6 | Guillaume Tell, Plaukė žąselė, Deck the Halls, Hänschen klein, Gymnopédie nº 1 | Galloping rhythm, contour, tempo and sustained tone |
| 8 | Happy Birthday to You, Ant kalno gluosnys, O Tannenbaum, Joy to the World, Prélude nº 4 | Octaves, held notes, returning sections and descending scales |

## Scores and rights

[The license inventory](../licenses.json) identifies the underlying historical compositions and traditional tunes by ID. The arrangements, listening prompts and artwork are project material. The listening room plays a solo reduction of up to 32 beats on piano, flute or celesta. A prompt about original orchestration supplies context. The recognition game can instead play a passage from a recording.

- Stage melodies come from [project scores](../src/music/scores.ts). Separate performances have their own [recording credits and terms](../public/recordings/CREDITS.txt). Keep track-specific share-alike terms and check territorial scope for US government recordings before public distribution.
- The four extra carol melodies use [project arrangements](../src/music/christmas.ts) and local guided mixes. See [song texts](sing.md) and [sample rights](audio.md).
- [Academy scores](../src/academy/repertoire.ts) are short classroom settings of familiar historical tunes. The five Lithuanian references are Du_gaideliai, Šiaudų_batai, Polka_Keturinė, Plaukė_žąselė and Ant_Kalno_Gluosnys in the Vaidilutė archive above. Only the folk melodies are used, transposed from G to C with classroom chords. No license for reusing the archive's engraved pages, accompaniments or recordings is assumed.
- [Five studies](../src/catalog/miniatures.ts) link to individual LilyPond sources at a fixed Mutopia revision. The underlying works are public domain. The edition declarations below apply to the referenced notation. [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/).

| Study | Mutopia maintainer | Edition declaration | Adaptation |
| --- | --- | --- | --- |
| Bach BWV 846 | Tobias Erbsland | CC0 1.0 | Opening four broken-chord bars with a closing C |
| Beethoven WoO 59 | Stelios Samelis | CC0 1.0 | Upper line and rests, eighth-note pulse |
| Brahms op. 49 no. 4 | 森 章吾 | Public domain | Vocal excerpt transposed from E-flat to C, no text |
| Satie Gymnopédie nº 1 | Evin Robertson | CC0 1.0 | Start at melody entrance and shorten the final tie |
| Chopin op. 28 no. 4 | Magnus Lewis-Smith | CC0 1.0 | Opening top voice without left-hand harmony |

## Adding a work

Reuse the stable ID of a stage, carol or Academy score. For new stand-alone notation add a keyed study in `miniatures.ts` with its reference, pulse, MIDI pitches and beat lengths. Use pitch zero for rests. Add one entry to [lessons.ts](../src/catalog/lessons.ts) with that ID, pack, artwork key, skill and LT/EN introduction, cue and context. For a stage recording include a start time in seconds leaving at least seven seconds. Keep the canonical title in the score. [works.ts](../src/catalog/works.ts) resolves the notation and recording for all three consumers without additional screen edits.

Update the rights inventory and credits, check the cue against the playable phrase and run `npm test`. When expanding beyond 30, update the expected group sizes and add a milestone for each new group.
