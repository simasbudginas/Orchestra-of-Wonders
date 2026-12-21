import { read, save } from '../save'
import { recentlyHeard, practicePhrases } from './partyRounds'
import { recordKey } from './series'
import { personal } from '../village/players'
import type { GameId, Player } from './games'

export const soloGames: GameId[] = ['rhythm', 'guess', 'melody', 'mistake']
export const together: GameId[] = ['duet', 'karaoke', 'telephone']
export const turns = soloGames

export type History = { plays: number; best: Partial<Record<Player['level'], number>>; recent?: string[] }
type Book = Record<string, History>
const empty = (): History => ({ plays: 0, best: {} })
export function historyFor(id: string, solo: boolean, game: GameId) {
  return read<Book>(personal('arcade', id), {})[recordKey(solo, game)] ?? empty()
}

export function rememberedTunes(id: string, solo: boolean, game: 'guess' | 'mistake' = 'guess') {
  if (!id) return []
  const { recent } = historyFor(id, solo, game)
  return Array.isArray(recent) ? recent.filter((value) => typeof value === 'string') : []
}

export function recordGame(players: Player[], game: GameId, scores: number[], draws?: string[]) {
  const page = recordKey(players.length === 1, game)
  return players.map(({ id, level }, i) => {
    if (!id) return
    const slot = personal('arcade', id)
    const book = read<Book>(slot, {})
    const { plays, best } = book[page] ?? empty()
    // The number of rhythm rounds varies and karaoke always gives the same
    // reward. Count these performances without comparing their totals.
    if (game !== 'rhythm' && game !== 'karaoke') best[level] = Math.max(best[level] ?? 0, scores[i])
    const result: History = { plays: plays + 1, best }
    if (game === 'guess' || game === 'mistake') {
      const prior = rememberedTunes(id, players.length === 1, game)
      const limit = game === 'mistake' ? practicePhrases(Infinity).length : undefined
      if (prior.length || draws?.length) result.recent = recentlyHeard(prior, draws ?? [], limit)
    }
    save(slot, { ...book, [page]: result })
    return result
  })
}
