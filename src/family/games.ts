import type { AcademySound } from '../academy/sound'
import { scale } from '../academy/notes'

export const games = ['melody', 'rhythm', 'duet', 'guess', 'karaoke', 'telephone', 'mistake'] as const
export type GameId = (typeof games)[number]
export type Player = { id: string; name: string; avatar: number; level: 0 | 1 | 2 }
export type RoundProps = {
  players: Player[]
  sound: AcademySound
  blocked: boolean
  onFinish: (scores: number[]) => void
  onScores: (scores: number[], active: number) => void
}
export function blankScores(count: number) {
  return Array<number>(count).fill(0)
}
export function award(scores: number[], index: number, value: number) {
  return scores.map((score, i) => score + (index === i ? value : 0))
}
export function tune(level: Player['level'], random = Math.random) {
  const range = [3, 5, 7][level]
  const notes: number[] = []
  let last = 0
  for (let i = 0; i < range; i++) {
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
// Ignore shared empty steps, so an almost blank answer doesn't beat a thoughtful one.
export function rhythmScore(target: boolean[], answer: boolean[]) {
  const hits = target.filter((n, i) => n && answer[i]).length
  const attempted = target.filter((n, i) => n || answer[i]).length
  return attempted ? Math.round((100 * hits) / attempted) : 0
}

export const padKeys = ['ASDF', 'JKL;', 'ZXCV', 'BNM,']
export const parts = [
  { instrument: 25, title: ['Fortepijonas', 'Piano'] },
  { instrument: 2, title: ['Violončelė', 'Cello'] },
  { instrument: 4, title: ['Arfa', 'Harp'] },
  { instrument: 26, title: ['Čelesta', 'Celesta'] },
]
// Twinkle, Twinkle, Little Star, with an original bass and counterlines.
// A row of adjacent pads per phrase. Each player needs at most four keys.
const harmonies = [
  [60, 60, 67, 67, 69, 69, 67, null, 65, 65, 64, 64, 62, 62, 60, null],
  [48, null, 52, null, 53, null, 52, null, 53, null, 48, null, 43, null, 48, null],
  [null, 64, null, 64, null, 65, null, 64, null, 69, null, 67, null, 67, null, 64],
  [72, null, null, 76, 77, null, 76, null, 81, null, 79, null, 74, null, 72, null],
]
export const beats = harmonies[0].length
export function chordAt(index: number, beat: number) {
  const row = harmonies[index]
  const pitch = row[beat]
  const pads = Array.from(
    new Set(row.slice(beat < 8 ? 0 : 8, beat < 8 ? 8 : 16).filter((n): n is number => n !== null)),
  ).sort((a, b) => a - b)
  return { pitch, pads }
}
export function ensembleScore(player: number, hits: number) {
  return Math.round((200 * hits) / harmonies[player].filter((n) => n !== null).length)
}
