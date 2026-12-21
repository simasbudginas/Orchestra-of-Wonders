# Listening collection

Version 11 has **75 distinct catalog entries**. The first 30 combine ten stage works, four additional carol tunes, eleven distinct Academy tunes and five solo studies. The [anthology](../src/catalog/anthology.ts) adds 45 short teaching excerpts, including ten more Lithuanian folk tunes. The Academy also teaches `bells`, `joy` and `birthday`. Each shares its stage ID. The two new karaoke originals have separate songbook entries and do not inflate the collection count.

## Selection and evidence

- The [Gargždai music school theory and choir learning page](https://github.com/averkinasernestas-ops/gmmteorinis-chorinis/blob/f0acc4a94a69752f301f0b652259c90eeaa2fb01/index.html) pairs solfège exercises and dictation with choir scores and recorded parts. This is a public page prototype with placeholder links. It suggests pairing listening with singing back a short phrase. Direct Lithuanian institutional curriculum pages were inaccessible during this review. A Lithuanian teacher should still assess the sequence and local music school coverage.
- The [Vaidilutė kanklės collection](https://github.com/vaidilute-kankles/vaidilute-kankles.github.io/tree/f268fe18c52373bab524730ef6e3751d9fcafe2d/assets/musicxml) supplies local melody references. Put one Lithuanian tune in each group and use the contrasting metres for movement.
- Estonia's basic-school music outcomes, in the [Praktikal curriculum archive](https://github.com/Praktikal-Education/estonian-curriculum/blob/96246a4470856c4f1335abf2ebcf2ffda60481d7/outcomes.ndjson), connect [attentive listening](https://curriculum.praktikal.ee/o/7d2cff462bc98bc8) with [songs and rounds](https://curriculum.praktikal.ee/o/94333bcc0d9f7425) and [duple and triple metre](https://curriculum.praktikal.ee/o/e0e42866de5df9c2). Try the echo in Frère Jacques, then step in twos for the polka or sway in threes for Wiegenlied.
- The [English music taxonomy in Oak National Academy's draft dataset](https://github.com/oaknational/national-curriculum-dataset/blob/bbeadfe17683104f1cefe6bbd226fbb6de5a6870/data/natcurric-2028/subjects/music/music-knowledge-taxonomy.ttl) recommends attending to musical elements across styles and traditions. Compare the repeating arpeggios in Bach with the long melody notes in Satie. This draft and the other resources inform our choices. No prescribed repertoire or institutional endorsement is implied.

## Sequence

Each positive entry in the profile's saved `earned` map counts once. Improving an existing score keeps the same count. The collection, [Owl’s quiz](QUIZ-11.md), recognition games, room ensemble and [Little Concert](ACADEMY-11.md) draw from the same unlocked works. The original stage and classroom pieces retain their existing access.

Players begin with **15 works**. Five anthology selections join the ten originals below. They are Garnys, Menuet in G, The Entertainer, Старинная французская песенка and Symphonie Nr. 5. Each threshold in the table after the first adds five works. At eight distinct achievements the shelf has 35 works. From the ninth through the sixteenth, each new achievement adds five more, up to 75.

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

## Anthology sources

The 45 new entries use project transcriptions of short melodic lines. The game supplies its own tempo, simplifications, listening cues, instrument samples and accompaniment. The `source` field of each [study](../src/catalog/anthology.ts) links to a fixed revision of the notation. The ten Lithuanian songs draw on traditional melodies in the Vaidilutė collection. Their MusicXML files, lyrics, page layouts, arrangements and recordings are excluded from the build.

The other 35 references use Mutopia CC0 editions. Most have credits in the linked score itself. Four point to a part whose license and maintainer appear in the associated header or enclosing score.

| Catalog ID | Edition and credits |
| --- | --- |
| `suite` | [Andreas Scherer](https://github.com/MutopiaProject/MutopiaProject/blob/f0ea248460277d69abe497f962c492d35886b1d4/ftp/BachJS/BWV1007/bwv1007/bwv1007-lys/header.ily) |
| `fifth` | [Stelios Samelis, adapted by Johannes Heinecke](https://github.com/MutopiaProject/MutopiaProject/blob/f0ea248460277d69abe497f962c492d35886b1d4/ftp/BeethovenLv/O67/Symphony5_1/Symphony5_1-lys/Symphony5_1.ly) |
| `turkish` | [Rune Zedeler and Chris Sawer](https://github.com/MutopiaProject/MutopiaProject/blob/f0ea248460277d69abe497f962c492d35886b1d4/ftp/MozartWA/KV331/KV331_3_RondoAllaTurca/KV331_3_RondoAllaTurca-lys/KV331_3_RondoAllaTurca.ly) |
| `trout` | [Maurizio Tomasi](https://github.com/MutopiaProject/MutopiaProject/blob/f0ea248460277d69abe497f962c492d35886b1d4/ftp/SchubertF/D550/forelle/forelle-lys/forelle.ly) |

## Adding a short score

1. Append one object to [anthology.ts](../src/catalog/anthology.ts). Copy the shape of `heron` and give the work a unique, permanent lowercase ID. Keep old entries in place because their order determines their pack. [works.ts](../src/catalog/works.ts) creates new groups and thresholds automatically, including a partial final group.
2. Enter the canonical title, composer or `Traditional`, work reference, pinned score source, meter, tempo and an existing artwork key. Choose an educational skill and write an introduction, a listening cue and context in Lithuanian and English. Base the cue on the exact excerpt the player hears.
3. Enter a monophonic melody in the `tune` field. The [parser](../src/catalog/phrase.ts) reads an ABC subset. `C` is middle C, `c` one octave up, `C,` one down. Prefix every sharp with `^` and every flat with `_`. Accidentals apply to one note. Each unit lasts half a beat. `D2` lasts one beat, `E/` a quarter beat, and `z2` rests for one beat. Insert `|` at bar lines for Little Concert.
4. Check the composition, the specific edition and any assets separately. Add the ID to [licenses.json](../licenses.json) and retain required credits. Current tests expect a pinned Mutopia or Vaidilutė source, 8 or more sounding notes, MIDI pitches 48–96, 2–4 beats per bar, 45–180 BPM and at most 32 beats through the final note. Review the source checks before adopting another archive.
5. Run `npm test` and `npm run build`. Listen in the collection and at home, try the recognition game and check the new quiz questions. The shared templates reuse their narration.

For example, the following original practice line fits two four-beat bars and contains eight notes.

```ts
tune: 'C2 E2 G2 E2 | F2 D2 B,2 C2'
```

For a work already scored for the orchestra, a carol or an Academy song, reuse its ID in [lessons.ts](../src/catalog/lessons.ts). A stage recording needs a start time leaving at least seven seconds. Full concert parts, rhythm charts, dance routines, recordings, karaoke lyrics and timed mixes need their own preparation and rights checks. A short melody alone supports the listening and learning activities described above.
