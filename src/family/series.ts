import { recordBest } from '../village/records'
import type { GameId, Player } from './games'
import type { Hit, Rule, Size } from './relay'

// A series belongs to the current seats and ends when the group changes.
// Keep only the next handoff and bounded deck history, never audio or names.
export type Encore = {
  guessing?: { collection: number; heard: string[]; draws: string[] }
  mistakes?: number[]
  practiceDraws?: string[]
  phone?: number[]
  duet?: { song: number; lead: number; timed: boolean; speed: number; metronome: boolean }
  singing?: { index: number; guide: boolean; duet: boolean }
  rhythm?: { kit: number; steps: Size; rule: Rule; clap: boolean; rounds: number; limit: number; last: Hit[] }
}
export type Series = { stage: number; extra: number; bank: number[]; carry: Encore }
export function firstStage(count: number): Series {
  return { stage: 1, extra: 0, bank: Array(count).fill(0), carry: {} }
}
export function cumulative(series: Series, scores: number[]) {
  return scores.map((value, seat) => series.bank[seat] + value)
}
export function nextStage(series: Series, scores: number[], carry: Encore, extra: number): Series {
  return { stage: series.stage + 1, bank: cumulative(series, scores), carry, extra }
}
export function recordKey(solo: boolean, game: GameId) {
  return (solo ? 'solo.' : 'group.') + game
}

// Equal-turn checkpoints preserve an endless relay even if the group leaves
// before opening Results. Singing awards participation, not vocal accuracy.
export function saveSeries(players: Player[], game: GameId, totals: number[], round: number) {
  const key = recordKey(players.length === 1, game)
  return players.map(({ id }, i) => !!id && game !== 'karaoke' && recordBest(id, key, totals[i], round))
}
