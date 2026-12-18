import { describe, expect, it } from 'vitest'
import { scale } from '../src/academy/notes'
import {
  award,
  beats,
  blankScores,
  chordAt,
  ensembleScore,
  melodyScore,
  padKeys,
  parts,
  rhythmScore,
  tune,
} from '../src/family/games'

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

  it('penalizes both extra and missing drum hits without rewarding shared rests', () => {
    const bar = (...hits: number[]) => Array.from({ length: 8 }, (_, i) => hits.includes(i + 1))
    const target = bar(1, 3, 7)
    expect(rhythmScore(target, bar())).toBe(0)
    expect(rhythmScore(target, bar(1, 3))).toBe(67)
    expect(rhythmScore(target, bar(1, 3, 7, 8))).toBe(75)
    expect(rhythmScore(target, bar(1, 2, 7))).toBe(50)
    expect(rhythmScore(target, target)).toBe(100)
  })

  it('gives each instrumentalist unique keys, reachable notes and the same maximum score', () => {
    expect(new Set(padKeys.join('')).size).toBe(padKeys.join('').length)
    for (const i of parts.keys()) {
      let hits = 0
      for (let beat = 0; beat < beats; beat++) {
        const { pitch, pads } = chordAt(i, beat)
        expect(pads.length).toBeLessThanOrEqual(padKeys[i].length)
        if (pitch !== null) {
          expect(pads).toContain(pitch)
          hits++
        }
      }
      expect(hits).toBeGreaterThan(0)
      expect(ensembleScore(i, 0)).toBe(0)
      expect(ensembleScore(i, hits - 1)).toBeLessThan(200)
      expect(ensembleScore(i, hits)).toBe(200)
    }
  })
})
