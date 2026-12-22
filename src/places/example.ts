import { melodyFor, type Work } from '../catalog/works'

// The harp takes a short opening phrase. A discovery plays a longer example.
export function example(work: Work, dream: boolean) {
  const score = melodyFor(work)
  const limit = dream ? 6.5 : 20.5
  return score
    .filter((n) => n.at - score[0].at < limit)
    .map((n) => ({
      pitch: n.pitch,
      time: n.at - score[0].at + 0.1,
      duration: Math.min(n.length, 3.8),
      velocity: 0.76,
    }))
}
