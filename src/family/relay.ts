import type { Player } from './games'

export const drums = [38, 36] as const
export type Drum = (typeof drums)[number]
export type Hit = Drum | 0
export const steps = 8
export const emptyBar = (): Hit[] => Array(steps).fill(0)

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

export function recordIndex(sinceDownbeatMs: number, intervalMs: number) {
  const index = Math.floor(sinceDownbeatMs / intervalMs + 0.5)
  return index < 0 || index >= steps ? -1 : index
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
