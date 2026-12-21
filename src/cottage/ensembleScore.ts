import { repertoire } from '../academy/repertoire'
import { arrange, beatsOf, type Piece, type Tone } from '../composer/theory'
import { moreCarols } from '../music/christmas'
import { songs, type Note, type Part, type Role, type Song } from '../music/scores'
import type { Tune } from './music'

export type Chairs = readonly { instrument: number }[]
export type EnsembleScore = { parts: Part[]; beatSeconds: number; duration: number }

const drum = (id: number) => [18, 19, 20, 21, 23, 24].includes(id)
const low = (id: number) => [2, 3, 8, 10, 13, 15, 16, 17].includes(id)
const chords = (id: number) => [4, 25, 27].includes(id)

// Allow a flute or violin to take the tune over bass and chord instruments,
// even if they joined later. Seat order breaks ties between similar voices.
export function rolesFor(chairs: Chairs): Role[] {
  const pitched = chairs.filter(({ instrument }) => !drum(instrument))
  const lead =
    pitched.find(({ instrument: id }) => !low(id) && !chords(id)) ??
    pitched.find(({ instrument: id }) => !low(id)) ??
    pitched.find(({ instrument: id }) => id !== 17) ??
    pitched[0]
  const bass = pitched.find((p) => p !== lead && low(p.instrument))
  const keys = pitched.find((p) => p !== lead && chords(p.instrument))
  const layers: Role[] = ['inner', 'answer', 'pedal', 'ripple']
  let layer = 0
  return chairs.map((p) => {
    if (drum(p.instrument)) return 'beat'
    if (p === lead) return 'theme'
    if (p === bass || p.instrument === 17) return 'bass'
    if (p === keys) return 'ripple'
    return layers[layer++ % layers.length]
  })
}

// Comfortable sounding registers around the available recorded takes. Move
// whole lines by octaves, folding individual outliers only on very wide tunes.
const ranges = [
  [55, 85],
  [48, 73],
  [36, 62],
  [28, 48],
  [48, 84],
  [60, 88],
  [76, 96],
  [52, 80],
  [46, 72],
  [58, 84],
  [36, 73],
  [51, 76],
  [55, 79],
  [40, 67],
  [42, 64],
  [40, 62],
  [30, 53],
  [38, 54],
  [],
  [],
  [],
  [],
  [65, 92],
  [],
  [],
  [45, 86],
  [60, 92],
  [40, 72],
]

function register(id: number, notes: Note[], role: Role) {
  if (drum(id) || !notes.length) return notes
  const [lo, hi] = ranges[id]
  const pitches = notes.map((n) => n.pitch)
  const bottom = Math.min(...pitches)
  const top = Math.max(...pitches)
  const min = Math.ceil((lo - bottom) / 12)
  const max = Math.floor((hi - top) / 12)
  const ideal = Math.round((hi + lo - top - bottom) / 24)
  const shift = 12 * (min > max ? ideal : Math.max(min, Math.min(max, 0)))
  return notes.map((note) => {
    let pitch = note.pitch + shift
    while (pitch < lo) pitch += 12
    while (pitch > hi) pitch -= 12
    const softness = id === 6 ? 0.62 : role === 'theme' ? 1 : 0.88
    return { ...note, pitch, velocity: (note.velocity ?? 0.8) * softness }
  })
}

type Voices = Record<Exclude<Role, 'beat'>, Note[]>
const earlier = (a: Note, b: Note) => a.time - b.time

function concertVoices(song: Song): Voices {
  const part = (role: Role) => song.parts.find((p) => p.role === role)?.notes
  const theme = song.melody!
  // In the concert score two desks swap the tune. Keep only the other
  // player's notes for the answering voice when reassigning the melody.
  const attacks = new Set(theme)
  const replies = [...part('theme')!, ...part('answer')!].filter((n) => !attacks.has(n)).sort(earlier)
  const bass = part('bass')!
  const inner = part('inner')!
  return {
    theme,
    bass,
    inner,
    answer: replies.length ? replies : inner,
    pedal: part('pedal') ?? bass,
    ripple: part('ripple') ?? [...bass, ...inner].sort(earlier),
  }
}

// A short unaccompanied excerpt has no scored bass or chord track. Prefer
// tonal centres whose scale covers the sustained notes and the cadence.
function estimateKey(tune: Tune) {
  const weights = Array<number>(12).fill(0)
  for (const n of tune.notes) weights[n.pitch % 12] += n.length
  const last = tune.notes.at(-1)!.pitch % 12
  const candidates = Array.from({ length: 24 }, (_, i) => {
    const key = i % 12
    const mood = i < 12 ? 0 : 1
    const scale = mood ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]
    const score = scale.reduce(
      (sum, step, j) => sum + weights[(key + step) % 12] * (j === 0 ? 1.24 : j === 4 ? 1.14 : 1),
      0,
    )
    return { key, mood, score: score + (key === last ? 1.5 : 0) }
  })
  return candidates.reduce((a, b) => (a.score >= b.score ? a : b))
}

// Feed an excerpt through the Composer's harmonizer. Its internal four-unit
// bars correspond to two beats, or a full measure in triple time.
function study(tune: Tune, beat: number): Piece {
  const width = tune.meter === 3 ? 3 : 2
  const units = 4 / width
  const notes: Tone[] = []
  let at = 0
  for (const n of tune.notes) {
    const start = Math.round(((n.at * units) / beat) * 96) / 96
    if (start > at) notes.push({ pitch: null, beats: start - at, gain: 0 })
    const beats = Math.max(1, Math.round(((n.length * units) / beat) * 96)) / 96
    notes.push({ pitch: n.pitch, beats, gain: n.gain ?? 0.84 })
    at = start + beats
  }
  const school = repertoire.find((work) => tune.id === 'work:' + work.id)
  const chords: string[] = []
  if (school) {
    for (const n of school.notes) {
      // Preserve the classroom voicing even when one note spans two chords.
      const symbol = n.chord[0] === 48 ? 'C' : n.chord[0] === 53 ? 'F' : 'G'
      for (let bar = Math.floor(n.at / width); bar * width < n.at + n.beats; bar++) {
        chords[bar] ??= symbol
      }
    }
  }
  return {
    ...estimateKey(tune),
    chords,
    id: tune.id,
    title: tune.title,
    tempo: (60 / beat) * units,
    auto: true,
    tracks: [{ instrument: 25, volume: 1, notes }],
  }
}

function composedVoices(piece: Piece, melody: Note[], roles: Role[], authored: boolean) {
  const events = arrange({ ...piece, auto: true })
  const line = (index: number) =>
    events
      .filter((n) => n.track === index)
      .map(({ pitch, time, duration, gain }) => ({ pitch, time, duration, velocity: gain }))
  const bass = line(4)
  const ripple = line(3)
  const inner = ripple.filter((_, i) => i % 2 === 1)
  const answer = ripple.filter((_, i) => i % 2 === 0)
  const voices: Voices = {
    theme: melody,
    bass,
    ripple,
    inner: inner.length ? inner : answer,
    answer,
    pedal: bass.filter((_, i) => i % 2 === 0),
  }
  // Treat short scores as a melody, not as the quantized input to harmony.
  if (!authored) return voices
  // Map all audible authored tracks before generating any extra lines.
  // With fewer pitched chairs than tracks, share one player's timbre.
  const lanes = [0, 1, 2].map(line).filter((notes) => notes.length)
  const seats = ['theme', 'inner', 'answer', 'ripple', 'bass', 'pedal'] as const
  const present = seats.filter((role) => roles.includes(role))
  const assigned: Partial<Voices> = {}
  if (present.length)
    lanes.forEach((lane, i) => {
      const seat = present[i] ?? (present.includes('ripple') ? 'ripple' : 'theme')
      assigned[seat] = [...(assigned[seat] ?? []), ...lane].sort(earlier)
    })
  return { ...voices, ...assigned }
}

function percussion(
  id: number,
  duration: number,
  beat: number,
  meter: number,
  offset: number,
  melody?: Note[],
) {
  // A percussionist playing alone taps the rhythm of the chosen tune.
  // Never transpose an unpitched drum sample to imitate a melody.
  if (melody) {
    return melody.map(({ time, duration }, i) => ({
      pitch: id === 24 ? [36, 42, 38, 42][i % 4] : 60,
      time,
      duration: Math.min(duration, 0.4),
      velocity: id === 20 || id === 21 ? 0.27 : i % 2 ? 0.5 : 0.7,
    }))
  }
  const result: Note[] = []
  for (let b = 0; offset + b * beat < duration - 0.001; b++) {
    const step = b % meter
    const down = step === 0
    const strong = down || (step === 2 && meter === 4)
    const last = step === meter - 1
    const fill = last && (b + 1) % (4 * meter) === 0
    const add = (pitch: number, gain: number, off = 0, length = 0.35) => {
      const time = offset + (b + off) * beat
      if (time < duration - 0.001) result.push({ time, pitch, velocity: gain, duration: beat * length })
    }
    if (id === 18) {
      add(60, strong ? 0.15 : 0.39)
      if (last) add(60, 0.22, 0.5)
      if (fill) add(60, 0.19, 0.75)
    }
    if (id === 19 && strong) add(60, down ? 0.61 : 0.43, 0, 0.72)
    if (id === 20 && b % (meter * 2) === 0) add(60, b ? 0.18 : 0.13, 0, 1.1)
    if (id === 21 && (down || last)) add(60, down ? 0.12 : 0.08, 0, 0.78)
    if (id === 23) {
      add(60, strong ? 0.12 : 0.25)
      if (!down) add(60, 0.15, 0.5)
    }
    if (id === 24) {
      add(strong ? 36 : 38, down ? 0.59 : 0.32)
      add(fill ? 38 : 42, fill ? 0.29 : 0.17, 0.5)
      if (fill) add(38, 0.18, 0.75)
    }
  }
  return result
}

export function ensembleScore(tune: Tune, chairs: Chairs): EnsembleScore {
  if (!tune.notes.length || !chairs.length) throw Error('No playable notes or musicians')
  const beat = 60 / (tune.bpm || 100)
  const meter = tune.meter || 4
  const roles = rolesFor(chairs)
  const song = [...songs, ...moreCarols].find((s) => 'work:' + s.id === tune.id)
  const melody = tune.notes.map(({ pitch, at, length, gain }) => ({
    pitch,
    time: at,
    duration: length * 0.94,
    velocity: gain ?? 0.84,
  }))
  const voices = song
    ? concertVoices(song)
    : composedVoices(tune.piece ?? study(tune, beat), melody, roles, !!tune.piece)
  // Concert exports contain a separate release tail. Loop at the next
  // metrical downbeat and allow the previous notes to decay over that seam.
  const length = Math.max(...tune.notes.map((n) => n.at + n.length))
  const duration = song?.loopBeats ? song.loopBeats * beat : tune.piece ? beatsOf(tune.piece) * beat : length
  // Follow scored downbeats, including the anacrusis in O Tannenbaum.
  const downbeat = song ? (voices.bass[0]?.time ?? 0) : 0
  const parts: Part[] = chairs.map(({ instrument: id }, i) => {
    const role = roles[i]
    const notes =
      role === 'beat'
        ? percussion(
            id,
            duration,
            beat,
            meter,
            downbeat,
            !roles.includes('theme') && i === 0 ? voices.theme : undefined,
          )
        : register(id, voices[role], role)
    const double = chairs.slice(0, i).filter((p, j) => p.instrument === id && role === roles[j]).length
    const events = notes.flatMap((note, j) => {
      // A repeated desk reinforces alternating accents rather than doubling every attack.
      if (double && j > 0 && (j + double) % 2) return []
      const time = note.time + double * 0.012
      if (time >= duration - 0.0001) return []
      return [
        {
          ...note,
          time,
          duration: Math.min(note.duration, duration - time),
          velocity: (note.velocity ?? 1) * (double ? 0.45 : 1),
        },
      ]
    })
    return { id, role, notes: events }
  })
  return { parts, duration, beatSeconds: beat }
}
