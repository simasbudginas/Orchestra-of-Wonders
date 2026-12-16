// Short classroom arrangements. The traditional Lithuanian tunes, transposed
// from G to C, were checked against Du_gaideliai and Polka_Keturinė at
// https://github.com/vaidilute-kankles/vaidilute-kankles.github.io/tree/HEAD/assets/musicxml
// Each score line fits one staff. The first token in each measure is
// the accompaniment chord, optionally changing at beat three. A lowercase
// note is in octave five. A suffix gives the length in quarter notes.
type Score = {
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
    title: ['Žiba žiba žvaigždelė', 'Twinkle, Twinkle, Little Star'],
    bpm: 84,
    meter: 4,
    lines: [twinkle, fall, echo, echo, twinkle, fall],
  },
  {
    title: ['Du gaideliai', 'Two Little Roosters'],
    bpm: 96,
    meter: 4,
    lines: ['C G G E C | C G G E C', 'F F A c A | C G2 G2', 'F F A A F | C E G G E', 'G D F E D | C C2 C2'],
  },
  {
    title: ['Keturinė polka', 'Keturinė Polka'],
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
    title: ['Skamba varpeliai', 'Jingle Bells'],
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
    title: ['Odė džiaugsmui', 'Ode to Joy'],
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
    title: ['Su gimimo diena', 'Happy Birthday'],
    bpm: 84,
    meter: 3,
    lines: [
      'C G0.5 G0.5 | C A G c | G B2 G0.5 G0.5',
      'G A G d | C c2 G0.5 G0.5',
      'C g e c | F B A f0.5 f0.5',
      'C/G e c d | C c2',
    ],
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

function arrange({ title, bpm, meter, lines }: Score) {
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
  return { title, bpm, meter, total, low, high: low + 12, notes, staves }
}

export const repertoire = tunes.map(arrange)

// In steady mode the next note opens slightly before the beat. The margin
// stays below half an eighth note, even in the fastest piece.
export function noteAt(notes: Cue[], beat: number, anticipation = 0.18) {
  let i = 0
  while (i + 1 < notes.length && beat >= notes[i + 1].at - anticipation) i++
  return i
}
