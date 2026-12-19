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
