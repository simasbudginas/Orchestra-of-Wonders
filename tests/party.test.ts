import { describe, it, expect } from 'vitest'
import { guessDeck, mistakeDeck, singers } from '../src/family/partyRounds'
import { lyrics, carols } from '../src/carols'
import waves from '../src/music/waves.json'

const levels = [0, 1, 2, 1] as const
describe('Family Festival rounds', () => {
  it('uses two distinct excerpts per player, unique answer choices and playable clip bounds', () => {
    for (const n of [2, 3, 4]) {
      const deck = guessDeck(levels.slice(0, n), () => 0.42)
      expect(deck).toHaveLength(n * 2)
      expect(new Set(deck.map((r) => r.song.id)).size).toBe(deck.length)
      deck.forEach((r, i) => {
        expect(new Set(r.choices).size).toBe(levels[i % n] + 2)
        expect(r.choices[r.answer]).toBe(r.song)
        expect(r.start + r.seconds).toBeLessThan(waves[r.song.id as keyof typeof waves].duration)
      })
    }
  })
  it('changes precisely one note in one answer and keeps the reference intact', () => {
    for (const rand of [0, 0.5, 0.999]) {
      const deck = mistakeDeck([...levels], () => rand)
      expect(deck).toHaveLength(8)
      deck.forEach(({ reference, players, answer, changed }, i) => {
        const level = levels[i % 4]
        expect(players).toHaveLength(level + 2)
        expect(reference).toHaveLength(level + 3)
        expect(new Set(players.map((p) => p.instrument)).size).toBe(players.length)
        players.forEach(({ notes }, j) =>
          notes.forEach((pitch, k) => {
            expect(Math.abs(pitch - reference[k])).toBe(j === answer && k === changed ? [5, 3, 1][level] : 0)
          }),
        )
      })
    }
  })
  it('assigns equal numbers of lines in relay and duet mode for every group size', () => {
    for (const song of carols)
      for (const lang of [0, 1] as const)
        for (const n of [2, 3, 4])
          for (const duet of [false, true]) {
            const lines = lyrics(song, lang)
            const counts = Array<number>(n).fill(0)
            lines.forEach((_, i) => {
              const turn = singers(i, lines.length, n, duet)
              expect(turn.length).toBeGreaterThanOrEqual(duet ? 2 : 1)
              expect(new Set(turn).size).toBe(turn.length)
              turn.forEach((index) => counts[index]++)
            })
            expect(new Set(counts).size).toBe(1)
            expect(counts[0]).toBeGreaterThan(0)
          }
  })
})
