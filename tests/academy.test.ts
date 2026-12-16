import { describe, expect, it } from 'vitest'
import { grade, lessonNames, nextNote, poolFor, questionCount } from '../src/academy/lessons'
import { letter, noteColor, noteName, pickNote, recordAttempt, scale } from '../src/academy/notes'

describe('Note Academy', () => {
  it('keeps the pitch labels, keys and colours together in each octave', () => {
    expect(scale.map((n) => noteName(n))).toEqual(['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI'])
    expect(noteName(59, false, 1)).toBe('TI')
    expect(noteName(61)).toBe('DO♯')
    expect(noteName(61, true)).toBe('RE♭')
    expect(noteColor(61, true)).toBe(noteColor(62))
    expect(letter(70, true)).toBe('B♭4')
    for (let p = 48; p <= 84; p++)
      for (const flats of [true, false]) {
        expect(noteName(p, flats)).not.toContain('undefined')
        expect(noteColor(p, flats)).toMatch(/^#[a-f0-9]{6}$/)
      }
  })
  it('counts attempts by pitch class, distinguishes music skills, and favours weaker notes', () => {
    const snapshot = recordAttempt({}, 60, true)
    const scores = recordAttempt(recordAttempt(snapshot, 72, true), 67, false)
    expect(snapshot).toEqual({ 0: { correct: 1, total: 1 } })
    expect(scores[0]).toEqual({ correct: 2, total: 2 })
    expect(pickNote([60, 67], scores, undefined, 0.23)).toBe(67)
    expect(pickNote([60, 67], scores, undefined, 0.1)).toBe(60)
  })
  it('includes every possible answer in a short lesson and avoids long repeat runs', () => {
    for (let mode = 1; mode <= 4; mode++) {
      expect(lessonNames(mode, 0)).toHaveLength(6)
      expect(lessonNames(mode, 1)).toHaveLength(6)
      if (mode === 4) continue
      for (let i = 0; i < 6; i++)
        for (const r of [0, 0.45, 0.99999]) {
          const pool = poolFor(mode, i)
          const asked: number[] = []
          while (asked.length < questionCount) {
            const note = nextNote(pool, {}, asked, r)
            expect(pool).toContain(note)
            if (asked.at(-1) === note) expect(asked.at(-2)).not.toBe(note)
            asked.push(note)
          }
          if (pool.length <= questionCount) expect(new Set(asked)).toEqual(new Set(pool))
        }
    }
  })
  it('does not award stars for missed butterflies and saves the best reward for unaided answers', () => {
    expect(grade(0, 0)).toBe(0)
    expect(grade(0, 7)).toBe(1)
    expect(grade(5, 7)).toBe(2)
    expect(grade(7, 7)).toBe(3)
  })
})
