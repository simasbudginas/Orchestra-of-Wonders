import { describe, expect, it } from 'vitest'
import { activityKeys, bankRound, memoryPhrases, newSeries, notePoints } from '../src/academy/rounds'
import { scale } from '../src/academy/notes'

describe('Continuous academy rounds', () => {
  it('banks completed rounds, resets the suggestion after a hard round and keeps the total', () => {
    const first = bankRound(newSeries, 70, 3)
    const second = bankRound(first, 60, 2)
    const third = bankRound(second, 35, 1)
    expect(first).toEqual({ rounds: 1, total: 70, streak: 1 })
    expect(second).toEqual({ rounds: 2, total: 130, streak: 2 })
    expect(third).toEqual({ rounds: 3, total: 165, streak: 0 })
    expect(bankRound(third, 0, 0)).toEqual({ rounds: 4, total: 165, streak: 0 })
    expect(newSeries.total).toBe(0)
    expect(new Set(activityKeys.slice(1)).size).toBe(4)
  })

  it('gives credit for every corrected note and more for unaided answers at higher levels', () => {
    for (let i = 0; i < 6; i++) {
      expect(notePoints(i, false)).toBe(5)
      expect(notePoints(i, true)).toBe(10 + 2 * i)
    }
  })

  it('retains the original introductory melodies and changes the replay phrases', () => {
    const first = memoryPhrases(0, false)
    expect(first.map((tune) => tune.notes)).toEqual([
      [60, 64],
      [64, 62],
      [60, 67],
    ])
    expect(memoryPhrases(4, false)[0].title?.[1]).toBe('Ode to Joy')
    expect(memoryPhrases(0, true, () => 0)).not.toEqual(memoryPhrases(0, true, () => 0.99))
    expect(memoryPhrases(0, true, () => 0)).not.toEqual(first)
  })

  it('generates playable phrases at every lesson length and keeps two four-beat bars in rhythm exercises', () => {
    const keys = [...scale, 72]
    for (let level = 0; level < 6; level++) {
      for (const roll of [0, 0.3, 0.59, 0.77, 0.99999]) {
        const phrases = memoryPhrases(level, true, () => roll)
        expect(new Set(phrases.map(({ notes }) => notes[0])).size).toBe(3)
        for (const { notes, beats } of phrases) {
          expect(notes).toHaveLength([2, 3, 4, 5, 8, beats?.length][level]!)
          notes.forEach((note, i) => {
            expect(keys).toContain(note)
            if (i) expect([1, 2]).toContain(Math.abs(keys.indexOf(note) - keys.indexOf(notes[i - 1])))
          })
          if (level === 4) {
            expect(notes.slice(4, 7)).toEqual(notes.slice(0, 3))
            expect(notes[7]).not.toBe(notes[3])
          }
          if (level === 5) expect(beats?.reduce((a, b) => a + b)).toBe(8)
        }
      }
    }
  })
})
