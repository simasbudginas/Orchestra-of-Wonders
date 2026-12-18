import { read, save } from '../save'
import { personal } from '../village/players'
import type { GameId, Player } from './games'

export const soloGames: GameId[] = ['rhythm', 'guess', 'melody', 'mistake']
export const together: GameId[] = ['duet', 'karaoke', 'telephone']
export const turns = soloGames

export type History = { plays: number; best: Partial<Record<Player['level'], number>> }
type Book = Record<string, History>
const empty = (): History => ({ plays: 0, best: {} })
const key = (solo: boolean, game: GameId) => (solo ? 'solo.' : 'group.') + game
export function historyFor(id: string, solo: boolean, game: GameId) {
  return read<Book>(personal('arcade', id), {})[key(solo, game)] ?? empty()
}

export function recordGame(players: Player[], game: GameId, scores: number[]) {
  const page = key(players.length === 1, game)
  return players.map(({ id, level }, i) => {
    if (!id) return
    const slot = personal('arcade', id)
    const book = read<Book>(slot, {})
    const { plays, best } = book[page] ?? empty()
    // The number of rhythm rounds varies and karaoke always gives the same
    // reward. Count these performances without comparing their totals.
    if (game !== 'rhythm' && game !== 'karaoke') best[level] = Math.max(best[level] ?? 0, scores[i])
    const result = { plays: plays + 1, best }
    save(slot, { ...book, [page]: result })
    return result
  })
}
