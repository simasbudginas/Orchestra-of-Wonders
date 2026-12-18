import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { historyFor, recordGame, soloGames, together, turns } from '../src/family/arcade'
import { games, type Player } from '../src/family/games'

const player = (id: string, level: Player['level'] = 0): Player => ({ id, name: id, level, avatar: 0 })

describe('Music game gallery', () => {
  it('groups all multiplayer games once and offers only individual challenges in solo mode', () => {
    expect([...together, ...turns].sort()).toEqual([...games].sort())
    expect(soloGames).toEqual(['rhythm', 'guess', 'melody', 'mistake'])
  })
})

describe('Music game history', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key),
      setItem: (key: string, value: string) => storage.set(key, value),
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps progress separate by profile, mode, game and difficulty', () => {
    recordGame([player('solo')], 'melody', [175])
    recordGame([player('solo')], 'melody', [150])
    recordGame([player('solo', 2)], 'melody', [100])
    const results = recordGame([player('solo'), player('m'), player('')], 'melody', [130, 200, 95])
    expect(results[2]).toBeUndefined()
    expect(historyFor('', false, 'melody').plays).toBe(0)
    expect(historyFor('solo', true, 'melody')).toEqual({ plays: 3, best: { 0: 175, 2: 100 } })
    expect(historyFor('solo', false, 'melody')).toEqual({ plays: 1, best: { 0: 130 } })
    expect(historyFor('m', false, 'melody')).toEqual({ plays: 1, best: { 0: 200 } })
    expect(historyFor('m', true, 'melody').plays).toBe(0)
    expect(historyFor('m', false, 'guess').plays).toBe(0)
  })

  it('counts completed rhythm and karaoke games without ranking them by length', () => {
    const team = [player('a'), player('b')]
    recordGame(team, 'rhythm', [750, 375])
    recordGame(team, 'rhythm', [195, 190])
    recordGame(team, 'karaoke', [200, 200])
    expect(historyFor('a', false, 'rhythm')).toEqual({ plays: 2, best: {} })
    expect(historyFor('b', false, 'karaoke')).toEqual({ plays: 1, best: {} })
  })
})
