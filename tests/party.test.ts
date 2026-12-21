import { statSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { guessDeck, guessSongs, mistakeDeck, singers } from '../src/family/partyRounds'
import { works } from '../src/catalog/works'
import { lyrics, carols, countIn } from '../src/carols'
import waves from '../src/music/waves.json'

const levels = [0, 1, 2, 1] as const
describe('Family Festival rounds', () => {
  it('uses the whole listening catalog in both languages and keeps every picture and recording playable', () => {
    expect(guessSongs.map(({ id }) => id)).toEqual(works.map(({ id }) => id))
    for (const lang of [0, 1] as const) {
      expect(new Set(guessSongs.map((song) => song.title[lang])).size).toBe(guessSongs.length)
    }
    for (const song of guessSongs) {
      expect(statSync('public/worlds/' + song.art + '.webp').size).toBeGreaterThan(5000)
      if (song.kind === 'melody') {
        expect((song.score.total * 60) / song.score.bpm).toBeGreaterThan(7)
        continue
      }
      expect(statSync('public' + song.file).size).toBeGreaterThan(100000)
      const carol = carols.find((c) => c.id === song.id)
      const length =
        song.id in waves ? waves[song.id as keyof typeof waves].duration : carol!.duration + countIn(carol!)
      expect(song.start).toBeGreaterThanOrEqual(0)
      expect(song.start + 7).toBeLessThan(length)
    }
  })
  it('uses two distinct excerpts per player or four in solo, with unique choices at each difficulty', () => {
    for (const collection of [0, 1, 2])
      for (const n of [1, 2, 3, 4]) {
        const deck = guessDeck(levels.slice(0, n), () => 0.42, collection)
        const rounds = n === 1 ? 4 : 2
        expect(deck).toHaveLength(n * rounds)
        expect(new Set(deck.map((r) => r.song.id)).size).toBe(deck.length)
        deck.forEach((r, i) => {
          expect(new Set(r.choices).size).toBe(levels[i % n] + 2)
          expect(r.choices[r.answer]).toBe(r.song)
          expect(r.seconds).toBe([7, 5, 3][levels[i % n]])
          expect(r.choices.every((c) => c.kind === r.song.kind)).toBe(true)
          expect([25, 4, 26, 5]).toContain(r.instrument)
        })
        for (let player = 0; player < n; player++) {
          const recordings = deck.filter((r, i) => i % n === player && r.song.kind === 'recording')
          expect(recordings.length).toBe([rounds / 2, rounds, 0][collection])
        }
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
