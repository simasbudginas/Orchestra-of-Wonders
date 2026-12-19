import { workTitle } from '../catalog/title'

// Short classroom arrangements. The traditional Lithuanian tunes, transposed
// from G to C, were checked against Du_gaideliai, Polka_Keturinė,
// Šiaudų_batai, Plaukė_žąselė and Ant_Kalno_Gluosnys at
// https://github.com/vaidilute-kankles/vaidilute-kankles.github.io/tree/HEAD/assets/musicxml
// Each score line fits one staff. The first token in each measure is
// the accompaniment chord, optionally changing at beat three. A lowercase
// note is in octave five. A suffix gives the length in quarter notes.
type Score = {
  id: string
  title: [string, string]
  bpm: number
  meter: 2 | 3 | 4
  lines: string[]
}

const twinkle = 'C C C G G | F/C A A G2'
const fall = 'F/C F F E E | G/C D D C2'
const echo = 'C/F G G F F | C/G E E D2'
const tunes: Score[] = [
  {
    id: 'twinkle',
    title: workTitle('Ah ! vous dirai-je, maman'),
    bpm: 84,
    meter: 4,
    lines: [twinkle, fall, echo, echo, twinkle, fall],
  },
  {
    id: 'roosters',
    title: workTitle('Du gaideliai'),
    bpm: 96,
    meter: 4,
    lines: ['C G G E C | C G G E C', 'F F A c A | C G2 G2', 'F F A A F | C E G G E', 'G D F E D | C C2 C2'],
  },
  {
    id: 'polka',
    title: workTitle('Keturinė polka'),
    bpm: 76,
    meter: 2,
    lines: [
      'C C0.5 E0.5 D0.5 C0.5 | C G G',
      'G D0.5 F0.5 E0.5 D0.5 | C C C',
      'C C0.5 E0.5 D0.5 C0.5 | C G0.5 G0.5 G',
      'G D0.5 F0.5 E0.5 D0.5 | C C C',
    ],
  },
  {
    id: 'bells',
    title: workTitle('Jingle Bells'),
    bpm: 98,
    meter: 4,
    lines: [
      'C E E E2 | C E E E2',
      'C/G E G C D | C E4',
      'F F F F F',
      'F/C F E E E0.5 E0.5',
      'G G G F D | C C4',
    ],
  },
  {
    id: 'joy',
    title: workTitle('An die Freude'),
    bpm: 82,
    meter: 4,
    lines: [
      'C/F E E F G | G/C G F E D',
      'C C C D E | C/G E1.5 D0.5 D2',
      'C/F E E F G | G/C G F E D',
      'C C C D E | G/C D1.5 C0.5 C2',
    ],
  },
  {
    id: 'birthday',
    title: workTitle('Happy Birthday to You'),
    bpm: 84,
    meter: 3,
    lines: [
      'C G0.5 G0.5 | C A G c | G B2 G0.5 G0.5',
      'G A G d | C c2 G0.5 G0.5',
      'C g e c | F B A f0.5 f0.5',
      'C/G e c d | C c2',
    ],
  },
  // Preserve the first six indices. Progress is stored by song number.
  {
    id: 'shoes',
    title: workTitle('Šiaudų batai'),
    bpm: 80,
    meter: 2,
    lines: [
      'C G E0.5 F0.5 | C G A',
      'G G0.5 F0.5 E0.5 D0.5 | C C C',
      'F F0.5 A0.5 A0.5 F0.5 | C E0.5 G0.5 G',
      'G G0.5 F0.5 E0.5 D0.5 | C C C',
    ],
  },
  {
    id: 'goose',
    title: workTitle('Plaukė žąselė'),
    bpm: 100,
    meter: 3,
    lines: [
      'C C C E | C G2 G',
      'F A c A | C G2 G',
      'F A A A | C G G G',
      'G F E F | C G2 c',
      'G F E D | C C2 C',
    ],
  },
  {
    id: 'willow',
    title: workTitle('Ant kalno gluosnys'),
    bpm: 94,
    meter: 4,
    lines: [
      'C/G C C D D | C E4',
      'C/F G1.5 A0.5 G F | C E4',
      'C/F G1.5 A0.5 G F | C G E D C',
      'C E G G F | C E4',
    ],
  },
  {
    id: 'buns',
    title: workTitle('Hot Cross Buns'),
    bpm: 74,
    meter: 4,
    lines: ['C E D C2 | C E D C2', 'C/G C0.5 C0.5 C0.5 C0.5 D0.5 D0.5 D0.5 D0.5', 'C E D C2'],
  },
  {
    id: 'jacques',
    title: workTitle('Frère Jacques'),
    bpm: 90,
    meter: 4,
    lines: [
      'C C D E C | C C D E C',
      'C E F G2 | C E F G2',
      'C G0.5 A0.5 G0.5 F0.5 E C',
      'C G0.5 A0.5 G0.5 F0.5 E C',
      'C C G C2 | C C G C2',
    ],
  },
  {
    id: 'lamb',
    title: workTitle('Mary Had a Little Lamb'),
    bpm: 96,
    meter: 4,
    lines: ['C E D C D | C E E E2', 'G D D D2 | C E G G2', 'C E D C D | C E E E E', 'G D D E D | C C4'],
  },
  {
    id: 'bridge',
    title: workTitle('London Bridge Is Falling Down'),
    bpm: 94,
    meter: 4,
    lines: [
      'C G1.5 A0.5 G F | C E F G2',
      'G D E F2 | C E F G2',
      'C G1.5 A0.5 G F | C E F G2',
      'G D2 G2 | C E C3',
    ],
  },
  {
    id: 'row',
    title: workTitle('Hänschen klein'),
    bpm: 88,
    meter: 4,
    lines: ['C G E E2 | G F D D2', 'C C D E F | C G G G2', 'C G E E2 | G F D D2', 'C C E G G | C C4'],
  },
]

const pitch: Record<string, number> = {
  C: 60,
  D: 62,
  E: 64,
  F: 65,
  G: 67,
  A: 69,
  B: 71,
  c: 72,
  d: 74,
  e: 76,
  f: 77,
  g: 79,
}
const chords: Record<string, number[]> = { C: [48, 55, 64], F: [53, 57, 60], G: [55, 59, 62] }
type Cue = {
  at: number
  beats: number
  pitch: number
  line: number
  chord: number[]
  downbeat: boolean
  end: boolean
}

function arrange({ id, title, bpm, meter, lines }: Score) {
  let total = 0
  const notes: Cue[] = []
  const staves = lines.map((row, line) => {
    const start = notes.length
    for (const measure of row.split('|')) {
      const [chord, ...tokens] = measure.trim().split(' ')
      const [first, second = first] = chord.split('/')
      let beat = 0
      for (const [i, token] of tokens.entries()) {
        const beats = Number(token.slice(1) || 1)
        notes.push({
          at: total,
          beats,
          pitch: pitch[token[0]],
          line,
          chord: chords[beat < 2 ? first : second],
          downbeat: beat === 0 || (beat === 2 && first !== second),
          end: i === tokens.length - 1,
        })
        beat += beats
        total += beats
      }
    }
    const group = notes.slice(start)
    return {
      start,
      notes: group.map((n) => n.pitch),
      beats: group.map((n) => n.beats),
      barEnds: group.flatMap((n, i) => (n.end ? [i] : [])),
    }
  })
  const low = Math.min(...notes.map((n) => n.pitch))
  return { id, title, bpm, meter, total, low, high: low + 12, notes, staves }
}

export const repertoire = tunes.map(arrange)

// In steady mode the next note opens slightly before the beat. The margin
// stays below half an eighth note, even in the fastest piece.
export function noteAt(notes: Cue[], beat: number, anticipation = 0.18) {
  let i = 0
  while (i + 1 < notes.length && beat >= notes[i + 1].at - anticipation) i++
  return i
}
