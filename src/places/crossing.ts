import { scale } from '../academy/notes'

export const courses = [
  ['Srovė', 'Current'],
  ['Aidas', 'Echo'],
  ['Bangos', 'Waves'],
] as const
export const contours = {
  up: ['Kyla', 'Up'],
  down: ['Leidžiasi', 'Down'],
  same: ['Nekinta', 'Same'],
  peak: ['Kyla ir leidžiasi', 'Up then down'],
  dip: ['Leidžiasi ir kyla', 'Down then up'],
} as const

export type Contour = keyof typeof contours
export const choices: Contour[][] = [
  ['up', 'down'],
  ['up', 'same', 'down'],
  ['up', 'peak', 'dip', 'down'],
]
export type Puzzle = { notes: number[]; contour: Contour; instrument: number }
export const crossings = 4
export const variations = [
  ['Lėtai', 'Slow'],
  ['Arčiau', 'Closer'],
  ['Greičiau', 'Faster'],
] as const
const pitches = [...scale, 72, 74, 76]
const instruments = [25, 4, 26]

// Each four-star crossing includes every contour in the selected lesson.
// Use scale steps, so even the smallest intervals stay within the C major scale.
export function crossing(level: number, random = Math.random, variation = 0, round = 0): Puzzle[] {
  const pick = (count: number) => Math.floor(random() * count)
  const deck = choices[level].slice()
  if (level === 0) deck.push('up', 'down')
  if (level === 1) deck.push(deck[pick(deck.length)])
  return Array.from({ length: crossings }, (_, index) => {
    const contour = deck.splice(pick(deck.length), 1)[0]
    const first = level === 0 ? (variation ? 1 + pick(3) : 3 + pick(3)) : variation ? 1 : 1 + pick(2)
    const shape = contour === 'same' ? [0, 0] : [0, (contour === 'up' || contour === 'peak' ? 1 : -1) * first]
    if (level === 2)
      shape.push(
        shape[1] + (contour === 'down' || contour === 'peak' ? -1 : 1) * (variation ? 1 : 1 + pick(2)),
      )
    const min = Math.min(...shape)
    const base = pick(pitches.length - (Math.max(...shape) - min)) - min
    return {
      contour,
      notes: shape.map((i) => pitches[base + i]),
      instrument: instruments[(level + round + index) % instruments.length],
    }
  })
}

// Store a seed instead of trusting arbitrary notes, pitches or instrument IDs
// from local storage. The next star resumes from a quiet state on every device.
export function moonSeed() {
  return Math.floor(Math.random() * 0x100000000)
}

export function moonDeck(level: number, variation: number, round: number, seed: number) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }
  return crossing(level, random, variation, round)
}

const laneCount = courses.length * variations.length
export function sanitizeMoon(value: unknown) {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const number = (raw: unknown, max: number, fallback = 0) =>
    typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0 && raw <= max ? raw : fallback
  const list = (raw: unknown, length: number, max: number, fallback = 0) =>
    Array.from({ length }, (_, i) => number(Array.isArray(raw) ? raw[i] : undefined, max, fallback))
  const index = number(v.index, crossings - 1)
  return {
    version: 1,
    best: list(v.best, courses.length, crossings, -1),
    rounds: list(v.rounds, laneCount, 1000000),
    streak: list(v.streak, laneCount, 2),
    points: number(v.points, 100000000),
    chain: v.assisted === true ? 0 : number(v.chain, 100000000),
    level: number(v.level, courses.length - 1),
    variation: number(v.variation, variations.length - 1),
    index,
    clean: number(v.clean, index),
    assisted: v.assisted === true,
    seed: number(v.seed, 0xffffffff, moonSeed()),
  }
}

export function finishCrossing(progress: ReturnType<typeof sanitizeMoon>, correct: number) {
  const { level, variation } = progress
  const index = level * variations.length + variation
  return {
    ...progress,
    best: progress.best.map((n, i) => (i === level ? Math.max(n, correct) : n)),
    rounds: progress.rounds.map((n, i) => (i === index ? n + 1 : n)),
    streak: progress.streak.map((n, i) => (i === index ? (correct >= 3 ? Math.min(n + 1, 2) : 0) : n)),
    // All four solved stars count, including stars reached with hints.
    points: progress.points + crossings + correct,
    index: 0,
    clean: 0,
    assisted: false,
    seed: moonSeed(),
  }
}
