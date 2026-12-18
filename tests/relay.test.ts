import { describe, expect, it } from 'vitest'
import { compare, emptyBar, idea, recordIndex, relay, steps, tempo } from '../src/family/relay'

describe('Rhythm relay', () => {
  it('passes every turn to the last listener and gives each player the same number of answers', () => {
    for (const seats of [2, 3, 4]) {
      const turns = Array.from({ length: seats * 100 }, (_, i) => relay(i, seats))
      for (const [i, turn] of turns.entries()) {
        expect(turn.to).toBe(relay(i + 1, seats).from)
        expect(turn.to).not.toBe(turn.from)
        expect(turn.last).toBe(relay(i + 1, seats).round !== turn.round)
      }
      for (let player = 0; player < seats; player++)
        expect(turns.filter((t) => t.to === player)).toHaveLength(100)
    }
  })
  it('scores drum selection, extra hits and missed hits without awarding rests', () => {
    expect(compare([36, 38, 38, 0, 0], [36, 36, 0, 38, 0])).toEqual({
      matches: 1,
      changed: 1,
      missed: 1,
      extra: 1,
      points: 75,
    })
    expect(compare(emptyBar(), emptyBar()).points).toBe(0)
    for (let i = 0; i < 16; i++) {
      const target = idea(i)
      expect(target).toHaveLength(steps)
      expect(target).not.toEqual(idea(i + 1))
      expect(compare(target, target).points).toBe(200)
      expect(compare(target, emptyBar()).points).toBe(0)
      target.fill(0)
      expect(idea(i)).not.toEqual(target)
    }
  })
  it('uses the nearest pulse and ignores taps outside the measure', () => {
    expect([-151, -149, 0, 149, 151, 2100, 2249, 2250].map((t) => recordIndex(t, 300))).toEqual([
      -1, 0, 0, 0, 1, 7, 7, -1,
    ])
  })
  it('raises the tempo gradually, respects individual levels and caps it on endless runs', () => {
    for (const level of [0, 1, 2] as const) {
      expect(tempo(2, level)).toBeGreaterThan(tempo(1, level))
      expect(tempo(1000, level)).toBe(tempo(5, level))
    }
    expect(tempo(99, 0)).toBeLessThan(tempo(1, 1))
    expect(tempo(99, 1)).toBeLessThan(tempo(1, 2))
  })
})
