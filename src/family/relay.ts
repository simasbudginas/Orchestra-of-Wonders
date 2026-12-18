import type { Player } from './games'

export const drums = [38, 36] as const
export type Drum = (typeof drums)[number]
export type Hit = Drum | 0
export const steps = 8
export const emptyBar = (size: number = steps): Hit[] => Array(size).fill(0)

const samples: Hit[][] = [
  [36, 0, 38, 0, 36, 36, 38, 0],
  [36, 36, 38, 0, 36, 0, 38, 0],
  [36, 0, 0, 38, 0, 36, 38, 0],
  [36, 0, 38, 38, 36, 0, 0, 38],
  [38, 0, 36, 0, 38, 36, 0, 36],
  [36, 0, 38, 0, 0, 38, 36, 38],
  [36, 38, 0, 38, 36, 36, 0, 38],
  [38, 38, 0, 36, 38, 0, 36, 0],
]

// Cycle through suggestions rather than drawing the same one twice in a row.
export function idea(index: number) {
  return samples[index % samples.length].slice()
}

// In each full round everyone creates once and echoes once. Total turns
// can be unbounded, but we need to remember only the current lap's bars.
export function relay(turn: number, seats: number) {
  const from = turn % seats
  const to = (from + 1) % seats
  return { from, to, round: 1 + Math.floor(turn / seats), last: to === 0 }
}

// Eighth notes in one bar of 4/4. The listener chooses the difficulty.
export function tempo(round: number, level: Player['level']) {
  return [72, 92, 116][level] + Math.min(16, 4 * (round - 1))
}

export function recordIndex(sinceDownbeatMs: number, intervalMs: number, size: number = steps) {
  const index = Math.floor(sinceDownbeatMs / intervalMs + 0.5)
  return index < 0 || index >= size ? -1 : index
}

// Score only slots in which someone played. Keeping the time but changing
// the drum earns half credit. This way adding random hits never helps.
export function compare(pattern: Hit[], answer: Hit[]) {
  let matches = 0
  let changed = 0
  let missed = 0
  let extra = 0
  pattern.forEach((value, i) => {
    if (!value) {
      if (answer[i]) extra++
    } else if (!answer[i]) missed++
    else if (answer[i] === value) matches++
    else changed++
  })
  const total = matches + changed + missed + extra
  const points = total ? Math.round((200 * matches + 100 * changed) / total) : 0
  return { matches, changed, missed, extra, points }
}

// The lane numbers identify pads, independent of the current sampled instruments.
export const kits = [
  { title: ['Būgnai', 'Drums'], 38: { id: 24, pitch: 38 }, 36: { id: 24, pitch: 36 } },
  { title: ['Skambučiai', 'Jingles'], 38: { id: 21, pitch: 60 }, 36: { id: 23, pitch: 60 } },
  { title: ['Klavišai', 'Keys'], 38: { id: 22, pitch: 79 }, 36: { id: 25, pitch: 60 } },
  { title: ['Pasaka', 'Fairy tale'], 38: { id: 26, pitch: 79 }, 36: { id: 4, pitch: 60 } },
] as const

export const rules = ['echo', 'swap', 'reverse'] as const
export type Rule = (typeof rules)[number]
export type Size = 4 | 8

export function response(bar: Hit[], rule: Rule): Hit[] {
  if (rule === 'reverse') return bar.slice().reverse()
  if (rule === 'swap') return bar.map((n) => (n === 0 ? 0 : n === 38 ? 36 : 38))
  return bar.slice()
}

// Gradually fill the spaces in a 4/4 bar. Start on beat one, introduce
// offbeats later for beginners, include a rest, and use both instruments.
export function challenge(
  size: Size,
  level: Player['level'],
  round: number,
  previous: Hit[] = [],
  random = Math.random,
) {
  const count = Math.min(size - 1, size / 2 + level + Math.floor((round - 1) / 2))
  const result = emptyBar(size)
  const available = Array.from({ length: size - 1 }, (_, i) => i + 1)
  const top = random() < 0.5 ? 38 : 36
  result[0] = top
  for (let n = 1; n < count; n++) {
    const choices = size === 8 && level === 0 && n < 4 ? available.filter((i) => i % 2 === 0) : available
    const slot = choices[Math.floor(random() * choices.length)]
    available.splice(available.indexOf(slot), 1)
    result[slot] = n === 1 ? (top === 38 ? 36 : 38) : random() < 0.5 ? 38 : 36
  }
  // No accidental palindromes in backwards mode. Inverting the two
  // voices also guarantees a fresh call even with a constant RNG.
  if (result.every((n, i) => n === result[size - i - 1])) {
    result[available[0]] = top
    result[size - 1] = 0
  }
  return result.every((n, i) => n === previous[i]) ? response(result, 'swap') : result
}
