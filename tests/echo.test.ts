import { describe, it, expect } from 'vitest'
import { challenge, drums, kits, response, recordIndex, type Hit } from '../src/family/relay'
import { samplePitches } from '../src/music/bank'
import { statSync } from 'node:fs'

describe('Rhythm echo', () => {
  it('can echo, exchange voices or read the whole bar backwards, preserving rests', () => {
    const phrase: Hit[] = [36, 0, 38, 38]
    expect(response(phrase, 'echo')).toEqual(phrase)
    expect(response(phrase, 'swap')).toEqual([38, 0, 36, 36])
    expect(response(phrase, 'reverse')).toEqual([38, 38, 0, 36])
    expect(phrase).toEqual([36, 0, 38, 38])
  })
  it('keeps the first beat, a rest and both voices, and never repeats the previous challenge', () => {
    for (const size of [4, 8] as const)
      for (const level of [0, 1, 2] as const)
        for (const draw of [0, 0.5, 0.999]) {
          let last: Hit[] = []
          for (let round = 1; round <= 10; round++) {
            const bar = challenge(size, level, round, last, () => draw)
            expect(bar).toHaveLength(size)
            expect([...new Set(bar)].sort()).toEqual([0, 36, 38])
            expect(bar).not.toEqual(last)
            expect(bar[0]).not.toBe(0)
            expect(bar).not.toEqual(response(bar, 'reverse'))
            last = bar
          }
        }
  })
  it('leaves room to learn by increasing density over time', () => {
    expect(challenge(4, 0, 1).filter(Boolean)).toHaveLength(2)
    expect(challenge(4, 0, 3).filter(Boolean)).toHaveLength(3)
    const simple = challenge(8, 0, 1)
    expect(simple.filter((_, i) => i % 2)).toEqual([0, 0, 0, 0])
    expect(challenge(8, 2, 1).filter(Boolean)).toHaveLength(6)
    expect(challenge(8, 2, 100).filter(Boolean)).toHaveLength(7)
    expect(recordIndex(2100, 700, 4)).toBe(3)
    expect(recordIndex(2450, 700, 4)).toBe(-1)
  })
  it('uses eight distinct sampled sounds in four pairs', () => {
    const lanes = kits.flatMap((k) => drums.map((d) => k[d]))
    for (const { id, pitch } of lanes) {
      expect(samplePitches[id].main.some((p) => Math.abs(p - pitch) < 2)).toBe(true)
      expect(statSync('public/music/' + id + '.mp3').size).toBeGreaterThan(10000)
    }
    expect(new Set(lanes.map((l) => l.id + '-' + l.pitch)).size).toBe(8)
  })
})
