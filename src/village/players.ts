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
// The original solo player can have saved work even without a nickname.
// Only a completely fresh installation may reuse its empty slot on import.
export function firstVisit(roster: Roster) {
  const [player] = roster.players
  if (
    roster.players.length !== 1 ||
    player.id !== 'solo' ||
    player.name ||
    player.avatar ||
    starCount(player)
  )
    return false
  try {
    // Older versions wrote these defaults before anyone played.
    const progress = read('progress', empty)
    if (JSON.stringify(progress) !== JSON.stringify(empty)) return false
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith('wonders.v1.')) continue
      if (!['settings', 'progress', 'musicians'].includes(key.slice('wonders.v1.'.length))) return false
    }
  } catch {
    // When storage is unavailable, the in-memory roster still works.
  }
  return true
}

export function profileName(players: Player[], name: string, label: string, editing?: string) {
  const clean = (text: string) => text.trim().normalize().replace(/\s+/g, ' ')
  const names = new Set(
    players.filter((p) => p.id !== editing).map((p) => clean(p.name).toLocaleLowerCase('lt-LT')),
  )
  const taken = (value: string) => names.has(value.toLocaleLowerCase('lt-LT'))
  let suggestion = clean(label)
  for (let n = 2; taken(suggestion); n++) suggestion = clean(label).slice(0, 30) + ' ' + n
  const nickname = clean(name) || suggestion
  return { nickname, suggestion, conflict: taken(nickname) }
}

export function readWeather(value: unknown) {
  const { season = 1, time = 0, rain } = (value ?? {}) as { season?: number; time?: number; rain?: boolean }
  return {
    season: [0, 1, 2, 3].includes(season) ? season : 1,
    time: [0, 1, 2].includes(time) ? time : 0,
    rain: rain === true,
  }
}

export function playerWeather(id: string) {
  return readWeather(read(personal('valley', id), {}))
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
  if (Array.isArray(prior.players) && prior.players.length) {
    // Recover a stale selection without discarding the household.
    const active = prior.players.some((p) => p.id === prior.active) ? prior.active : prior.players[0].id
    return { ...prior, active }
  }
  return { active: 'solo', players: [fromOriginal(read('progress', empty), read('academy', initial).stars)] }
}
