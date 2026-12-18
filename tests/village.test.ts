import { secretPiece } from '../src/composer/library'
import { arrange, beatsOf } from '../src/composer/theory'
import { melody } from '../src/village/secret'

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  award,
  calendar,
  completed,
  journeys,
  loadRoster,
  newPlayer,
  personal,
  quests,
  starCount,
} from '../src/village/players'

const today = '2026-12-24'
const tomorrow = '2026-12-25'
const solo = newPlayer('solo', 'Fa', 1)

afterEach(() => vi.unstubAllGlobals())

describe('village progress', () => {
  it('uses the player’s local calendar across month boundaries', () => {
    expect(calendar(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
    expect(calendar(new Date(2027, 0, 1, 0, 1))).toBe('2027-1-1')
    const days = Array.from({ length: 12 }, (_, i) => quests(calendar(new Date(2026, 11, 24 + i))))
    expect(new Set(days.flat())).toEqual(new Set(journeys))
    expect(new Set(days.map((day) => day.join('-')))).toHaveLength(12)
    expect(days.every((day) => new Set(day).size === 3)).toBe(true)
  })
  it('counts only improvements and each hidden note once', () => {
    const first = award(solo, 'academy', '1-2', 2, today)
    expect(award(first, 'academy', '1-2', 1, today)).toBe(first)
    const improved = award(first, 'academy', '1-2', 3, today)
    const found = award(improved, 'note', '5', 1, today)
    expect(starCount(award(found, 'note', '5', 1, today))).toBe(4)
    expect(starCount(solo)).toBe(0)
  })
  it('awards one daily bonus even for replaying familiar activities', () => {
    let player = solo
    for (const id of journeys) player = award(player, id, 'test', 3, '2026-12-22')
    const original = starCount(player)
    for (const day of [today, tomorrow]) {
      const before = starCount(player)
      expect(completed(player, day)).toEqual([])
      expect(award(player, quests(day)[0], 'test', 0, day)).toBe(player)
      for (const id of [...quests(day), ...quests(day)]) player = award(player, id, 'test', 3, day)
      expect(completed(player, day)).toEqual(quests(day))
      expect(starCount(player)).toBe(before + 3)
    }
    expect(starCount(player)).toBe(original + 6)
  })
  it('keeps the original music records and academy stars in the first profile', () => {
    const storage: Record<string, string> = {
      'wonders.v1.progress': JSON.stringify({
        concerts: ['spring'],
        scores: { song: { accuracy: 86, medal: 2 }, miss: { accuracy: 0, medal: 0 } },
        quiz: 5,
      }),
      'wonders.v1.academy': JSON.stringify({ stars: { '1-1': 2 } }),
    }
    vi.stubGlobal('localStorage', { getItem: (key: string) => storage[key] })
    const {
      players: [original],
    } = loadRoster()
    expect(starCount(original)).toBe(9)
    expect(personal('academy', original.id)).toBe('academy')
    const newcomer = newPlayer('new', 'Do', 0)
    expect(personal('progress', newcomer.id)).toBe('progress.new')
    expect(personal('academy', newcomer.id)).toBe('academy.new')
    storage['wonders.v1.musicians'] = JSON.stringify({ players: [original, newcomer], active: 'new' })
    const restored = loadRoster()
    expect(restored.active).toBe('new')
    expect(restored.players.map(starCount)).toEqual([9, 0])
  })
})

it('opens a fresh, editable four-bar arrangement of the tune from the map', () => {
  const song = secretPiece('Slapta melodija')
  expect(beatsOf(song)).toBe(16)
  expect(
    arrange(song)
      .filter((note) => note.track === 0)
      .map((note) => note.pitch),
  ).toEqual(melody.map((note) => note.pitch))
  song.tracks[0].notes[0].pitch = 66
  expect(secretPiece('Secret melody').tracks[0].notes[0].pitch).toBe(60)
})
