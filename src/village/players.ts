import { empty, read, type Progress } from '../save'
import { initial } from '../academy/notes'

export const journeys = [
  'academy',
  'composer',
  'library',
  'workshop',
  'lake',
  'orchestra',
  'beat',
  'studio',
  'karaoke',
] as const
export type Journey = (typeof journeys)[number]
export type Place = Journey | 'family' | 'cottage' | 'trail'
export type Award = Place | 'note' | 'quiz'
export type Player = {
  id: string
  name: string
  avatar: number
  earned: Record<string, number>
  today: { date: string; done: Journey[] }
  bonuses: number
}
export type Roster = { players: Player[]; active: string }

export function personal(key: string, id: string) {
  return id === 'solo' ? key : key + '.' + id
}
export function newPlayer(id: string, name: string, avatar: number): Player {
  return { id, name, avatar, earned: {}, today: { date: '', done: [] }, bonuses: 0 }
}
export function calendar(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
}
// One creative activity, one listening activity, one performance each day.
export function quests(date: string): Journey[] {
  const [year, month, day] = date.split('-').map(Number)
  const n = Math.floor(Date.UTC(year, month - 1, day) / 86400000)
  return [journeys[n % 2], journeys[2 + (n % 3)], journeys[5 + (n % 4)]]
}
export function completed(player: Player, day: string) {
  return player.today.date === day ? player.today.done : []
}
export function starCount(player: Player) {
  return Object.values(player.earned).reduce((a, b) => a + b, player.bonuses)
}
export function award(player: Player, activity: Award, task: string, stars = 3, day = calendar()): Player {
  if (stars <= 0) return player
  const key = activity + ':' + task
  const prior = player.earned[key] || 0
  const done = completed(player, day)
  const mission = quests(day).find((v) => v === activity && !done.includes(v))
  if (!mission && prior >= stars) return player
  const today = mission ? { date: day, done: [...done, mission] } : player.today
  return {
    ...player,
    earned: { ...player.earned, [key]: Math.max(prior, stars) },
    today,
    bonuses: player.bonuses + Number(!!mission && today.done.length === 3) * 3,
  }
}

export function fromOriginal(progress: Progress, stars: Record<string, number>) {
  const player = newPlayer('solo', '', 0)
  for (const [key, value] of Object.entries(stars)) player.earned['academy:' + key] = value
  for (const key of progress.concerts) player.earned['orchestra:' + key] = 3
  for (const [key, value] of Object.entries(progress.scores))
    if (value.accuracy > 0) player.earned['beat:' + key] = Math.max(1, value.medal)
  if (progress.quiz > 0) player.earned['quiz:instruments'] = 2
  return player
}

export function loadRoster(): Roster {
  const prior = read<Roster>('musicians', { active: 'solo', players: [] })
  if (prior.players?.length && prior.players.some((p) => p.id === prior.active)) return prior
  return { active: 'solo', players: [fromOriginal(read('progress', empty), read('academy', initial).stars)] }
}
