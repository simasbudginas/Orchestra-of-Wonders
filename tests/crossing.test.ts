import { describe, it, expect } from 'vitest'
import { crossing, choices, crossings, courses } from '../src/places/crossing'
import { scale } from '../src/academy/notes'

describe('Moon Lake musical contours', () => {
  it('covers every choice in four puzzles, using a mix of instruments', () => {
    for (const level of courses.keys()) {
      const puzzles = crossing(level)
      expect(puzzles).toHaveLength(crossings)
      expect(new Set(puzzles.map((p) => p.contour))).toEqual(new Set(choices[level]))
      expect(new Set(puzzles.map((p) => p.instrument)).size).toBe(3)
    }
  })
  it('matches each audible contour to exactly one path, including pitch range boundaries', () => {
    for (const value of [0, 0.24, 0.5, 0.75, 0.99999]) {
      for (const level of courses.keys())
        for (const { notes, contour } of crossing(level, () => value)) {
          expect(notes.length).toBe(level === 2 ? 3 : 2)
          for (const n of notes) expect([...scale, 72, 74, 76]).toContain(n)
          const [a, b, c] = notes
          const answer =
            c !== undefined && a < b && c < b
              ? 'peak'
              : c !== undefined && a > b && c > b
                ? 'dip'
                : a === b
                  ? 'same'
                  : a < b
                    ? 'up'
                    : 'down'
          expect(contour).toBe(answer)
          if (level === 0) expect(Math.abs(a - b)).toBeGreaterThanOrEqual(5)
          if (level === 1) expect(Math.abs(a - b)).toBeLessThanOrEqual(4)
        }
    }
  })
})

import { sanitizeMoon, finishCrossing, moonDeck, variations } from '../src/places/crossing'

describe('Moon Lake repeat crossings', () => {
  it('keeps old best scores while rejecting invalid checkpoints', () => {
    const state = sanitizeMoon({ best: [4, 2, -1], index: 99, level: 4, clean: 4, seed: 42 })
    expect(state).toMatchObject({ best: [4, 2, -1], index: 0, level: 0, clean: 0, seed: 42 })
    expect(sanitizeMoon(JSON.parse(JSON.stringify(state)))).toEqual(state)
  })

  it('continues at the selected variation and offers a suggestion only after two steady trips', () => {
    let state = sanitizeMoon({ level: 1, variation: 2 })
    state = finishCrossing(state, 4)
    expect(state.streak[5]).toBe(1)
    state = finishCrossing(state, 3)
    expect(state.streak[5]).toBe(2)
    for (let i = 0; i < 20; i++) state = finishCrossing(state, 2)
    expect(state).toMatchObject({ level: 1, variation: 2, points: 135 })
    expect(state.rounds[5]).toBe(22)
    expect(state.streak[5]).toBe(0)
    expect(state.best[1]).toBe(4)
  })

  it('rebuilds the same puzzle from a checkpoint and rotates instruments on each trip', () => {
    for (const level of courses.keys()) {
      for (const variation of variations.keys()) {
        const first = moonDeck(level, variation, 1, 8)
        expect(first).toEqual(moonDeck(level, variation, 1, 8))
        expect(first[0].instrument).not.toBe(moonDeck(level, variation, 2, 8)[0].instrument)
        expect(new Set(first.map((q) => q.contour))).toEqual(new Set(choices[level]))
        for (const q of first) {
          expect(q.notes.every(Number.isFinite)).toBe(true)
          if (variation && level) expect(Math.abs(q.notes[0] - q.notes[1])).toBeLessThanOrEqual(2)
        }
      }
    }
  })
})

it('only continues an unassisted streak through saves, course changes and crossings', () => {
  const state = sanitizeMoon({ index: 3, clean: 3, chain: 11 })
  expect(finishCrossing({ ...state, chain: 12 }, 4).chain).toBe(12)
  expect(sanitizeMoon({ ...state, level: 2 }).chain).toBe(11)
  expect(sanitizeMoon({ ...state, assisted: true }).chain).toBe(0)
  expect(sanitizeMoon({ chain: -1 }).chain).toBe(0)
})
