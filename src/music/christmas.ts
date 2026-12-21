import type { Song, Part, Note } from './scores'

// Public-domain melodies in relative C. A unit is an eighth note.
// The score is kept independent of the ten concert arrangements. Each guide
// can be muted completely while the band still plays a full accompaniment.
type Setting = {
  id: string
  title: [string, string]
  composer: string
  tonic: number
  bpm: number
  meter: 3 | 4
  melody: string
  chords: string
  verses: number
  lead: number
  pickup?: number
}

const holly = 'G3 F E2 D2 C2 D2 E2 C2'
const faLaLa = 'D E F D E3 D C2 B,2 C4'
const fir = 'G,2 C3 C C2 D2 E3 E E2 E D E F B,2 D2 C6'
const firChords = 'C G7,C,C C G7,G7,C C'
const settings: Setting[] = [
  {
    id: 'silent',
    title: ['Stille Nacht, heilige Nacht', 'Stille Nacht, heilige Nacht'],
    composer: 'Franz Xaver Gruber',
    tonic: 58,
    bpm: 76,
    meter: 3,
    verses: 1,
    lead: 7,
    melody: `
      G3 A G2 E6 G3 A G2 E6 D'4 D'2 B6 C'4 C'2 G6
      A4 A2 C'3 B A2 G3 A G2 E6
      A4 A2 C'3 B A2 G3 A G2 E6
      D'4 D'2 F'3 D' B2 C'6 E'6
      C'2 G2 E2 G3 F D2 C12`,
    chords: `C C C Am G G7 C C
      F F C C F Dm C Am
      G G7 C C C G7 C C`,
  },
  {
    id: 'halls',
    title: ['Deck the Halls', 'Deck the Halls'],
    composer: 'Nos Galan',
    tonic: 60,
    bpm: 116,
    meter: 4,
    verses: 2,
    lead: 5,
    melody: `${holly} ${faLaLa} ${holly} ${faLaLa}
      D3 E F2 D2 E3 F G2 D2 E F G A B2 C'2 B2 A2 G4
      ${holly} A A A A G3 F E2 D2 C4`,
    chords: `C C G7,C C,G7,C,C C Am G7,C C,G7,C,C
      Dm C,G Am,G G
      C C F,C C,G7,C,C`,
  },
  {
    id: 'tree',
    title: ['O Tannenbaum', 'O Tannenbaum'],
    composer: 'O Tannenbaum',
    tonic: 63,
    bpm: 109,
    meter: 3,
    verses: 2,
    lead: 7,
    pickup: 2,
    melody: `${fir} ${fir}
      G2 G3 E A2 G2 G3 F F4 F2 F3 D G2 F2 F3 E E4
      ${fir}`,
    chords: `${firChords} ${firChords}
      C,C,Am C,C,G7 F Dm G7 C
      ${firChords}`,
  },
  {
    id: 'joycarol',
    title: ['Joy to the World', 'Joy to the World'],
    composer: 'Antioch · Lowell Mason',
    tonic: 60,
    bpm: 104,
    meter: 4,
    verses: 3,
    lead: 12,
    melody: `
      C'2 B1.5 A0.5 G3 F E2 D2 C3 G
      A3 A B3 B C'6 - C' C' B A G G1.5 F0.5 E2
      E E E E0.5 F0.5 G3 F0.5 E0.5 D D D D0.5 E0.5 F3 E0.5 D0.5
      C C'2 A G1.5 F0.5 E F E2 D2 C4`,
    chords: 'C C,G7,C,C F,G C C,G7,G7,C C G7 C,Am,C,F C,G7,C,C',
  },
]

// Short original rounds. Each line is a single bar. The final two bars of
// the waltz put one syllable on each beat to teach the count in both languages.
const originals: Setting[] = [
  {
    id: 'snowflake',
    title: ['Snaigių valsas', 'Snaigių valsas'],
    composer: 'Stebuklų orkestras',
    tonic: 60,
    bpm: 112,
    meter: 3,
    verses: 1,
    lead: 5,
    melody: `
      G2 E D E2 F2 E2 D2 D E F G A2 G2 E2 C2
      G2 A B C'2 B2 A2 G2 A2 F2 D2 E2 D2 C2`,
    chords: 'C G7 Dm C C G Dm C',
  },
  {
    id: 'lantern',
    title: ['Little Lantern', 'Little Lantern'],
    composer: 'Stebuklų orkestras',
    tonic: 58,
    bpm: 126,
    meter: 4,
    verses: 1,
    lead: 7,
    melody: `
      C2 E2 E2 G2 A2 G2 E4 F2 F2 A4 G2 F2 D4
      E2 G2 G2 C'2 B2 A2 G4 A2 G2 F2 D2 G2 E2 C4`,
    chords: 'C Am F G7 C G F,G7 C',
  },
]

const steps: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

function arrange(s: Setting): Song {
  const pulse = 30 / s.bpm
  const silent = s.id === 'silent'
  const tree = s.id === 'tree' || s.id === 'snowflake'
  const joy = s.id === 'joycarol'
  const halls = s.id === 'halls'
  const pickup = s.pickup ?? 0
  const meter = s.meter * 2
  const harmony = s.chords.trim().split(/\s+/)
  const length = meter * harmony.length
  const parts: Part[] = [
    { id: s.lead, role: 'theme', notes: [] },
    { id: 0, role: 'answer', notes: [] },
    { id: 2, role: 'bass', notes: [] },
    { id: silent || halls ? 4 : 25, role: 'ripple', notes: [] },
    { id: joy ? 14 : 1, role: 'inner', notes: [] },
    { id: joy ? 17 : halls ? 23 : 26, role: 'beat', notes: [] },
  ]
  const melody: Note[] = []
  const add = (part: number, at: number, pitch: number, duration: number, velocity: number) => {
    const note = { time: at * pulse, pitch, duration: duration * pulse, velocity }
    parts[part].notes.push(note)
    return note
  }

  for (let verse = 0; verse < s.verses; verse++) {
    const start = verse * length
    // Alternate wind and string soloists by verse or by phrase.
    let at = 0
    for (const token of s.melody.trim().split(/\s+/)) {
      const match = /^([A-G-])([',]?)([\d.]+)?$/.exec(token)!
      const units = Number(match[3] ?? 1)
      if (match[1] !== '-') {
        const pitch = s.tonic + steps[match[1]] + (match[2] === "'" ? 12 : match[2] === ',' ? -12 : 0)
        const lead = silent ? Number(at >= 48 && at < 120) : verse % 2
        const accented = (at + meter - pickup) % meter === 0
        const gate = halls ? 0.84 : joy ? 0.9 : 0.985
        const level = (lead === 1 ? 0.93 : joy ? 0.92 : 1) * (accented ? 1 : 0.92)
        melody.push(add(lead, start + at, pitch, units * gate, level))
      }
      at += units
    }
    if (at !== length) throw Error('Incorrect verse length for ' + s.id + ': ' + at + ' / ' + length)

    // One chord, or a comma-separated chord for each subdivision of a bar.
    // Piano waltz, harp lullaby, dance and anthem use different gestures.
    harmony.forEach((bar, i) => {
      const chords = bar.split(',')
      const finalBar = i === harmony.length - 1
      const end = finalBar && verse === s.verses - 1
      const downbeat = start + pickup + i * meter
      const level = 0.91 + 0.09 * Math.sin((Math.PI * (i + 1)) / harmony.length) + verse * 0.045
      const beat = (part: number, offset: number, pitch: number, units: number, gain: number) => {
        add(part, downbeat + offset, pitch, units, gain * level)
      }
      for (let j = 0; j < meter; j += 2) {
        if (finalBar && j >= meter - pickup) break
        const name = chords[Math.floor((j * chords.length) / meter)]
        const bass = s.tonic - 24 + steps[name[0]]
        const third = bass + 12 + (name.endsWith('m') ? 3 : 4)
        const fifth = bass + 19
        const top = bass + (name.endsWith('7') ? 22 : 24)
        const low = bass + 12
        if (end) {
          if (j !== 0 && j !== meter - 4) continue
          beat(2, j, bass, j === 0 ? meter - 4 : 3.75, 0.54)
          for (const [k, pitch] of [low, third, fifth, top].entries()) beat(3, j + 0.07 * k, pitch, 3, 0.43)
          beat(4, j, third, 3.8, 0.47)
          if (!joy && !halls) beat(5, j, top + 12, 3, 0.28)
          continue
        }
        if (silent) {
          if (!j) {
            beat(2, 0, bass, 5.6, 0.47)
            beat(4, 0, third, 5.4, 0.34)
            if (!(i % 2)) beat(5, 0, top + 12, 2.4, 0.23)
          }
          const harp = [low, fifth, top, third + 12, top, fifth]
          beat(3, j, harp[j], 2.2, 0.41)
          beat(3, j + 1, harp[j + 1], 1.6, 0.31)
        } else if (tree) {
          if (!j) {
            beat(2, 0, bass, 2.4, 0.63)
            beat(3, 0, low, 2, 0.56)
            if (i % 5 === 0) beat(5, 0, top + 12, 2.7, 0.32)
          } else {
            beat(3, j, third, 1.3, 0.46)
            beat(3, j + 0.04, top, 1.3, 0.41)
            beat(4, j, fifth, 1.15, 0.42)
            if (verse) beat(5, j + 1, j === 2 ? third + 12 : fifth + 12, 1, 0.21)
          }
        } else if (halls) {
          if (j % 4 === 0) {
            beat(2, j, bass, 1.18, 0.78)
            beat(3, j, low, 1.8, 0.6)
          } else {
            beat(4, j, third, 1.15, 0.57)
            beat(3, j, fifth, 1.8, 0.48)
            beat(5, j, 60, 1.3, 0.18)
          }
          beat(3, j + 1, j % 4 ? third + 12 : top, 1, 0.4)
          if (verse && j % 4 === 0) beat(4, j + 1, fifth, 0.86, 0.35)
        } else {
          if (j % 4 === 0) {
            beat(2, j, bass, 3.55, 0.65)
            beat(4, j, third, 3.4, 0.44)
            if (verse === 2 || !j) beat(5, j, bass, 2.4, 0.39)
          }
          beat(3, j, low, 1.68, 0.56)
          beat(3, j, fifth, 1.68, 0.51)
          beat(3, j, top, 1.68, 0.39)
          if (verse === 1) beat(3, j + 1, third + 12, 1.1, 0.42)
        }
      }
    })
  }
  return {
    id: s.id,
    title: s.title,
    composer: s.composer,
    world: ['Kalėdos', 'Christmas'],
    ensemble: ['Mišrus', 'Mixed'],
    bpm: s.bpm,
    meter: s.meter,
    loopBeats: (length * s.verses) / 2,
    parts,
    melody,
    duration: length * s.verses * pulse + 1.25,
  }
}

export const moreCarols = settings.map(arrange)
export const winterSongs = originals.map(arrange)
export function carolTonic(song: Song) {
  return [...settings, ...originals].find((s) => s.id === song.id)?.tonic ?? (song.id === 'bells' ? 60 : 65)
}
