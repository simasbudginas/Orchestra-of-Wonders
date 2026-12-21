import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { availableWorks, collectionProgress, melodyFor, milestones, works } from '../src/catalog/works'
import { anthology } from '../src/catalog/anthology'
import { readPhrase } from '../src/catalog/phrase'
import { homeTunes } from '../src/cottage/music'
import { guessDeck, guessSongs } from '../src/family/partyRounds'
import licenses from '../licenses.json'

describe('shared listening collection', () => {
  it('counts each tune once and associates a credit and source with each ID', () => {
    expect(new Set(works.map((work) => work.id)).size).toBe(works.length)
    expect(works).toHaveLength(30 + anthology.length)
    expect(anthology.length).toBeGreaterThanOrEqual(45)
    for (const work of works) {
      expect(licenses.compositions).toHaveProperty(work.id)
      expect(work.composer.trim()).toBeTruthy()
      if (work.credit === 'miniature')
        expect(work.source).toMatch(/^https:\/\/github.com\/MutopiaProject\/.+\.ly$/)
      else if (work.credit === 'anthology') {
        expect(work.source).toMatch(
          /^https:\/\/github\.com\/(MutopiaProject|vaidilute-kankles)\/.+\/blob\/[0-9a-f]{40}\/.+\.(ly|mxl)$/,
        )
        expect(work.reference).toBeTruthy()
        expect(work.id).toMatch(/^[a-z][a-z0-9-]{0,62}$/)
        expect([2, 3, 4]).toContain(work.meter)
        expect(work.bpm).toBeGreaterThanOrEqual(45)
        expect(work.bpm).toBeLessThanOrEqual(180)
        expect(work.notes.length).toBeGreaterThanOrEqual(8)
        expect(work.total).toBeLessThanOrEqual(32)
        expect(work.notes.every((n) => n.pitch >= 48 && n.pitch <= 96)).toBe(true)
      } else expect(existsSync(work.source)).toBe(true)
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
    expect(milestones.slice(0, 5)).toEqual([0, 2, 4, 6, 8])
    const final = milestones.at(-1)!
    let previous: string[] = []
    for (let count = 0; count <= final + 1; count++) {
      const player = JSON.parse(JSON.stringify({ earned }))
      const pack = count <= 8 ? 1 + Math.floor(count / 2) : 5 + Math.min(count, final) - 8
      expect(collectionProgress(player)).toEqual({
        count,
        pack,
        remaining: count >= final ? 0 : count >= 8 ? 1 : 2 - (count % 2),
      })
      const available = availableWorks(player)
      expect(available).toHaveLength(Math.min(works.length, 10 + pack * 5))
      const ids = available.map((work) => work.id)
      expect(ids.slice(0, previous.length)).toEqual(previous)
      previous = ids
      if (count === 0) expect(ids).toEqual(expect.arrayContaining(anthology.slice(0, 5).map((a) => a.id)))
      if (count === 8) expect(works.slice(0, 30).every((work) => ids.includes(work.id))).toBe(true)
      for (const lang of [0, 1] as const) {
        expect(homeTunes(player, [], lang).map((tune) => tune.id)).toEqual(ids.map((id) => 'work:' + id))
      }
      for (const filter of [0, 1, 2, 3]) {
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

describe('compact tune entry', () => {
  it('handles octave marks, accidentals, rests and half-unit durations', () => {
    const notes = readPhrase('example', "z2 C, D/ E3/ | ^FC_B c' z d2")
    expect(notes.map((n) => n.pitch)).toEqual([48, 62, 64, 66, 60, 70, 84, 74])
    expect(notes.map((n) => n.at)).toEqual([1, 1.5, 1.75, 2.5, 3, 3.5, 4, 5])
    expect(notes.map((n) => n.beats)).toEqual([0.5, 0.25, 0.75, 0.5, 0.5, 0.5, 0.5, 1])
  })
  it('reports the work ID when notes cannot be decoded', () => {
    for (const text of [
      'CCCCCCC',
      'CCCCCCCC#',
      'CCCCCCCCX',
      'CCCCCCCCC0',
      'CCCCCCCC^z',
      'CCCCCCCCz,',
      'CCCCCCCCC65',
      'CCCCCCCC//',
    ]) {
      expect(() => readPhrase('badscore', text)).toThrow(/badscore/)
    }
  })
})
