import { describe, expect, it } from 'vitest'
import { addFriend, bandFor, readBand, type Member } from '../src/cottage/band'
import { restoreHouse } from '../src/cottage/house'
import { assignPart, availableParts, drum, rhythmLeader, rolesFor, validParts } from '../src/cottage/parts'
import { gestures, rest } from '../src/cottage/performanceMotion'
import { ensembleScore } from '../src/cottage/ensembleScore'
import { partExcerpt } from '../src/cottage/ensembleAudio'
import { homeTunes, pieceTune, type Tune } from '../src/cottage/music'
import { fresh } from '../src/composer/library'
import { works } from '../src/catalog/works'
import type { Note } from '../src/music/scores'

const band = (...ids: number[]) => ids.map((id, i) => addFriend([], i, id))
const notes = (pitches: number[], length = 0.25): Note[] =>
  pitches.map((pitch, i) => ({ pitch, time: i * 0.5, duration: length }))
const tune: Tune = {
  id: 'test',
  title: 'Bell',
  kind: 'discovery',
  source: '',
  bpm: 120,
  notes: notes([60, 64, 67, 65, 62]).map(({ pitch, time, duration }) => ({
    pitch,
    at: time,
    length: duration,
  })),
}

describe('Choosing the musicians who play the main parts', () => {
  it('swaps lines on the score, keeps seats in place and preserves the choice on reload', () => {
    const initial = band(0, 25, 3, 18)
    const keys = assignPart(initial, 1, 'theme')
    const reply = assignPart(keys, 0, 'answer')
    const bass = assignPart(reply, 2, 'bass')
    expect(rolesFor(bass)).toEqual(['answer', 'theme', 'bass', 'beat'])
    const swapped = assignPart(bass, 2, 'theme')
    expect(rolesFor(swapped)).toEqual(['answer', 'bass', 'theme', 'beat'])
    expect(rolesFor(initial)).toEqual(['theme', 'ripple', 'bass', 'beat'])
    const room = restoreHouse({ rooms: [{ band: swapped, furnished: true }] }, 0).rooms[0]
    expect(bandFor(room, 1)).toEqual(swapped)
    expect(room.furnished).toBe(true)
    const score = ensembleScore(tune, swapped)
    expect(score.parts.map((p) => p.id)).toEqual([0, 25, 3, 18])
    expect(score.parts[2].notes.map((n) => n.pitch % 12)).toEqual([0, 4, 7, 5, 2])
    expect(score.parts.map((p) => p.role)).toEqual(rolesFor(swapped))
  })
  it('keeps a melody through repeated recasting, instrument changes and departures', () => {
    const groups = [
      band(25, 0),
      band(1, 2, 3),
      band(0, 0, 0, 0, 0, 0, 0, 0),
      band(25, 25, 27, 17, 18, 24, 5),
      band(24, 18),
    ]
    for (let members of groups) {
      const hasPitch = members.some((m) => !drum(m.instrument))
      for (const part of availableParts(members)) {
        for (let i = 0; i < members.length; i++) {
          if (drum(members[i].instrument) !== (part === 'beat')) continue
          members = assignPart(members, i, part)
          const roles = rolesFor(members)
          expect(roles.filter((p) => p === 'theme')).toHaveLength(hasPitch ? 1 : 0)
          expect(roles.filter((p) => p === 'answer').length).toBeLessThanOrEqual(1)
          expect(part === 'beat' ? rhythmLeader(members) : roles.indexOf(part)).toBe(i)
          expect(readBand(members)).toEqual(members)
        }
      }
    }
    const duo = assignPart(band(25, 3), 1, 'bass')
    expect(rolesFor(validParts(duo.slice(1)))).toEqual(['theme'])
    expect(rolesFor(validParts([{ ...duo[0], instrument: 18 }, duo[1]]))).toEqual(['beat', 'theme'])
    expect(availableParts(band(18, 19))).toEqual(['beat'])
    expect(availableParts(band(22))).toEqual(['theme'])
    expect(assignPart(duo, 0, 'beat')).toBe(duo)
  })
  it('drops invalid, duplicate and incompatible parts without losing a player', () => {
    const original = band(0, 3, 1, 18, 19)
    const loaded = readBand(
      original.map((m, i) => ({ ...m, part: ['theme', 'theme', 'other', 'bass', 'beat'][i] })),
    )!
    expect(loaded.map((m) => m.part)).toEqual(['theme', undefined, undefined, undefined, 'beat'])
    expect(loaded.map((m) => m.instrument)).toEqual(original.map((m) => m.instrument))
  })
  it('keeps every attack for a chosen rhythm player, even beside the same instrument', () => {
    const pair = assignPart(band(18, 18), 1, 'beat')
    const score = ensembleScore(tune, pair)
    expect(score.parts[1].notes.map((n) => n.time)).toEqual(tune.notes.map((n) => n.at))
    expect(score.parts[1].notes.every((n) => n.pitch === 60)).toBe(true)
    expect(score.parts[0].notes).not.toEqual(score.parts[1].notes)
    expect(ensembleScore(tune, [...pair, addFriend([], 0, 25)]).parts[1].notes).toEqual(score.parts[1].notes)
  })
  it('gives the chosen second voice the second original track', () => {
    const piece = fresh()
    for (const [i, pitch] of [60, 65, 67].entries()) piece.tracks[i].notes = [{ pitch, beats: 1, gain: 0.7 }]
    const members = assignPart(band(0, 5, 27), 2, 'answer')
    const score = ensembleScore(pieceTune(piece, 0), members)
    expect(score.parts.map((p) => p.notes[0].pitch % 12)).toEqual([0, 7, 5])
  })
  it('previews each selected part from its first attack without modifying the song', () => {
    const members: Member[] = band(3, 25, 5, 23)
    members.forEach((m, i) => {
      m.part = (['theme', 'answer', 'bass', 'beat'] as const)[i]
    })
    const tunes = homeTunes({ earned: Object.fromEntries(works.map((w) => [w.id, 1])) }, [], 0)
    for (const work of tunes) {
      const score = ensembleScore(work, members)
      for (let i = 0; i < members.length; i++) {
        const excerpt = partExcerpt(work, members, i)
        const part = excerpt.parts[0]
        expect(part.notes[0]).toEqual({
          ...score.parts[i].notes[0],
          time: 0,
          duration: Math.min(2.4, score.parts[i].notes[0].duration),
        })
        expect(part.role).toBe(members[i].part)
        expect(excerpt.duration).toBeLessThanOrEqual(2.400001)
      }
    }
  })
})

describe('Score-driven performance gestures', () => {
  it('follows duration, attack, register and direction, then rests', () => {
    const pose = gestures({ id: 0, notes: notes([60, 72]) }, 1, true)
    expect(pose(-0.02)).toEqual(rest)
    expect(pose(0)).toMatchObject({ hold: 1, pitch: -1, strike: 1, bow: -1 })
    expect(pose(0.125).bow).toBeCloseTo(0)
    expect(pose(0.21).strike).toBe(0)
    expect(pose(0.21).hold).toBe(1)
    expect(pose(0.41)).toEqual(rest)
    expect(pose(0.5)).toMatchObject({ pitch: 1, bow: 1, hand: 1 })
    expect(pose(1)).toEqual(pose(0))
  })
  it('alternates bow strokes through short gaps and across an odd loop boundary', () => {
    const pose = gestures({ id: 2, notes: notes([62, 64, 65], 0.47) }, 1.5, true)
    expect(pose(0.498).bow).toBeCloseTo(pose(0.5).bow)
    expect(pose(1.499).bow).toBeCloseTo(pose(1.5).bow)
    expect(pose(0).hand).toEqual(-pose(1.5).hand)
  })
  it('strikes a chord just once, respects the longest key and does not repeat a preview', () => {
    const chord = [
      { pitch: 60, time: 0, duration: 1 },
      { pitch: 72, time: 0, duration: 0.15 },
      { pitch: 64, time: 1, duration: 0.3 },
    ]
    const source = JSON.stringify(chord)
    const pose = gestures({ id: 25, notes: chord }, 2, false)
    expect(pose(0.8).hold).toBe(1)
    expect(pose(0).hand).toBe(-pose(1).hand)
    expect(pose(2)).toEqual(rest)
    expect(JSON.stringify(chord)).toBe(source)
    expect(gestures({ id: 1, notes: [] }, 1, true)(3)).toEqual(rest)
  })
  it('uses the kick, snare and hi-hat samples for separate gestures', () => {
    const pose = gestures({ id: 24, notes: notes([36, 38, 42]) }, 2, true)
    expect([0, 0.5, 1].map((t) => pose(t).pitch)).toEqual([-1, 0, 1])
  })
})
