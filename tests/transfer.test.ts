import { it, expect, vi, afterEach } from 'vitest'
import { pack, unpack, installCopy } from '../src/village/transfer'
import { newPlayer, award } from '../src/village/players'
import { defaultSettings } from '../src/save'
import { fresh } from '../src/composer/library'

function store(capacity = 100) {
  const values = new Map<string, string>()
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (values.size >= capacity) throw Error('Storage full')
      values.set(key, value)
    },
    removeItem: (key: string) => values.delete(key),
  }
  vi.stubGlobal('localStorage', storage)
  return values
}
afterEach(() => vi.unstubAllGlobals())
const player = award(newPlayer('solo', 'Nora', 1), 'trail', 'meadow')
const roster = { active: 'solo', players: [player] }
it('copies saved rooms, rewards, drafts and academy mastery without replacing a profile', () => {
  const keys = store()
  keys.set('wonders.v1.academy', JSON.stringify({ stars: { '0-1': 2 } }))
  const backup = pack(player, defaultSettings)
  backup.composer.drafts.push(fresh())
  backup.room.active = 2
  const next = installCopy(unpack(JSON.stringify(backup)), roster, 'Nora 2')
  expect(next.id).not.toBe(player.id)
  const copy = pack(next, defaultSettings)
  expect(copy.room.active).toBe(2)
  expect(copy.composer.drafts).toEqual(backup.composer.drafts)
  expect(copy.academy.stars).toEqual({ '0-1': 2 })
  expect(copy.player.earned).toEqual(player.earned)
  expect(JSON.parse(keys.get('wonders.v1.musicians')!).players[0]).toEqual(player)
})
it('rolls back partial transfer on quota error', () => {
  const keys = store(4)
  keys.set('wonders.v1.musicians', JSON.stringify(roster))
  const backup = pack(player, defaultSettings)
  expect(() => installCopy(backup, roster, 'Copy')).toThrow()
  expect([...keys.keys()]).toEqual(['wonders.v1.musicians'])
})
it('rejects unknown versions, excessive scores and invalid compositions before import', () => {
  store()
  const data = pack(player, defaultSettings)
  for (const payload of [
    { version: 0 },
    { progress: { quiz: -3 } },
    { player: { ...player, earned: { beat: 100 } } },
    { composer: { ...data.composer, saved: [{ ...fresh(), key: 88 }] } },
  ]) {
    expect(() => unpack(JSON.stringify({ ...data, ...payload }))).toThrow()
  }
})

it('accepts version 9 backups and never invents dates for earlier scores', () => {
  store()
  const { records, ...older } = pack(player, defaultSettings)
  older.progress.quiz = 8
  const loaded = unpack(JSON.stringify(older))
  expect(loaded.records).toEqual({})
  expect(loaded.progress.quiz).toBe(8)
})

it('preserves dates, active trail progress, and a lake streak in a separate profile', () => {
  const keys = store()
  const stamp = '2026-03-26T10:20:30.000Z'
  const high = { score: 515, level: 2, at: stamp }
  keys.set('wonders.v1.records.solo', JSON.stringify({ trail: high }))
  keys.set(
    'wonders.v1.trail.solo',
    JSON.stringify({ level: 2, lives: 1, count: 5, seed: 24, score: 515, combo: 2, caught: 17 }),
  )
  keys.set('wonders.v1.moon.solo', JSON.stringify({ chain: 12 }))
  const data = unpack(JSON.stringify(pack(player, defaultSettings)))
  const clone = installCopy(data, roster, 'Nora 2')
  const restored = pack(clone, defaultSettings)
  expect(restored.records.trail).toEqual(high)
  expect(restored.trail).toMatchObject({
    level: 2,
    lives: 1,
    count: 5,
    seed: 24,
    score: 515,
    combo: 2,
    caught: 17,
  })
  expect(restored.moon.chain).toBe(12)
  for (const entry of [
    { ...high, at: 'not a date' },
    { ...high, score: -1 },
    { ...high, level: 2.5 },
  ]) {
    expect(() => unpack(JSON.stringify({ ...data, records: { trail: entry } }))).toThrow()
  }
})

it('carries outfits, instruments, recent clues, weather and new classroom awards across devices', () => {
  store()
  const original = pack(player, defaultSettings)
  original.room.rooms[2].band = [{ animal: 8, dress: true, name: 'Rasa', color: '#914ab1', instrument: 27 }]
  original.room.rooms[2].furnished = true
  original.owl = { level: 1, seen: ['count:heron', 'melody:bells'] }
  original.valley = { rain: true, time: 2, season: 3 }
  original.academy.stars['5-work-heron'] = 3
  original.arcade['solo.guess'] = { plays: 1, best: { 0: 100 }, recent: ['heron'] }
  const clone = installCopy(unpack(JSON.stringify(original)), roster, 'Room copy')
  const copy = pack(clone, defaultSettings)
  expect(copy.room.rooms[2]).toEqual(original.room.rooms[2])
  expect(copy.academy.stars).toEqual(original.academy.stars)
  expect(copy.valley).toEqual(original.valley)
  expect(copy.owl).toEqual(original.owl)
  expect(copy.arcade).toEqual(original.arcade)
  const { valley, owl, ...earlier } = original
  expect(unpack(JSON.stringify(earlier)).owl).toEqual({ level: 0, seen: [] })
})
