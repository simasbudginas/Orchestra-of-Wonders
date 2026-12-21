import { workTitle } from '../catalog/title'

// Short original instrumental variations on public-domain melodies, not editions
// of the full scores. Each bar starts with its chord (optional second chord
// after '/', a bass inversion after ':'). A pitch is followed by a count in
// eighths, relative to each player's register. Replies use the same notation.
type Labels = [string, string]
export type Note = { time: number; duration: number; pitch: number; velocity?: number }
export type Part = { id: number; notes: Note[]; role?: Role }
export type Song = {
  id: string
  title: Labels
  composer: string
  world: Labels
  ensemble: Labels
  duration: number
  bpm: number
  meter?: number
  // Exclude the exported audio release tail when cycling a live arrangement.
  loopBeats?: number
  parts: Part[]
  melody?: Note[]
}

export type Role = 'theme' | 'answer' | 'bass' | 'inner' | 'pedal' | 'ripple' | 'beat'
type Arrangement = Omit<Song, 'duration' | 'parts'> & {
  meter?: 3 | 4
  bars: string
  replies: string
  dynamics: number[]
  verses: number
  shift?: number
  players: [number, Role, number][]
}
const strings: Labels = ['Styginiai', 'Strings']
const full: Labels = ['Simfoninis', 'Symphony']
const mixed: Labels = ['Mišrus', 'Mixed']
const winds: Labels = ['Pučiamieji', 'Winds']

const spring = `
C C E E E D0.5 C0.5 G3 | C G0.5 F0.5 E E E D0.5 C0.5 G3 |
C/G7 G0.5 F0.5 E F0.5 G0.5 F E D B, G, | C C E E E D0.5 C0.5 G3 |
C G0.5 F0.5 E E E D0.5 C0.5 G3 | C/G7 G0.5 F0.5 E F0.5 G0.5 F E D2 - |
C/C:E C G F0.5 E0.5 F G A G2 | C/C:E C G F0.5 E0.5 F G A G2`
const joy = `
C/F:C E2 E2 F2 G2 | G7/C:E G2 F2 E2 D2 | Am/Dm C2 C2 D2 E2 | C:E/G E3 D D4 |
C/F:C E2 E2 F2 G2 | G7/C:E G2 F2 E2 D2 | Am/Dm C2 C2 D2 E2 | G7/C D3 C C4`
const bells = `
C E2 E2 E4 | C E2 E2 E4 | C:E/G7 E2 G2 C2 D2 | C/C7 E8 |
F F2 F2 F2 F2 | F/C:E F2 E2 E2 E E`
const king = `
Am A, B, C D E C E2 | B7/Bb D# B, D#2 D Bb, D2 |
Am A, B, C D E C E A | E G# E G# E G#4 |
Am A, B, C D E C E2 | B7/Bb D# B, D#2 D Bb, D2 |
Am A, B, C D E C E A | E/Am G# E G# B A4`
const night = `
G G2 - D G2 - D | G G D G B D'2 -2 |
D7 C'2 - A C'2 - A | D7 C' A F# A D2 -2 |
G G - G3 B A G | D7 G F# F#3 A C' F# | G A G G3 B A G | D/G F# D F# A G4`
const cancan = `
C G2 C' D' E' D' C' B | F A2 A2 A C' E' D' |
F/Dm C'2 A2 A C' E' D' | G7 B2 G2 G B D' C' |
C G2 C' D' E' D' C' B | F A2 A2 A C' E' D' |
F/G7 C'2 A2 G B D' B | C:G/C C'2 G2 C'4`
const tell = `
C -2 G, G, G,2 G, G, | C G,2 G, G, C2 D2 | C E2 G, G, G,2 G, G, | C G,2 G, G, C2 E2 |
G D2 G, G, G,2 G, G, | G G,2 G, G, B,2 D2 | C C2 E2 G2 C'2 | G/C B G D B, C4`
const fairy = `
Em B2 G2 B2 A#2 | Em B2 G2 B2 A#2 | Em B G B A# B G B A# | Em B2 G2 E4 |
B7 D#2 F#2 D#2 C2 | B7 D#2 F#2 D#2 C2 | B7 D# F# D# C D# F# D# C | B7/Em B,2 D#2 E4`

const scores: Arrangement[] = [
  {
    id: 'spring',
    title: workTitle('La primavera'),
    composer: 'Antonio Vivaldi',
    world: ['Žydintis miškas', 'Blooming Forest'],
    ensemble: strings,
    players: [
      [0, 'theme', 72],
      [1, 'inner', 55],
      [2, 'pedal', 46],
      [3, 'bass', 32],
      [4, 'ripple', 57],
      [5, 'answer', 72],
    ],
    shift: 4,
    bpm: 114,
    verses: 2,
    dynamics: [96, 93, 88, 67, 68, 73, 82, 88, 96, 93, 80, 84, 89, 97, 105, 99],
    replies: `-4 C2 B, A, | G,4 -2 E2 | C3 D B,2 -2 | -8 |
    -4 E2 C2 | G,3 A, B, D G2 | C4 -2 D2 | E2 F2 G3 E |
    F4 A,2 B,2 | C4 -2 E2 | -2 C2 D2 C2 | F4 -4 |
    -2 D2 E2 D2 | G4 -2 F2 | E D C E B,2 A, B, | C4 -4`,
    bars: `${spring} |
    F C A G2 F E D0.5 C0.5 D | C C2 E2 G2 C'2 | F A F C F A F C F | F A2 F2 C4 |
    G B G D G B G D G | G B2 A2 G2 F2 | C/G E F G E D E F D | C C4 -4`,
  },
  {
    id: 'joy',
    title: workTitle('An die Freude'),
    composer: 'Ludwig van Beethoven',
    world: ['Džiaugsmo rūmai', 'Palace of Joy'],
    ensemble: full,
    players: [
      [0, 'theme', 60],
      [5, 'answer', 72],
      [7, 'inner', 56],
      [12, 'pedal', 60],
      [16, 'bass', 34],
      [17, 'beat', 42],
    ],
    shift: 2,
    bpm: 106,
    verses: 2,
    dynamics: [63, 66, 72, 74, 77, 80, 87, 76, 80, 84, 89, 94, 90, 94, 102, 99],
    replies: `-8 | -2 D2 C2 B,2 | A,4 -2 A,2 | G,2 C2 B, A, G,2 |
    G,4 A,4 | B,3 G, C4 | E4 F2 A2 | G2 F2 E3 - |
    F2 G2 E4 | -2 B,2 C2 G,2 | F2 D2 E2 A2 | G4 D2 -2 |
    C4 A,2 C2 | D2 B,2 G,4 | A,3 C F2 A2 | F2 D2 C4`,
    bars: `${joy} |
    G7/C D2 D2 E2 C2 | G/C D2 E F E2 C2 | G/C D2 E F E2 D2 | C/G C2 D2 G,4 |
    C/F:C E2 E2 F2 G2 | G7/C:E G2 F2 E2 D2 | Am/Dm C2 C2 D2 E2 | G7/C D3 C C4`,
  },
  {
    id: 'bells',
    title: workTitle('Jingle Bells'),
    composer: 'James Lord Pierpont',
    world: ['Kalėdų miestelis', 'Christmas Village'],
    ensemble: mixed,
    players: [
      [22, 'theme', 72],
      [7, 'answer', 60],
      [23, 'beat', 0],
      [25, 'ripple', 52],
      [3, 'bass', 34],
      [11, 'inner', 58],
    ],
    bpm: 118,
    verses: 2,
    dynamics: [83, 87, 94, 93, 88, 84, 90, 94, 83, 86, 95, 98, 97, 92, 96, 98],
    replies: `-4 G, A, B, C | -2 C2 B,2 A,2 | G,4 -2 B,2 | C2 E G Bb2 G2 |
    A4 -2 C2 | A,2 C2 G,4 | B,3 C D4 | -2 G, A, B, D F D |
    C4 -2 G,2 | -4 G,2 C2 | E4 D2 B,2 | C2 E G Bb2 G2 |
    A4 C2 A,2 | -2 C2 G,2 C2 | D2 B,2 G,2 B,2 | C6 -2`,
    bars: `${bells} | G7 E2 D2 D2 E2 | G D4 G4 |
    ${bells} | G7 G2 G2 F2 D2 | C C8`,
  },
  {
    id: 'king',
    title: workTitle('I Dovregubbens hall'),
    composer: 'Edvard Grieg',
    world: ['Magiški požemiai', 'Magic Caverns'],
    ensemble: full,
    players: [
      [10, 'theme', 48],
      [8, 'answer', 48],
      [13, 'inner', 44],
      [3, 'bass', 32],
      [17, 'beat', 42],
      [20, 'beat', 0],
    ],
    shift: 2,
    bpm: 108,
    verses: 2,
    dynamics: [46, 49, 51, 53, 55, 59, 61, 58, 64, 69, 73, 75, 79, 81, 85, 82],
    replies: `-6 A,2 | -2 F#2 -2 F2 | -6 C2 | -4 B, E B,2 |
    -4 C2 A,2 | F#4 F4 | E4 -2 C2 | B,2 E2 C2 -2 |
    A,2 C2 E4 | F#3 B, F3 Bb, | A,2 C2 E2 C2 | B,2 G#,2 E4 |
    C2 A,2 C2 E2 | F#2 D#2 F2 D2 | E2 C2 A,2 E2 | B,2 E2 A,4`,
    bars: `${king} |
    Am A B C' D' E' C' E'2 | B7/Bb D#' B D#'2 D' Bb D'2 |
    Am A B C' D' E' C' E' A' | E G#' E' G#' E' G#'4 |
    Am A B C' D' E' C' E'2 | B7/Bb D#' B D#'2 D' Bb D'2 |
    Am A B C' D' E' C' E' A' | E/Am G#' E' G#' B' A'4`,
  },
  {
    id: 'night',
    title: workTitle('Eine kleine Nachtmusik'),
    composer: 'Wolfgang Amadeus Mozart',
    world: ['Nakties pilis', 'Night Castle'],
    ensemble: strings,
    players: [
      [0, 'theme', 72],
      [1, 'inner', 54],
      [2, 'pedal', 43],
      [3, 'bass', 30],
      [4, 'ripple', 55],
      [9, 'answer', 60],
    ],
    bpm: 116,
    verses: 2,
    dynamics: [100, 95, 100, 90, 70, 73, 78, 70, 78, 80, 86, 82, 90, 93, 99, 98],
    replies: `-2 B,2 -2 B,2 | -4 B,2 G, B, | -2 F#2 -2 F#2 | -4 A,2 D F# |
    B,4 D3 B, | A,4 C3 A, | B,4 D2 B,2 | A,2 C2 B,4 |
    D4 -2 G,2 | F#4 E2 D2 | E4 G4 | A,4 -4 |
    B,2 D2 G2 B,2 | C2 E2 G2 E2 | F#2 D2 C2 A,2 | G,4 -4`,
    bars: `${night} |
    G B2 D'2 B2 G2 | D A2 F#2 D4 | C C'2 E' D' C' B A G | D F#2 A2 D4 |
    G G D G B D'2 B2 | C C' E' D' C' B2 A2 | D7 D F# A D' C' A F# D | G G4 -4`,
  },
  {
    id: 'wish',
    title: workTitle('We Wish You a Merry Christmas'),
    composer: 'Tradicinė',
    world: ['Žaislų karalystė', 'Toy Kingdom'],
    ensemble: winds,
    players: [
      [9, 'theme', 60],
      [10, 'bass', 40],
      [15, 'pedal', 46],
      [14, 'inner', 48],
      [5, 'answer', 72],
      [21, 'beat', 0],
    ],
    shift: 5,
    meter: 3,
    bpm: 112,
    verses: 3,
    dynamics: [69, 81, 78, 86, 82, 89, 84, 93, 82, 78, 82, 84, 85, 94, 89, 99, 91],
    replies: `-6 | -4 G,2 | C3 D C2 | A,4 F#2 |
    G2 D2 -2 | B,4 G#2 | A4 E2 | C2 A,2 G,2 |
    E4 -2 | G4 E2 | -2 D E D2 | E4 C2 |
    D4 B,2 | C2 G,2 E2 | -2 E2 C2 | F2 A,2 D2 | E4 -2`,
    bars: `C -4 G,2 | C C2 C D C B, | F A,2 A,2 A,2 | D7 D2 D E D C |
    G B,2 G,2 G,2 | E7 E2 E F E D | Am C2 A,2 G, G, | F/G7 A,2 D2 B,2 |
    C C4 G,2 | C C2 C2 C2 | G B,4 B,2 | C/Am C2 B,2 A,2 |
    G G,4 G,2 | C E2 D2 C2 | C:G G2 G,2 G, G, | F/G7 A,2 D2 B,2 | C C6`,
  },
  {
    id: 'cancan',
    title: workTitle('Galop infernal'),
    composer: 'Jacques Offenbach',
    world: ['Karnavalas', 'Carnival'],
    ensemble: mixed,
    players: [
      [0, 'theme', 60],
      [6, 'answer', 72],
      [11, 'inner', 55],
      [24, 'beat', 0],
      [16, 'bass', 36],
      [25, 'ripple', 52],
    ],
    bpm: 138,
    verses: 3,
    dynamics: [86, 84, 87, 80, 91, 87, 94, 89, 75, 80, 85, 89, 90, 94, 97, 101],
    replies: `-4 G2 E2 | F3 G A2 -2 | F2 C2 F2 A2 | G2 D2 -4 |
    -2 C2 E2 G2 | A4 -2 F2 | A2 F2 D2 G2 | E2 D2 E2 -2 |
    C4 E2 G2 | -4 B2 G2 | D2 B2 G2 D2 | E4 -2 G2 |
    A2 F2 A2 F2 | G2 E2 G2 E2 | F2 D2 G2 B2 | G2 E2 C4`,
    bars: `${cancan} |
    C E' D' C' B A G F E | G D2 G2 B2 D'2 | G7 F' E' D' C' B A G F | C E2 G2 C'2 E'2 |
    F F'2 A' G' F' E' D' C' | C E'2 G' F' E' D' C' B | G D'2 F' E' D' C' B A | C C'2 G2 C'4`,
  },
  {
    id: 'tell',
    title: workTitle('Guillaume Tell'),
    composer: 'Gioachino Rossini',
    world: ['Kalnų paradas', 'Mountain Parade'],
    ensemble: winds,
    players: [
      [12, 'theme', 60],
      [13, 'answer', 48],
      [14, 'inner', 47],
      [16, 'bass', 34],
      [18, 'beat', 0],
      [19, 'beat', 0],
    ],
    shift: 4,
    bpm: 132,
    verses: 3,
    dynamics: [69, 74, 78, 82, 83, 87, 93, 89, 78, 82, 86, 88, 94, 97, 99, 103],
    replies: `-8 | E4 -2 G,2 | C2 E2 -4 | C4 E2 C2 |
    B,4 -2 D2 | G,4 D2 B,2 | E2 C2 E2 G2 | D2 B,2 C2 -2 |
    -2 E2 E2 C2 | -2 E2 C2 G,2 | -2 F2 F2 C2 | -2 A2 F2 C2 |
    D4 B,4 | D4 G,4 | C2 E2 G2 E2 | F2 D2 E4`,
    bars: `${tell} |
    C G G G2 G G G2 | C G G C'2 G2 E2 | F A A A2 A A A2 | F A A C'2 A2 F2 |
    G G G G2 G G G2 | G G G B2 G2 D2 | C E C E G C'2 G2 | G7/C D2 B,2 C4`,
  },
  {
    id: 'birthday',
    title: workTitle('Happy Birthday to You'),
    composer: 'M. J. Hill & P. S. Hill',
    world: ['Gimtadienio pilis', 'Birthday Castle'],
    ensemble: mixed,
    players: [
      [7, 'theme', 60],
      [11, 'answer', 60],
      [15, 'bass', 40],
      [22, 'inner', 68],
      [24, 'beat', 0],
      [25, 'ripple', 48],
    ],
    shift: 3,
    meter: 3,
    bpm: 98,
    verses: 4,
    dynamics: [67, 81, 75, 85, 81, 100, 90, 92, 86],
    replies: `-6 | F,2 E,2 G,2 | D4 -2 | F2 D2 B,2 |
    E3 D C2 | E2 C2 G,2 | D2 C2 A,2 | G,2 E,2 F,2 | E,4 -2`,
    bars: `C -4 G,1.5 G,0.5 | C A,2 G,2 C2 | G B,4 G,1.5 G,0.5 |
    G7 A,2 G,2 D2 | C C4 G,1.5 G,0.5 | C G2 E2 C2 | F B,2 A,2 F1.5 F0.5 | C:G/G7 E2 C2 D2 | C C6`,
  },
  {
    id: 'fairy',
    title: workTitle('Танец Феи Драже'),
    composer: 'Piotr Tchaikovsky',
    world: ['Saldumynų rūmai', 'Candy Palace'],
    ensemble: full,
    players: [
      [26, 'theme', 72],
      [4, 'ripple', 55],
      [7, 'answer', 60],
      [1, 'inner', 52],
      [2, 'bass', 40],
      [21, 'beat', 0],
    ],
    bpm: 98,
    verses: 2,
    dynamics: [67, 60, 74, 65, 69, 62, 78, 70, 79, 84, 87, 92, 94, 90, 83, 67],
    replies: `-8 | -4 E2 D#2 | -8 | -4 B, G, E,2 |
    -8 | -4 A,2 G,2 | -8 | -4 G, E, B,2 |
    G,4 B,2 G,2 | A,4 E2 C2 | F#4 D2 A,2 | G,2 B,2 D4 |
    -2 E2 -2 G2 | -2 C2 -2 E2 | F#2 D#2 B,2 A,2 | G,4 -4`,
    bars: `${fairy} |
    Em B2 G2 B2 E'2 | Am C'2 A2 C'2 E'2 | D A2 F#2 A2 D'2 | G B2 G2 B2 D'2 |
    C E' C' G C' E' C' G C' | Am C' A E A C' A E A | B7 B D# F# B A F# D# B, | Em E4 -4`,
  },
]

const intervals: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const pitch = (name: string) =>
  intervals[name[0]] +
  (name.includes('#') ? 1 : name.includes('b') ? -1 : 0) +
  (name.includes(',') ? -12 : name.includes("'") ? 12 : 0)

const compact = (value: number) => Math.round(value * 1e6) / 1e6
const fit = (note: number, low: number) => ((note - low + 120) % 12) + low
const splitBars = (text: string) => text.split('|').map((bar) => bar.trim().split(/\s+/))

function chord(name: string, shift: number) {
  const [symbol, inversion] = name.split(':')
  const root = pitch(symbol) + shift
  return {
    root,
    bass: inversion ? pitch(inversion) + shift : root,
    third: root + (symbol.includes('m') ? 3 : 4),
    fifth: root + 7,
    seventh: symbol.endsWith('7') ? root + 10 : undefined,
  }
}

// Keep each line within its tessitura and choose the closest inversion to
// the previous note. Ties favour movement back towards the centre.
function voice(part: Part, base: number, tone: number) {
  const prior = part.notes[part.notes.length - 1]?.pitch ?? base + 6
  const centre = 0.75 * prior + 0.25 * (base + 6)
  return fit(tone, Math.max(base - 2, Math.min(base + 3, Math.round(centre) - 6)))
}

function arrange({
  players,
  bars,
  replies,
  dynamics,
  verses,
  meter = 4,
  shift = 0,
  ...info
}: Arrangement): Song {
  const pulse = 60 / info.bpm
  const lines = splitBars(bars)
  const answers = splitBars(replies)
  if (lines.length !== answers.length || lines.length !== dynamics.length)
    throw Error('Mismatched orchestration for ' + info.id)
  const parts: Part[] = players.map(([id, role]) => ({ id, role, notes: [] }))
  const melody: Note[] = []
  const dance = ['bells', 'cancan', 'tell', 'king'].includes(info.id)
  const fairy = info.id === 'fairy'
  let start = 0

  for (let verse = 0; verse < verses; verse++) {
    const variation = verse % 2 === 1
    for (const [bar, [chords, ...tokens]] of lines.entries()) {
      const phraseEnd = bar === lines.length - 1
      const finale = verse === verses - 1 && phraseEnd
      const swap = variation && bar < lines.length - 4
      const harmony = chords.split('/').map((c) => chord(c, shift))
      const cadence = bar % 4 === 3 || phraseEnd
      const swell = info.id === 'king' ? 1 + 0.36 * verse : 0.96 + (0.13 * verse) / (verses - 1)

      // Follow each piece's written dynamics, anticipating the next bar
      // gradually while giving each phrase room to breathe at its end.
      const add = (i: number, beat: number, value: number, duration: number, gain: number) => {
        const rise = (dynamics[bar + 1] ?? dynamics[bar]) - dynamics[bar]
        const shape = (dynamics[bar] + rise * (beat / meter) * 0.68) / 100
        const accent = beat === 0 ? 1.07 : beat % 1 ? 0.92 : beat === 2 && meter === 4 ? 1.02 : 0.97
        const note = {
          pitch: value,
          time: compact(0.08 + (start + beat) * pulse),
          duration: compact(duration * pulse),
          velocity: compact(gain * swell * shape * accent),
        }
        parts[i].notes.push(note)
        return note
      }

      // The lead and its independent countermelody trade desks. The lead
      // alone drives the karaoke clock even where the reply fills a rest.
      players.forEach(([id, role, base], i) => {
        if (role !== 'theme' && role !== 'answer') return
        const lead = (role === 'theme') !== swap
        const score = lead ? tokens : answers[bar]
        let beat = 0
        for (const token of score) {
          const match = /^([A-G-][#b]?[',]?)([\d.]+)?$/.exec(token)
          if (!match) throw Error(`Invalid note ${token} in ${info.id}`)
          const dur = Number(match[2] ?? 1) / 2
          if (match[1] !== '-') {
            let value = base + pitch(match[1]) + shift
            if (id === 6 && value < 75) value += 12
            const last = beat + dur === meter
            const space = cadence && last && !finale
            const gate = finale && last ? 0.98 : fairy || dance ? (dur < 1 ? 0.72 : 0.85) : 0.97
            const gain = lead ? 1 : id === 6 ? 0.26 : 0.43
            const note = add(i, beat, value, dur * gate * (space ? 0.87 : 1), gain)
            if (lead) melody.push(note)
          }
          beat += dur
        }
        if (beat !== meter) throw Error(`Bar length ${beat} in ${info.id} ${role} at ${bar + 1}`)
      })

      for (let b = 0; b < meter; b++) {
        const change = harmony.length === 2 && b >= 2
        const { root, bass, third, fifth, seventh } = harmony[change ? 1 : 0]
        const strong = b === 0 || (b === 2 && meter === 4)
        const last = b === meter - 1
        const resolve = finale && (harmony.length === 1 ? b === 0 : b === 2)
        if (finale && (harmony.length === 1 ? b > 0 : b === 3)) continue
        players.forEach(([id, role, base], i) => {
          const at = (tone: number) => voice(parts[i], base, tone)
          if (role === 'bass') {
            const walking = variation && !cadence && meter === 4 && !fairy
            if (!strong && !walking && !(change && last)) return
            const tone = strong ? (b === 0 || change ? bass : fifth) : last ? fifth : third
            const length = resolve ? 1.7 : dance || fairy ? 0.56 : walking ? 0.84 : 1.35
            add(i, b, at(tone), length, strong ? 0.65 : 0.41)
          } else if (role === 'inner') {
            const tone = last && seventh != null ? seventh : strong ? third : fifth
            if (resolve) add(i, b, at(third), 1.72, 0.49)
            else if (dance || fairy) {
              // Short off-beat answers leave the downbeat to the bass.
              if (!fairy || strong || variation)
                add(i, b + 0.5, at(tone), fairy ? 0.27 : 0.38, fairy ? 0.34 : 0.45)
            } else if (meter === 3) {
              if (b) add(i, b, at(b === 1 ? third : (seventh ?? fifth)), 0.65, 0.42)
            } else if (strong || variation) {
              // Leave the dominant seventh to the pedal and avoid doubling
              // its dissonance. In the Ode, D minor supports a rising ninth.
              const inner =
                change && (seventh != null || (info.id === 'joy' && third === root + 3)) ? fifth : tone
              add(i, b, at(inner), variation ? 0.8 : 1.84, 0.4)
            }
          } else if (role === 'pedal') {
            if (strong || (change && last)) {
              const tone = resolve ? root : (seventh ?? (b === 0 ? fifth : root))
              add(i, b, at(tone), Math.min(1.86, meter - b - 0.1), id === 12 ? 0.32 : 0.45)
            }
          } else if (role === 'ripple') {
            // Alternating broken chords use a compact voicing on the return.
            const tonic = fit(root, base - 2)
            const upper = [tonic, tonic + third - root, tonic + 7, tonic + 12, tonic + 12 + third - root]
            const figure = variation ? [3, 2, 1, 2, 3, 4, 3, 2] : [0, 2, 3, 4, 2, 3, 1, 2]
            add(i, b, upper[figure[b * 2]], resolve ? 1.5 : 0.48, strong ? 0.39 : 0.34)
            if (!resolve && (variation || !strong || meter === 3))
              add(i, b + 0.5, upper[figure[b * 2 + 1]], 0.44, 0.29)
          } else if (role === 'beat') {
            if (id === 17 && strong) add(i, b, fit(root, base), 0.8, 0.48)
            if (id === 18) {
              add(i, b, 60, 0.32, strong ? 0.22 : 0.49)
              if ((verse > 0 || last) && !resolve) add(i, b + 0.5, 60, 0.22, 0.23)
              if (last && cadence) add(i, b + 0.75, 60, 0.15, 0.31)
            }
            if (id === 19 && strong) add(i, b, 60, 0.73, 0.68)
            if (id === 20 && (b === 0 || (b === 2 && verse > 0))) add(i, b, 60, 1.25, cadence ? 0.25 : 0.09)
            if (id === 21 && (strong || (last && cadence))) add(i, b, 60, 0.63, cadence ? 0.16 : 0.1)
            if (id === 23) {
              add(i, b, 60, 0.32, strong ? 0.16 : 0.26)
              if (!resolve && (variation || !strong || cadence)) add(i, b + 0.5, 60, 0.24, 0.14)
            }
            if (id === 24) {
              add(i, b, strong ? 36 : 38, 0.37, strong ? 0.64 : 0.29)
              if (!resolve && (meter === 4 || variation || last)) add(i, b + 0.5, 42, 0.18, 0.17)
            }
          }
        })
      }
      start += meter
    }
  }
  return { ...info, meter, loopBeats: start, parts, melody, duration: compact(start * pulse + 1.23) }
}

export const songs = scores.map(arrange)
