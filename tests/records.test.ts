import { it, expect, vi, afterEach } from 'vitest'
import { readBest, recordBest, recordsFor, formatDate } from '../src/village/records'
import { homeTunes } from '../src/cottage/music'
import { trailWorlds } from '../src/trail/melody'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('dates strict improvements only and keeps profiles and activities separate', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k),
    setItem: (k: string, v: string) => data.set(k, v),
  })
  vi.useFakeTimers()
  const stamp = '2026-07-14T12:15:16.000Z'
  vi.setSystemTime(new Date(stamp))
  expect(recordBest('solo', 'trail', 470, 2)).toBe(true)
  vi.advanceTimersByTime(60000)
  expect(recordBest('solo', 'trail', 470, 3)).toBe(false)
  expect(recordBest('solo', 'trail', 410, 2)).toBe(false)
  expect(readBest('solo', 'trail')).toEqual({ score: 470, level: 2, at: stamp })
  expect(readBest('other', 'trail')).toBeUndefined()
  expect(recordBest('other', 'lake', 3)).toBe(true)
  expect(recordBest('solo', 'group.guess', 32, 1)).toBe(true)
  expect(recordBest('solo', 'trail', 480, 3)).toBe(true)
  expect(readBest('solo', 'trail')?.at).not.toBe(stamp)
  expect(Object.keys(recordsFor('solo'))).toEqual(['trail', 'group.guess'])
  for (const lang of [0, 1] as const) expect(formatDate(stamp, lang)).toContain('26')
})

it('never stores guest scores, invalid values or awards a record on storage failure', () => {
  const setItem = vi.fn(() => {
    throw Error('full')
  })
  vi.stubGlobal('localStorage', { getItem: () => null, setItem })
  expect(recordBest('', 'group.guess', 20)).toBe(false)
  expect(recordBest('p', 'trail', 0)).toBe(false)
  expect(recordBest('p', 'trail', NaN)).toBe(false)
  expect(recordBest('p', '__proto__', 8)).toBe(false)
  expect(setItem).not.toHaveBeenCalled()
  expect(recordBest('p', 'trail', 10)).toBe(false)
  expect(readBest('p', 'trail')).toBeUndefined()
})

it('adds exactly the unlocked trail melodies to the home collection in both languages', () => {
  const keys = trailWorlds.map((w) => 'trail:' + w.id)
  for (const lang of [0, 1] as const) {
    for (let count = 0; count <= keys.length; count++) {
      const earned = Object.fromEntries(keys.slice(0, count).map((key) => [key, 3]))
      const discoveries = homeTunes({ earned }, [], lang).filter((t) => t.kind === 'discovery')
      expect(discoveries.map((t) => t.id)).toEqual(keys.slice(0, count))
      for (const [i, tune] of discoveries.entries()) {
        expect(tune.title).toBe(trailWorlds[i].name[lang])
        expect(tune.notes.map((n) => n.pitch)).toEqual(trailWorlds[i].notes.map((n) => n.pitch))
      }
    }
  }
})
