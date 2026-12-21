import { sanitizeOwl } from '../places/owlProgress'
import { recordsFor, validBest } from './records'
import { journeys, readWeather, personal, starCount, type Player, type Roster } from './players'
import { defaultSettings, empty, read, type Settings } from '../save'
import { initial } from '../academy/notes'
import { sanitizePractice } from '../rhythm'
import { sanitizeMoon } from '../places/crossing'
import { restoreHouse } from '../cottage/house'
import { valid, readShelf, type Shelf } from '../composer/library'
import { readDance } from '../ballet/dance'
import { resumeRun } from '../trail/course'
import type { History } from '../family/arcade'

const format = 'orchestra-player'
export const limit = 5 * 1024 * 1024
const sections = [
  'progress',
  'academy',
  'arcade',
  'lyres',
  'dance',
  'composer',
  'room',
  'practice',
  'moon',
  'trail',
  'records',
  'owl',
  'valley',
] as const
const indexed = ['composer', 'room', 'practice', 'moon', 'trail', 'records', 'owl']
const field = (key: string, id: string) =>
  'wonders.v1.' + (indexed.includes(key) ? key + '.' + id : personal(key, id))

export function pack(player: Player, settings: Settings) {
  const { id, name, avatar, earned, today, bonuses } = player
  return {
    format,
    version: 1,
    player: { id, name, avatar, earned, today, bonuses },
    settings,
    progress: read(personal('progress', id), empty),
    academy: read(personal('academy', id), initial),
    arcade: read<Record<string, History>>(personal('arcade', id), {}),
    lyres: read(personal('lyres', id), { completed: [] as number[] }),
    dance: readDance(read(personal('dance', id), {})),
    composer: readShelf(id),
    room: restoreHouse(read('room.' + id, {}), starCount(player)),
    practice: sanitizePractice(read('practice.' + id, {})),
    moon: sanitizeMoon(read('moon.' + id, {})),
    records: recordsFor(id),
    owl: sanitizeOwl(read('owl.' + id, {})),
    valley: readWeather(read(personal('valley', id), {})),
    trail: resumeRun(read('trail.' + id, {})),
  }
}
export type Backup = ReturnType<typeof pack>
function check(ok: unknown): asserts ok {
  if (!ok) throw Error('Invalid profile or unsupported version')
}
const uint = (n: unknown, max = 1e10) =>
  typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= max
const short = (v: unknown, n = 128) => typeof v === 'string' && v.length <= n
function fields<T>(
  record: Record<string, T>,
  validate: (value: T) => boolean,
  keys = /^[a-z0-9._:-]{1,140}$/i,
) {
  check(record && typeof record === 'object' && !Array.isArray(record))
  for (const [key, value] of Object.entries(record)) check(keys.test(key) && validate(value))
}
function validSettings(s: Settings) {
  return (
    uint(s.lang, 1) &&
    uint(s.quality, 2) &&
    [s.mute, s.effects, s.reduced].every((v) => typeof v === 'boolean') &&
    [s.voice, s.volume, s.effectsVolume].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) &&
    Number.isFinite(s.voiceSpeed) &&
    s.voiceSpeed >= 0.25 &&
    s.voiceSpeed <= 3 &&
    Number.isFinite(s.delay) &&
    Math.abs(s.delay) <= 1000 &&
    s.layoutVersion === defaultSettings.layoutVersion &&
    Array.isArray(s.keys) &&
    s.keys.length === 3 &&
    s.keys.every(
      (row, i) =>
        Array.isArray(row) &&
        row.length === i + 3 &&
        new Set(row).size === row.length &&
        row.every((k) => short(k, 32) && k.length),
    )
  )
}
function validShelf(s: Shelf) {
  return (
    short(s.active) &&
    [s.saved, s.drafts].every(
      (list) =>
        Array.isArray(list) &&
        list.every((p) => valid(p) && short(p.id) && short(p.title, 256)) &&
        new Set(list.map((p) => p.id)).size === list.length,
    )
  )
}

export function unpack(json: string): Backup {
  check(json.length <= limit)
  const data: Backup = JSON.parse(json, (k, v) => {
    check(!['__proto__', 'prototype', 'constructor'].includes(k))
    return v
  })
  // Earlier version 1 exports predate the record board, quiz history and weather.
  if (data?.format === format && data.owl === undefined) data.owl = sanitizeOwl({})
  if (data?.format === format && data.valley === undefined) data.valley = readWeather({})
  if (data?.format === format && data.records === undefined) data.records = {}
  check(
    data?.format === format &&
      data.version === 1 &&
      sections.every((key) => data[key] && typeof data[key] === 'object' && !Array.isArray(data[key])),
  )
  const { player, progress, academy, arcade, lyres, settings, composer } = data
  check(short(player.id, 100) && short(player.name, 36) && uint(player.avatar, 4) && uint(player.bonuses))
  check(
    short(player.today.date, 16) &&
      Array.isArray(player.today.done) &&
      player.today.done.length <= 3 &&
      player.today.done.every((id) => journeys.includes(id)),
  )
  fields(data.records, validBest, /^[a-z][a-z0-9.-]{0,63}$/)
  fields(player.earned, (n) => uint(n, 3))
  check(
    Array.isArray(progress.concerts) &&
      progress.concerts.every((id) => short(id)) &&
      Array.isArray(progress.heard) &&
      progress.heard.every((n) => uint(n, 26)) &&
      uint(progress.quiz),
  )
  fields(
    progress.scores,
    (score) =>
      uint(score.score) &&
      uint(score.combo) &&
      uint(score.medal, 3) &&
      Number.isFinite(score.accuracy) &&
      score.accuracy >= 0 &&
      score.accuracy <= 100,
  )
  check(uint(academy.dress, 3) && uint(academy.scene, 3))
  fields(academy.stars, (n) => uint(n, 3), /^(?:\d+-\d+|5-work-[a-z0-9-]{1,70})$/)
  for (const scores of [academy.read, academy.ear, academy.music])
    fields(scores, (v) => uint(v.total) && uint(v.correct, v.total), /^\d{1,2}$/)
  fields(arcade, (h) => {
    fields(h.best as Record<string, number>, (n) => uint(n), /^[012]$/)
    return (
      uint(h.plays) &&
      (h.recent === undefined || (Array.isArray(h.recent) && h.recent.every((id) => short(id))))
    )
  })
  check(Array.isArray(lyres.completed) && lyres.completed.every((n) => uint(n, 500)))
  check(validShelf(composer) && validSettings(settings))
  return {
    ...data,
    owl: sanitizeOwl(data.owl),
    valley: readWeather(data.valley),
    room: restoreHouse(data.room, starCount(player)),
    practice: sanitizePractice(data.practice),
    moon: sanitizeMoon(data.moon),
    dance: readDance(data.dance),
    trail: resumeRun(data.trail),
  }
}

// Install a fresh profile and link it to the roster last. No existing profile
// or device preference is replaced. Roll back partial writes if quota runs out.
export function installCopy(
  data: Backup,
  roster: Roster,
  name: string,
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = localStorage,
) {
  const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
  const player = { ...data.player, id, name }
  const keys = sections.map((k) => field(k, id))
  check(!roster.players.some((p) => p.id === id) && keys.every((k) => storage.getItem(k) === null))
  try {
    sections.forEach((section, i) => storage.setItem(keys[i], JSON.stringify(data[section])))
    storage.setItem(
      'wonders.v1.musicians',
      JSON.stringify({ active: id, players: [...roster.players, player] }),
    )
  } catch (error) {
    for (const key of keys) storage.removeItem(key)
    throw error
  }
  return player
}
