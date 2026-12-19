import { describe, expect, it } from 'vitest'
import {
  danceClock,
  danceSongs,
  exercises,
  excerpt,
  limit,
  prompts,
  readDance,
  still,
  tappedBeat,
} from '../src/ballet/dance'
import { steps } from '../src/ballet/motion'
import { moves } from '../src/ballet/score'

describe('Illustrated dance studio', () => {
  it('offers the nine original movements with a still pose and short prompts in both languages', () => {
    expect(exercises.slice().sort()).toEqual(steps.slice().sort())
    for (const step of steps) {
      expect(still[step]).toBeGreaterThan(0)
      expect(still[step]).toBeLessThan(1)
      expect(prompts[step]).toHaveLength(2)
      expect(prompts[step].every((text) => text.length > 10)).toBe(true)
      expect(moves[step].every(Boolean)).toBe(true)
    }
  })
  it('offers a two-move starter and retains saved repeats, empty edits and music choice', () => {
    const start = readDance(null)
    expect(start.steps).toEqual(['port', 'plie'])
    expect(readDance({ steps: ['port', 'saute', 'saute'], song: 'joy' })).toEqual({
      steps: ['port', 'saute', 'saute'],
      song: 'joy',
    })
    expect(readDance({ steps: [] })).toEqual({ steps: [], song: start.song })
    expect(readDance({ steps: ['unknown'], song: 'unavailable' })).toEqual(start)
    expect(readDance({ steps: Array(limit + 1).fill('plie') })).toEqual(start)
  })
  it.each(danceSongs)('keeps eight-count phrases and a full family echo within $id', (song) => {
    expect(song.duration).toBeGreaterThanOrEqual((8 * limit * 2 * 60) / song.bpm)
    const performance = excerpt(song, limit * 2)
    const first = excerpt(song, 1)
    expect(first.duration).toBeCloseTo((8 * 60) / song.bpm + 1.23)
    expect(first.parts.length).toBe(song.parts.length)
    for (let i = 0; i < limit * 2; i++) {
      const start = 0.08 + (i * 8 * 60) / song.bpm
      expect(
        performance.parts.some((part) =>
          part.notes.some((n) => n.time >= start - 0.001 && n.time < start + (8 * 60) / song.bpm - 0.001),
        ),
      ).toBe(true)
      expect(danceClock(start, song.bpm, limit * 2)).toMatchObject({ index: i, countIn: 0, beat: i * 8 })
    }
    const last = 0.08 + (8 * 60) / song.bpm
    expect(first.parts.every((part) => part.notes.every((note) => note.time < last - 0.001))).toBe(true)
    expect(danceClock(0.08 - (4 * 60) / song.bpm, song.bpm, limit)).toMatchObject({
      countIn: 4,
      beat: -4,
      progress: 0,
    })
    expect(danceClock(first.duration, song.bpm, 1)).toMatchObject({ index: 0, progress: 1, beat: 7 })
  })
  it('counts early and late taps once per beat and excludes the count-in and the end', () => {
    const stamp = (beats: number) => 0.08 + (beats * 60) / 98
    for (const beat of [-3, -1, 0.5, 2.51, 7.88, 8]) expect(tappedBeat(stamp(beat), 98, 1)).toBe(-1)
    const hits = new Set([0.06, 0.34, 0.68, 1.12, 6.99, 7.01].map((beat) => tappedBeat(stamp(beat), 98, 1)))
    expect([...hits]).toEqual([0, 1, 7])
  })
})
