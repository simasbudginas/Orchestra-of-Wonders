import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { availableWorks, collectionProgress, melodyFor, works } from '../src/catalog/works'
import { homeTunes } from '../src/cottage/music'
import { guessDeck, guessSongs } from '../src/family/partyRounds'
import licenses from '../licenses.json'

describe('shared listening collection', () => {
  it('counts each tune once and associates a credit and source with each ID', () => {
    expect(new Set(works.map((work) => work.id)).size).toBe(30)
    expect(works).toHaveLength(30)
    for (const work of works) {
      expect(licenses.compositions).toHaveProperty(work.id)
      expect(work.composer.trim()).toBeTruthy()
      if (work.credit === 'miniature')
        expect(work.source).toMatch(/^https:\/\/github.com\/MutopiaProject\/.+\.ly$/)
      else expect(existsSync(work.source)).toBe(true)
      for (const pair of [work.intro, work.cue, work.context]) {
        expect(pair).toHaveLength(2)
        expect(pair.every((line) => line.trim())).toBe(true)
        expect(pair[0]).not.toBe(pair[1])
      }
      expect(guessSongs.find((song) => song.id === work.id)?.title).toEqual([work.title, work.title])
    }
  })

  it('keeps pitch, rests and durations when converting beats to seconds', () => {
    for (const work of works) {
      const phrase = melodyFor(work)
      expect(phrase.length).toBeGreaterThan(0)
      let last = -1
      for (const [i, note] of phrase.entries()) {
        expect(note.at).toBeGreaterThan(last)
        expect(note.at).toBeGreaterThanOrEqual(0)
        expect(note.length).toBeGreaterThan(0)
        expect(note.pitch).toBe(work.notes[i].pitch)
        expect(note.pitch).toBeGreaterThan(0)
        expect(note.pitch).toBeLessThan(128)
        expect((note.at * work.bpm) / 60).toBeCloseTo(work.notes[i].at)
        expect((note.length * work.bpm) / 60).toBeCloseTo(work.notes[i].beats)
        last = note.at
      }
      expect(((last + phrase.at(-1)!.length) * work.bpm) / 60).toBeCloseTo(work.total)
    }
  })

  it('unlocks five at a time for distinct achievements and respects the same limits at home and in quizzes', () => {
    const earned: Record<string, number> = { 'quiz:unfinished': 0 }
    for (let count = 0; count <= 9; count++) {
      const player = JSON.parse(JSON.stringify({ earned }))
      const pack = Math.min(5, 1 + Math.floor(count / 2))
      expect(collectionProgress(player)).toEqual({ count, pack, remaining: pack === 5 ? 0 : 2 - (count % 2) })
      const available = availableWorks(player)
      expect(available).toHaveLength(5 + pack * 5)
      const ids = available.map((work) => work.id)
      for (const lang of [0, 1] as const) {
        expect(homeTunes(player, [], lang).map((tune) => tune.id)).toEqual(ids.map((id) => 'work:' + id))
      }
      for (const filter of [0, 1, 2]) {
        const rounds = guessDeck([2, 2, 2, 2], () => 0.42, filter, pack)
        for (const [i, round] of rounds.entries()) {
          expect(round.choices).toHaveLength(4)
          expect(round.choices.every((choice) => ids.includes(choice.id))).toBe(true)
          expect(round.song.id).not.toBe(rounds[i - 1]?.song.id)
        }
      }
      earned['library:listen-' + ids[count]] = 3
    }
  })
})
