import { describe, expect, it } from 'vitest'
import { scale } from '../src/academy/notes'
import { award, blankScores, melodyScore, padKeys, parts, tune } from '../src/family/games'

describe('Family games', () => {
  it('extends the note range and melody length together, avoiding repeated notes', () => {
    for (const level of [0, 1, 2] as const) {
      const length = [3, 5, 7][level]
      for (const draw of [0, 0.5, 0.999]) {
        const melody = tune(level, () => draw)
        expect(melody).toHaveLength(length)
        melody.forEach((note, i) => {
          expect(scale.slice(0, length)).toContain(note)
          expect(note).not.toBe(melody[i - 1])
        })
      }
    }
  })

  it('scores pitches in order and keeps points separate for each player', () => {
    const phrase = [60, 64, 62]
    const first = award(blankScores(4), 2, melodyScore(phrase, [60, 62, 64]))
    const second = award(first, 1, melodyScore(phrase, phrase))
    expect(first).toEqual([0, 0, 33, 0])
    expect(second).toEqual([0, 100, 33, 0])
    expect(award(second, 1, 100)).toEqual([0, 200, 33, 0])
  })

  it('reserves separate keys for all four instrumentalists', () => {
    expect(padKeys).toHaveLength(parts.length)
    expect(new Set(padKeys.join('')).size).toBe(padKeys.join('').length)
  })
})
