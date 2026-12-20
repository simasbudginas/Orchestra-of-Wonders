import type { AcademySound } from '../academy/sound'
import type { Encore, Series } from './series'
import { scale } from '../academy/notes'

export const games = ['melody', 'rhythm', 'duet', 'guess', 'karaoke', 'telephone', 'mistake'] as const
export type GameId = (typeof games)[number]
export type Player = { id: string; name: string; avatar: number; level: 0 | 1 | 2 }
export type RoundProps = {
  players: Player[]
  sound: AcademySound
  blocked: boolean
  series: Series
  onLap: (scores: number[], round: number) => void
  onFinish: (scores: number[], carry?: Encore) => void
  onScores: (scores: number[], active: number) => void
}
export function blankScores(count: number) {
  return Array<number>(count).fill(0)
}
export function award(scores: number[], index: number, value: number) {
  return scores.map((score, i) => score + (index === i ? value : 0))
}
export function tune(level: Player['level'], random = Math.random, extra = 0) {
  const range = [3, 5, 7][level]
  const notes: number[] = []
  let last = 0
  for (let i = 0; i < range + extra; i++) {
    const steps = scale.slice(0, range).filter((n) => n !== last)
    last = steps[Math.floor(random() * steps.length)]
    notes.push(last)
  }
  return notes
}
export function melodyScore(target: number[], answer: number[]) {
  const hits = target.filter((n, i) => n === answer[i]).length
  return Math.round((100 * hits) / target.length)
}

export const padKeys = ['ASDF', 'JKL;', 'ZXCV', 'BNM,']
export const parts = [
  { instrument: 25, title: ['Fortepijonas', 'Piano'] },
  { instrument: 2, title: ['Violončelė', 'Cello'] },
  { instrument: 4, title: ['Arfa', 'Harp'] },
  { instrument: 26, title: ['Čelesta', 'Celesta'] },
]
