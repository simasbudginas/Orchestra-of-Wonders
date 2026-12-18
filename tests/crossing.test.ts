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
