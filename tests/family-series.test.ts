import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Player, tune } from '../src/family/games'
import { cumulative, firstStage, nextStage, saveSeries } from '../src/family/series'
import { historyFor, recordGame } from '../src/family/arcade'
import { guessDeck, guessSongs, mistakeDeck } from '../src/family/partyRounds'
import { readBest } from '../src/village/records'

const player = (id: string, level: Player['level'] = 0): Player => ({ id, name: id, level, avatar: 0 })
const players = [player('solo'), player('b', 2), player('')]

describe('Consecutive stages in solo and family games', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key),
      setItem: (key: string, value: string) => storage.set(key, value),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('banks each seat once, preserves a handoff, and starts a fresh game at zero', () => {
    const initial = firstStage(3)
    const carry = { phone: [69] }
    const next = nextStage(initial, [80, 145, 100], carry, 0)
    expect(initial.bank).toEqual([0, 0, 0])
    expect(next).toMatchObject({ stage: 2, bank: [80, 145, 100], carry })
    expect(cumulative(next, [50, 180, 95])).toEqual([130, 325, 195])
    expect(nextStage(next, [50, 180, 95], { phone: [62] }, 0).bank).toEqual([130, 325, 195])
    expect(firstStage(1)).toEqual({ stage: 1, bank: [0], carry: {}, extra: 0 })
  })

  it('retains individual stage bests and new dated run bests separately per participant', () => {
    const scores = [80, 145, 100]
    const first = firstStage(3)
    recordGame(players, 'telephone', scores)
    expect(saveSeries(players, 'telephone', scores, first.stage)).toEqual([true, true, false])
    const next = nextStage(first, scores, {}, 0)
    const second = [120, 110, 0]
    recordGame(players, 'telephone', second)
    expect(saveSeries(players, 'telephone', cumulative(next, second), next.stage)).toEqual([
      true,
      true,
      false,
    ])
    expect(historyFor('solo', false, 'telephone').best).toEqual({ 0: 120 })
    expect(historyFor('b', false, 'telephone').best).toEqual({ 2: 145 })
    expect(readBest('solo', 'group.telephone')).toMatchObject({ score: 200, level: 2 })
    expect(readBest('b', 'group.telephone')).toMatchObject({ score: 255, level: 2 })
    expect(readBest('', 'group.telephone')).toBeUndefined()
    expect(readBest('solo', 'solo.telephone')).toBeUndefined()
  })

  it('can checkpoint every full rhythm lap, leaving the first winning date intact on finish', () => {
    const team = players.slice(0, 2)
    saveSeries(team, 'rhythm', [440, 390], 3)
    const best = readBest('solo', 'group.rhythm')!
    expect(new Date(best.at).toISOString()).toBe(best.at)
    expect(saveSeries(team, 'rhythm', [440, 410], 4)).toEqual([false, true])
    expect(readBest('solo', 'group.rhythm')).toEqual(best)
    expect(readBest('b', 'group.rhythm')).toMatchObject({ score: 410, level: 4 })
    saveSeries([players[0]], 'rhythm', [500], 5)
    expect(readBest('solo', 'solo.rhythm')?.score).toBe(500)
    expect(readBest('solo', 'group.rhythm')).toEqual(best)
    expect(saveSeries(team, 'karaoke', [200, 200], 1)).toEqual([false, false])
    expect(readBest('solo', 'group.karaoke')).toBeUndefined()
  })

  it('extends memory by exactly one note without changing the chosen pitch range', () => {
    for (const extra of [0, 1, 2]) {
      const phrase = tune(0, Math.random, extra)
      expect(phrase.length).toBe(3 + extra)
      expect(phrase.every((n, i) => [60, 62, 64].includes(n) && n !== phrase[i - 1])).toBe(true)
    }
  })

  it('keeps new solo excerpts coming across the starter deck boundary and preserves the selected collection', () => {
    for (const collection of [1, 2]) {
      const heard: string[] = []
      const expected = guessSongs.filter(
        (song) => song.pack <= 1 && (song.kind === 'recording') === (collection === 1),
      )
      for (let stage = 0; stage <= 5; stage++) {
        const rounds = guessDeck([0], () => 0.4, collection, 1, heard)
        expect(rounds[0].song.id).not.toBe(heard.at(-1))
        heard.push(...rounds.map((round) => round.song.id))
        expect(rounds.every((round) => expected.includes(round.song))).toBe(true)
      }
      expect(new Set(heard.slice(0, expected.length)).size).toBe(expected.length)
    }
  })

  it('cycles all eight mistake phrases before drawing a repeated one in solo play', () => {
    const heard: number[] = []
    for (let stage = 0; stage < 4; stage++)
      heard.push(...mistakeDeck([0], () => 0.12, heard).map((question) => question.phraseId))
    expect(new Set(heard).size).toBe(8)
  })
})
