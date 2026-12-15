// Short original instrumental variations on public-domain melodies, not editions
// of the full scores. Each bar starts with its chord (optional second chord
// after '/'). A pitch is followed by a count in eighths. C = middle C.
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
  parts: Part[]
  melody?: Note[]
}

export type Role = 'theme' | 'answer' | 'bass' | 'inner' | 'pedal' | 'ripple' | 'beat'
type Arrangement = Omit<Song, 'duration' | 'parts'> & {
  meter?: 3 | 4
  bars: string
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
C/G G0.5 F0.5 E F0.5 G0.5 F E D B, G, | C C E E E D0.5 C0.5 G3 |
C G0.5 F0.5 E E E D0.5 C0.5 G3 | C/G G0.5 F0.5 E F0.5 G0.5 F E D2 - |
C C G F0.5 E0.5 F G A G2 | C C G F0.5 E0.5 F G A G2`
const joy = `
C E2 E2 F2 G2 | G/C G2 F2 E2 D2 | C C2 C2 D2 E2 | C/G E3 D D4 |
C E2 E2 F2 G2 | G/C G2 F2 E2 D2 | C C2 C2 D2 E2 | G/C D3 C C4`
const bells = `
C E2 E2 E4 | C E2 E2 E4 | C E2 G2 C2 D2 | C E8 |
F F2 F2 F2 F2 | C F2 E2 E2 E E`
const king = `
Am A, B, C D E C E2 | E/Bb D# B, D#2 D Bb, D2 |
Am A, B, C D E C E A | E G# E G# E G#4 |
Am A, B, C D E C E2 | E/Bb D# B, D#2 D Bb, D2 |
Am A, B, C D E C E A | E/Am G# E G# B A4`
const night = `
G G2 - D G2 - D | G G D G B D'2 -2 |
D C'2 - A C'2 - A | D C' A F# A D2 -2 |
G G - G3 B A G | D G F# F#3 A C' F# | G A G G3 B A G | D/G F# D F# A G4`
const cancan = `
C G2 C' D' E' D' C' B | C A2 A2 A C' E' D' |
F C'2 A2 A C' E' D' | G B2 G2 G B D' C' |
C G2 C' D' E' D' C' B | C A2 A2 A C' E' D' |
F C'2 A2 G B D' B | G/C C'2 G2 C'4`
const tell = `
C -2 G, G, G,2 G, G, | C G,2 G, G, C2 D2 | C E2 G, G, G,2 G, G, | C G,2 G, G, C2 E2 |
G D2 G, G, G,2 G, G, | G G,2 G, G, B,2 D2 | C C2 E2 G2 C'2 | G/C B G D B, C4`
const fairy = `
Em B2 G2 B2 A#2 | Em B2 G2 B2 A#2 | Em B G B A# B G B A# | Em B2 G2 E4 |
B7 D#2 F#2 D#2 C2 | B7 D#2 F#2 D#2 C2 | B7 D# F# D# C D# F# D# C | B7/Em B,2 D#2 E4`

const scores: Arrangement[] = [
  {
    id: 'spring',
    title: ['Pavasaris', 'Spring'],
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
    bars: `${spring} |
    F C A G2 F E D0.5 C0.5 D | C C2 E2 G2 C'2 | F A F C F A F C F | F A2 F2 C4 |
    G B G D G B G D G | G B2 A2 G2 F2 | C/G E F G E D E F D | C C4 -4`,
  },
  {
    id: 'joy',
    title: ['Odė džiaugsmui', 'Ode to Joy'],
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
    bars: `${joy} |
    G/C D2 D2 E2 C2 | G/C D2 E F E2 C2 | G/C D2 E F E2 D2 | G C2 D2 G,4 |
    C E2 E2 F2 G2 | G/C G2 F2 E2 D2 | C C2 C2 D2 E2 | G/C D3 C C4`,
  },
  {
    id: 'bells',
    title: ['Skamba varpeliai', 'Jingle Bells'],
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
    bars: `${bells} | G E2 D2 D2 E2 | G D4 G4 |
    ${bells} | G G2 G2 F2 D2 | C C8`,
  },
  {
    id: 'king',
    title: ['Kalnų karaliaus oloje', 'In the Hall of the Mountain King'],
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
    bars: `${king} |
    Am A B C' D' E' C' E'2 | E/Bb D#' B D#'2 D' Bb D'2 |
    Am A B C' D' E' C' E' A' | E G#' E' G#' E' G#'4 |
    Am A B C' D' E' C' E'2 | E/Bb D#' B D#'2 D' Bb D'2 |
    Am A B C' D' E' C' E' A' | E/Am G#' E' G#' B' A'4`,
  },
  {
    id: 'night',
    title: ['Mažoji nakties muzika', 'Eine kleine Nachtmusik'],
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
    bars: `${night} |
    G B2 D'2 B2 G2 | D A2 F#2 D4 | C C'2 E' D' C' B A G | D F#2 A2 D4 |
    G G D G B D'2 B2 | C C' E' D' C' B2 A2 | D D F# A D' C' A F# D | G G4 -4`,
  },
  {
    id: 'wish',
    title: ['Linksmų Kalėdų', 'We Wish You a Merry Christmas'],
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
    bars: `C -4 G,2 | C C2 C D C B, | F A,2 A,2 A,2 | D D2 D E D C |
    G B,2 G,2 G,2 | E E2 E F E D | Am C2 A,2 G, G, | F/G A,2 D2 B,2 |
    C C4 G,2 | C C2 C2 C2 | G B,4 B,2 | Am C2 B,2 A,2 |
    G G,4 G,2 | C E2 D2 C2 | F G2 G,2 G, G, | F/G A,2 D2 B,2 | C C6`,
  },
  {
    id: 'cancan',
    title: ['Kankanas', 'Can-Can'],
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
    bars: `${cancan} |
    C E' D' C' B A G F E | G D2 G2 B2 D'2 | G F' E' D' C' B A G F | C E2 G2 C'2 E'2 |
    F F'2 A' G' F' E' D' C' | C E'2 G' F' E' D' C' B | G D'2 F' E' D' C' B A | C C'2 G2 C'4`,
  },
  {
    id: 'tell',
    title: ['Viliamas Telis', 'William Tell'],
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
    bars: `${tell} |
    C G G G2 G G G2 | C G G C'2 G2 E2 | F A A A2 A A A2 | F A A C'2 A2 F2 |
    G G G G2 G G G2 | G G G B2 G2 D2 | C E C E G C'2 G2 | G/C D2 B,2 C4`,
  },
  {
    id: 'birthday',
    title: ['Su gimimo diena', 'Happy Birthday'],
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
    bars: `C -4 G,1.5 G,0.5 | C A,2 G,2 C2 | G B,4 G,1.5 G,0.5 |
    G A,2 G,2 D2 | C C4 G,1.5 G,0.5 | C G2 E2 C2 | F B,2 A,2 F1.5 F0.5 | C/G E2 C2 D2 | C C6`,
  },
  {
    id: 'fairy',
    title: ['Cukrinių slyvų fėjos šokis', 'Dance of the Sugar Plum Fairy'],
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

const fit = (note: number, low: number) => ((note - low + 120) % 12) + low
const compact = (value: number) => Math.round(value * 1e6) / 1e6

function arrange({ players, bars, verses, meter = 4, shift = 0, ...info }: Arrangement): Song {
  const pulse = 60 / info.bpm
  const lines = bars
    .trim()
    .split('|')
    .map((b) => b.trim().split(/\s+/))
  const length = lines.length * verses * meter
  const parts: Part[] = players.map(([id, role]) => ({ id, role, notes: [] }))
  const melody: Note[] = []
  let start = 0

  for (let verse = 0; verse < verses; verse++) {
    // Change the orchestration between variations. The second player carries
    // the tune in the reply and the original lead returns for the finale.
    const swap = verse % 2 === 1
    for (const [bar, [chords, ...tokens]] of lines.entries()) {
      const phraseEnd = bar === lines.length - 1
      const finale = verse === verses - 1 && phraseEnd
      const swapThisBar = swap && bar < lines.length - 4
      const harmony = chords.split('/')
      const swell =
        info.id === 'king'
          ? 0.47 + (0.67 * start) / length
          : 0.84 + 0.18 * (verse / (verses - 1)) + 0.065 * Math.cos((bar * Math.PI) / 2)
      const add = (i: number, beat: number, value: number, duration: number, gain: number) => {
        parts[i].notes.push({
          pitch: value,
          time: compact(0.08 + (start + beat) * pulse),
          duration: compact(duration * pulse),
          velocity: compact(gain * swell * (beat === 0 ? 1.08 : beat % 1 === 0 ? 1 : 0.92)),
        })
      }

      let beat = 0
      for (const token of tokens) {
        const match = /^([A-G-][#b]?[',]?)([\d.]+)?$/.exec(token)
        if (!match) throw Error(`Invalid note ${token} in ${info.id}`)
        const dur = Number(match[2] ?? 1) / 2
        if (match[1] !== '-')
          players.forEach(([id, role, base], i) => {
            if (role !== 'theme' && role !== 'answer') return
            const lead = (role === 'theme') !== swapThisBar
            // The second voice shadows the tune at cadences and otherwise
            // punctuates its rests with soft chord tones.
            if (!lead && !phraseEnd && bar % 4 !== 3 && bar < lines.length - 4) return
            const accent = info.id === 'king' || info.id === 'fairy' || info.id === 'tell' ? 0.74 : 0.94
            const value = base + pitch(match[1]) + shift
            add(i, beat, value + (id === 6 && value < 75 ? 12 : 0), dur * accent, lead ? 1 : 0.35)
            if (lead) melody.push(parts[i].notes[parts[i].notes.length - 1])
          })
        beat += dur
      }
      if (beat !== meter) throw Error(`Bar length ${beat} in ${info.id} at ${bar + 1}`)

      for (let b = 0; b < meter; b++) {
        const change = harmony.length === 2 && b >= Math.ceil(meter / 2)
        const chord = harmony[change ? 1 : 0]
        const root = pitch(chord) + shift
        const third = chord.includes('m') ? 3 : 4
        const strong = b === 0 || (b === 2 && meter === 4)
        const last = b === meter - 1
        players.forEach(([id, role, base], i) => {
          const tonic = fit(root, base)
          if (role === 'theme' || role === 'answer') {
            if ((role === 'theme') !== swapThisBar || phraseEnd || bar % 4 === 3 || bar >= lines.length - 4)
              return
            if (strong) add(i, b, fit(root + (b === 0 ? 7 : third), base), 1.44, 0.26)
          } else if (role === 'bass') {
            if (!strong && !change && !(verse % 2 === 1 && meter === 4)) return
            const fifth = (b === 2 && !change && !phraseEnd) || (b === 3 && !phraseEnd)
            add(i, b, fifth ? fit(root + 7, base) : tonic, phraseEnd ? 0.96 : 0.74, strong ? 0.67 : 0.43)
          } else if (role === 'inner') {
            const interval = strong ? third : 7
            const sync = ['cancan', 'bells', 'tell', 'king'].includes(info.id)
            if (finale && b !== 0) return
            add(
              i,
              b + (sync && !finale ? 0.5 : 0),
              fit(root + interval, base),
              finale ? 1.72 : sync ? 0.36 : 0.71,
              sync ? 0.49 : 0.39,
            )
          } else if (role === 'pedal') {
            if (strong || (change && last))
              add(i, b, fit(root + (b === 0 ? 7 : 0), base), Math.min(1.7, meter - b - 0.1), 0.42)
          } else if (role === 'ripple') {
            const figure =
              verse % 2 === 0
                ? [0, 7, 12, 12 + third, 19, 12 + third, 12, 7]
                : [12, 7, 12 + third, 7, 19, 7, 12 + third, 7]
            if (finale && b > 0) return
            add(i, b, tonic + figure[2 * b], 0.56, 0.36)
            if (meter === 3 || verse !== 0 || !strong) add(i, b + 0.5, tonic + figure[2 * b + 1], 0.46, 0.32)
          } else if (role === 'beat') {
            if (finale && b > 0) return
            if (id === 17 && strong) add(i, b, tonic, 0.8, 0.48)
            if (id === 18) {
              add(i, b, 60, 0.32, strong ? 0.22 : 0.49)
              if ((verse > 0 || last) && !finale) add(i, b + 0.5, 60, 0.26, 0.23)
            }
            if (id === 19 && strong) add(i, b, 60, 0.73, 0.68)
            if (id === 20 && (b === 0 || (b === 2 && verse > 0))) add(i, b, 60, 1.25, phraseEnd ? 0.28 : 0.12)
            if (id === 21 && (strong || last)) add(i, b, 60, 0.63, strong ? 0.12 : 0.17)
            if (id === 23) {
              add(i, b, 60, 0.32, strong ? 0.16 : 0.26)
              if (!finale) add(i, b + 0.5, 60, 0.24, 0.14)
            }
            if (id === 24) {
              add(i, b, strong ? 36 : 38, 0.37, strong ? 0.64 : 0.29)
              if (!finale) add(i, b + 0.5, 42, 0.18, 0.17)
            }
          }
        })
      }
      start += meter
    }
  }
  for (const part of parts) part.notes.sort((a, b) => a.time - b.time)
  return { ...info, parts, melody, duration: compact(length * pulse + 1.23) }
}

export const songs = scores.map(arrange)
