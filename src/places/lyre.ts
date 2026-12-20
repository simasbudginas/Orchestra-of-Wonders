import { scale } from '../academy/notes'
export const pitches = [...scale, 72]
// Strings of equal mass per unit length under equal tension have f L = constant.
export function stringLength(pitch: number) {
  return 2 ** ((60 - pitch) / 12)
}
export function frequency(pitch: number) {
  return 440 * 2 ** ((pitch - 69) / 12)
}

const voicings = [
  [60, 64, 67, 72],
  [62, 65, 69, 72],
  [60, 65, 69, 72],
  [62, 64, 67, 71],
]
export function tuning(index: number) {
  const ideal = voicings[index % voicings.length]
  return {
    ideal,
    initial: ideal.map((target, i) => {
      const step = pitches.indexOf(target)
      return pitches[step + (step < 2 || (step <= 5 && i % 2 === 0) ? 2 : -2)]
    }),
  }
}

// A commission starts with one missing string; progressively more of the
// remaining strings need work. Tune and play use the same physical strings.
type Commission = {
  title: [string, string]
  missing: number
  find: 'high' | 'low' | 'middle' | 'ear'
  choices: number[]
  detuned: number[]
  tune: number[]
  beats: number[]
  meter: number
  bpm: number
  bass: number
  enamel: string
}
export const commissions: Commission[] = [
  {
    title: ['Kiškio polka', 'Rabbit’s polka'],
    missing: 3,
    find: 'high',
    choices: [60, 72, 65],
    detuned: [1],
    tune: [0, 1, 2, 3, 2, 1, 2, 0],
    beats: [1, 1, 1, 1, 0.5, 0.5, 1, 2],
    meter: 2,
    bpm: 114,
    bass: 48,
    enamel: '#137974',
  },
  {
    title: ['Meškiuko maršas', 'Bear’s march'],
    missing: 0,
    find: 'low',
    choices: [69, 65, 62],
    detuned: [2, 3],
    tune: [0, 0, 1, 2, 3, 2, 1, 0],
    beats: [0.5, 0.5, 1, 2, 1, 1, 1, 1],
    meter: 4,
    bpm: 98,
    bass: 50,
    enamel: '#274c91',
  },
  {
    title: ['Pelytės valsas', 'Mouse’s waltz'],
    missing: 1,
    find: 'middle',
    choices: [65, 72, 60],
    detuned: [0, 2, 3],
    tune: [1, 2, 3, 2, 1, 0, 1, 0, 2, 3, 2, 1],
    beats: Array(12).fill(1),
    meter: 3,
    bpm: 128,
    bass: 41,
    enamel: '#a13459',
  },
  {
    title: ['Pelėdos lopšinė', 'Owl’s lullaby'],
    missing: 2,
    find: 'ear',
    choices: [65, 67, 69],
    detuned: [0, 1, 3],
    tune: [3, 2, 1, 2, 3, 0, 1, 2, 1, 0, 3, 1],
    beats: [1.5, 0.5, 1, 1, 2, 1, 1, 1.5, 0.5, 1, 1, 4],
    meter: 4,
    bpm: 94,
    bass: 40,
    enamel: '#773a8b',
  },
]
export function repair(index: number) {
  const { ideal, initial } = tuning(index)
  const { detuned } = commissions[index]
  return ideal.map((pitch, i) => (detuned.includes(i) ? initial[i] : pitch))
}
export function pitchAtLength(fraction: number) {
  return pitches.reduce((nearest, note) =>
    Math.abs(stringLength(note) - fraction) < Math.abs(stringLength(nearest) - fraction) ? note : nearest,
  )
}
// Rotate each four-string motif, then use an answering phrase in reverse.
// The written meter and chord remain unchanged for the concert.
export function variation(index: number, take = 0): Commission {
  const job = commissions[index]
  if (!take) return job
  const rotate = (values: number[], shift: number) =>
    values.map((_, i) => values[(i + shift) % values.length])
  const shift = take % job.tune.length
  const tune = rotate(job.tune, shift)
  if (Math.floor(take / job.tune.length) % 2) tune.reverse()
  return { ...job, tune, choices: rotate(job.choices, take) }
}

export function scoreFor(index: number, take = 0) {
  const { tune, bpm, beats, bass, meter } = variation(index, take)
  const { ideal } = tuning(index)
  let beat = 0
  return tune.map((string, i) => {
    const duration = (beats[i] * 60) / bpm
    const event = {
      string,
      pitch: ideal[string],
      time: (beat * 60) / bpm,
      duration,
      bass,
      downbeat: beat % meter === 0,
    }
    beat += beats[i]
    return event
  })
}
