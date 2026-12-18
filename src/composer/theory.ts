export type Tone = { pitch: number | null; beats: number; gain: number }
export type Track = { instrument: number; volume: number; notes: Tone[] }
export type Piece = {
  id: string
  title: string
  tracks: Track[]
  mood: number
  tempo: number
  key: number
  auto: boolean
  chords: string[]
}
export type Event = {
  time: number
  duration: number
  pitch: number
  instrument: number
  gain: number
  track: number
  index: number
}

export const moods: [string, string][] = [
  ['Linksma', 'Happy'],
  ['Liūdna', 'Sad'],
  ['Paslaptinga', 'Mysterious'],
  ['Svajinga', 'Dreamy'],
]
export function scaleFor(key: number, mood: number): number[] {
  return (mood === 1 || mood === 2 ? [0, 2, 3, 5, 7, 8, 10, 12] : [0, 2, 4, 5, 7, 9, 11, 12]).map(
    (n) => n + 60 + key,
  )
}
const names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
export const chordOptions = ['', ...names.flatMap((name) => [name, name + 'm', name + '7'])]
export function keyName(piece: Piece) {
  return names[piece.key] + (piece.mood === 1 || piece.mood === 2 ? 'm' : '')
}
export function beatsOf(piece: Piece) {
  return Math.max(0, ...piece.tracks.map((t) => t.notes.reduce((sum, n) => sum + n.beats, 0)))
}

function chord(name: string) {
  const root = names.indexOf(name.replace(/[m7]$/, ''))
  const intervals = name.endsWith('7') ? [0, 4, 7, 10] : [0, name.endsWith('m') ? 3 : 4, 7]
  return intervals.map((d) => root + d)
}

// One weight per pitch class per measure. Downbeats and sustained tones carry
// more harmonic information than brief passing notes, including across barlines.
function barWeights(piece: Piece) {
  const bars = Array.from({ length: Math.ceil(beatsOf(piece) / 4) }, () => Array<number>(12).fill(0))
  piece.tracks.forEach(({ notes, volume }, track) => {
    let at = 0
    for (const n of notes) {
      const end = at + n.beats
      if (n.pitch !== null) {
        for (let i = Math.floor(at / 4); i < Math.ceil(end / 4); i++) {
          const start = Math.max(at, i * 4)
          const duration = Math.min(end, (i + 1) * 4) - start
          const stress = start % 4 === 0 ? 1.5 : start % 2 === 0 ? 1.18 : 1
          bars[i][n.pitch % 12] += duration * stress * n.gain * volume * (track === 0 ? 1.4 : 1)
        }
      }
      at = end
    }
  })
  return bars
}

export function harmony(piece: Piece): string[] {
  const weights = barWeights(piece)
  const tonic = keyName(piece)
  const minor = tonic.endsWith('m')
  const dominant = names[(piece.key + 7) % 12] + '7'
  const candidates = scaleFor(piece.key, piece.mood)
    .slice(0, 7)
    .flatMap((pitch, i) => {
      const quality = (minor ? ['m', null, '', 'm', 'm', '', ''] : ['', 'm', 'm', '', '', 'm', null])[i]
      return quality === null ? [] : [names[pitch % 12] + quality]
    })
  let previous = [{ score: 0, sequence: [] as string[] }]
  // Find the best complete progression, allowing a manually chosen chord
  // to influence its neighbours. Favour motion by fifths and V7 → I cadences.
  weights.forEach((bar, i) => {
    const fixed = piece.chords[i]
    const options = fixed && chordOptions.includes(fixed) ? [fixed] : [...candidates, dominant]
    previous = options.map((name) => {
      const tones = chord(name)
      const entry = bar.reduce((sum, weight, n) => {
        const degree = tones.findIndex((t) => t % 12 === n)
        const clash = tones.some((t) => (t - n + 12) % 12 === 1 || (n - t + 24) % 12 === 1)
        const fit = degree === 0 ? 1.12 : degree >= 0 ? 1 : clash ? -0.75 : -0.15
        return sum + weight * fit
      }, 0)
      const tonicBias = name === tonic ? (i === 0 || i === weights.length - 1 ? 0.96 : 0.25) : 0
      const choices = previous.map(({ sequence, score }) => {
        const prior = sequence.at(-1)
        const transition = !prior
          ? 0
          : prior === dominant && name === tonic
            ? 0.58
            : prior === name
              ? -0.35
              : (tones[0] - chord(prior)[0] + 12) % 12 === 5
                ? 0.26
                : 0
        return { sequence: [...sequence, name], score: score + entry + tonicBias + transition }
      })
      return choices.reduce((a, b) => (a.score >= b.score ? a : b))
    })
  })
  return previous.reduce((a, b) => (a.score >= b.score ? a : b)).sequence
}

// Each pattern describes a harp phrase using [beat, chord tone, length].
// A tone number beyond the chord size continues into the next octave.
const phrases: number[][][] = [
  [
    [0, 0, 0.7],
    [0.5, 1, 0.45],
    [1, 2, 0.75],
    [1.5, 1, 0.42],
    [2, 0, 0.7],
    [2.5, 1, 0.44],
    [3, 2, 0.85],
    [3, 3, 0.85],
  ],
  [
    [0, 0, 1.8],
    [1, 1, 1.48],
    [2, 2, 1.5],
    [3, 1, 0.86],
  ],
  [
    [0, 0, 0.55],
    [0.5, 2, 0.48],
    [1.5, 1, 0.43],
    [2.5, 3, 0.47],
    [3.5, 2, 0.47],
  ],
  [
    [0, 0, 1],
    [0.5, 2, 1],
    [1, 3, 1],
    [1.5, 4, 1],
    [2, 5, 1],
    [2.5, 4, 1],
    [3, 3, 1],
    [3.5, 2, 0.5],
  ],
]
export function arrange(piece: Piece): Event[] {
  const beat = 60 / piece.tempo
  const events: Event[] = []
  piece.tracks.forEach(({ instrument, volume, notes }, track) => {
    let at = 0
    notes.forEach(({ pitch, beats, gain }, index) => {
      if (pitch !== null && gain * volume > 0)
        events.push({
          time: at * beat,
          duration: beats * beat,
          pitch,
          instrument,
          gain: gain * volume,
          track,
          index,
        })
      at += beats
    })
  })
  if (piece.auto && events.length) {
    const total = beatsOf(piece)
    const mood = piece.mood
    harmony(piece).forEach((name, index) => {
      const tones = chord(name)
      const root = tones[0]
      const base = 48 + (root >= 8 ? -12 : 0)
      const voice = (n: number) => base + tones[n % tones.length] + 12 * Math.floor(n / tones.length)
      const bass = 36 + root
      const add = (track: number, pitch: number, offset: number, beats: number, gain: number) => {
        const at = index * 4 + offset
        const length = Math.min(total - at, beats)
        if (length > 0)
          events.push({
            time: at * beat,
            duration: length * beat,
            pitch,
            instrument: track === 3 ? 4 : 2,
            gain,
            track,
            index,
          })
      }
      // A long final chord leaves room for the lead's last sustained note.
      const close = index * 4 + 4 === total && (piece.tracks[0]?.notes.at(-1)?.beats ?? 0) >= 2
      for (const [offset, n, length] of phrases[mood]) {
        if (close && offset >= 2) continue
        add(3, voice(n), offset, length, (offset === 0 ? 0.41 : 0.32) * (mood === 3 ? 0.85 : 1))
      }
      if (close) for (let n = 0; n < tones.length; n++) add(3, voice(n), 2, 1.85, 0.29)
      add(4, bass, 0, mood === 0 ? 0.68 : mood === 2 ? 0.86 : 1.9, 0.45)
      add(4, close || mood === 1 ? bass : bass + 7, 2, close ? 1.86 : mood === 0 ? 0.68 : 1.35, 0.35)
    })
  }
  return events.sort((a, b) => a.time - b.time || a.track - b.track)
}
