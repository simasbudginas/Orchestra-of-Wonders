import { it, expect } from 'vitest'
import { clapCall, clapDetector, compareClaps } from '../src/family/claps'
import { motionBeat, phrase } from '../src/places/baton'
import { songs } from '../src/music/scores'
it('scores intervals independently of a constant microphone latency', () => {
  const { beats, beatMs } = clapCall(0, 1)
  expect(
    compareClaps(
      beats,
      beatMs,
      beats.map((beat) => beat * beatMs + 310),
    ).exact,
  ).toBe(true)
  expect(compareClaps(beats, beatMs, [350])).toMatchObject({ hits: 1, exact: false })
  expect(clapCall(0, 7).beats.length).toBeGreaterThan(beats.length)
})
it('counts one onset during ringing and waits for silence before rearming', () => {
  const detect = clapDetector()
  expect(detect(0.015, 0, true)).toBe(false)
  expect(detect(0.12, 680, false)).toBe(true)
  expect(detect(0.15, 704, false)).toBe(false)
  detect(0.001, 800, false)
  expect(detect(0.08, 1220, false)).toBe(true)
})
it('rejects absent sensor data and sustained motion', () => {
  const sample = motionBeat()
  expect(sample(null, 30)).toBe(false)
  expect(sample({ x: 2, y: 0, z: 0 }, 60)).toBe(true)
  expect(sample({ x: 2, y: 0, z: 0 }, 580)).toBe(false)
  sample({ x: 0, y: 0, z: 0 }, 900)
  expect(sample({ x: 2, y: 0, z: 0 }, 1200)).toBe(true)
})
it('conducts the same music at different tempi without changing pitches', () => {
  for (const song of songs) {
    const play = (duration: number) => Array.from({ length: 8 }, (_, i) => phrase(song, i, duration)).flat()
    const quick = play(0.4),
      slow = play(0.8)
    expect(slow.length).toBeGreaterThan(0)
    quick.forEach((v, i) => {
      expect(slow[i].pitch).toEqual(v.pitch)
      expect(slow[i].length).toBeCloseTo(v.length * 2)
    })
  }
})
