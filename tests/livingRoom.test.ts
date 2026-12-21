import { describe, it, expect } from 'vitest'
import {
  addFriend,
  bandFor,
  choices,
  maxBand,
  position,
  readBand,
  walkingOrder,
  type Member,
} from '../src/cottage/band'
import { Meter } from '../src/cottage/listenRoom'
import { restoreHouse } from '../src/cottage/house'
import { classroom, concertExcerpts } from '../src/academy/excerpts'
import { works } from '../src/catalog/works'
import { guessDeck, opening, prize, recentlyHeard, twoNotes } from '../src/family/partyRounds'
const all = { earned: Object.fromEntries(works.map((w) => [w.id, 3])) }

describe('Living room', () => {
  it('keeps the assigned musician and instrument as the lead in earlier houses', () => {
    const saved = restoreHouse({ rooms: [{ avatar: 4, instrument: 'harp', soundtrack: 'work:joy' }] }, 0)
    const band = bandFor(saved.rooms[0], 0)
    expect(band[0]).toMatchObject({ animal: 4, instrument: 4 })
    expect(saved.rooms[0].soundtrack).toBe('work:joy')
    expect(bandFor(saved.rooms[1], 1)[0].animal).toBe(1)
    expect(choices.map((c) => c.id)).toEqual(Array.from({ length: 28 }, (_, i) => i))
  })
  it('invites different friends, retains a named guitar player and rejects malformed members', () => {
    const members: Member[] = []
    for (let i = 0; i < maxBand; i++) members.push(addFriend(members))
    expect(new Set(members.map((m) => m.animal)).size).toBe(8)
    expect(new Set(members.map((m) => m.instrument)).size).toBe(8)
    members[1] = { ...members[1], instrument: 27, name: 'Saulė', color: '#F0aB00' }
    expect(readBand([...members, members[0]])).toEqual(members)
    expect(readBand([null, {}, { animal: 5, instrument: 30 }])).toBeUndefined()
    expect(readBand([{ ...members[0], color: 'red; display:none' }])![0].color).toMatch(/^#[a-f0-9]{6}$/)
  })
  it('keeps moving players on their own row with one musician per mark', () => {
    for (const portrait of [true, false])
      for (let n = 1; n <= 8; n++) {
        for (let tick = 0; tick < 21; tick++) {
          const seats = walkingOrder(n, tick, portrait)
          expect(new Set(seats).size).toBe(n)
          seats.forEach((seat, i) => {
            const spot = position(seat, n, portrait)
            expect(spot.row).toBe(position(i, n, portrait).row)
            expect(spot.x).toBeGreaterThan(0)
            expect(spot.x).toBeLessThan(100)
          })
        }
      }
  })
  it('reacts to isolated claps and follows a steady beat without pulsing indefinitely in silence', () => {
    const meter = new Meter()
    for (let t = 0; t < 5; t += 1) {
      meter.sample(0.1, t * 0.48)
      expect(meter.pulse).toBe(1)
      for (let i = 1; i < 24; i++) meter.sample(0.001, t * 0.48 + i * 0.02)
    }
    expect(meter.interval).toBeCloseTo(0.48)
    expect(meter.pulse).toBe(0)
    for (let t = 0; t < 100; t++) meter.sample(0.03, 3 + t * 0.02)
    expect(meter.interval).toBeCloseTo(0.48)
    expect(meter.level).toBeGreaterThan(0)
  })
})

describe('Shared listening challenges', () => {
  it('retains the original classroom scores and offers playable additional lessons', () => {
    const lessons = concertExcerpts(all)
    expect(classroom.length).toBe(14)
    expect(lessons.length).toBeGreaterThanOrEqual(22)
    expect(concertExcerpts({ earned: {} }).length).toBeGreaterThan(0)
    for (const score of lessons) {
      expect(score.key).toBe('work-' + score.id)
      expect(score.notes.every((n) => n.pitch >= score.low && n.pitch <= score.high)).toBe(true)
      expect(score.staves.flatMap((line) => line.notes)).toEqual(score.notes.map((n) => n.pitch))
      expect(score.total % score.meter).toBe(0)
    }
  })
  it('offers distinct two-note clues, rewards fewer hints and defers recently heard pieces', () => {
    expect([prize(100, 2), prize(100, 4), prize(100, 8)]).toEqual([100, 80, 60])
    const recent: string[] = []
    for (let i = 0; i < 12; i++) {
      const rounds = guessDeck([2], Math.random, twoNotes, Infinity, recent)
      for (const round of rounds) {
        expect(recent).not.toContain(round.song.id)
        recent.push(round.song.id)
        if (round.song.kind !== 'melody') throw Error('Missing melody')
        const hint = opening(round.song.score, 2)
        expect(hint).toHaveLength(2)
        expect(hint[0].at).toBe(0)
        expect(opening(round.song.score, 8)).toHaveLength(8)
        expect(round.choices).toHaveLength(4)
        round.choices.forEach((choice, k) => {
          if (choice.kind !== 'melody' || k === round.answer) return
          expect(opening(choice.score, 2).map((n) => n.pitch)).not.toEqual(hint.map((n) => n.pitch))
        })
      }
    }
    expect(recentlyHeard(['one', 'two'], ['one', 'three'], 2)).toEqual(['one', 'three'])
  })
})
