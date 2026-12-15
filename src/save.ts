import { chartVersion, type Difficulty, type Result } from './rhythm'

export type Lang = 0 | 1
export const defaultSettings = {
  lang: 0 as Lang,
  volume: 0.78,
  effectsVolume: 0.65,
  voice: 0.88,
  mute: false,
  quality: 1 as Difficulty,
  reduced: false,
  effects: true,
  delay: 0,
  keys: [
    ['D', 'F', 'J'],
    ['D', 'F', 'J', 'K'],
    ['D', 'F', 'G', 'J', 'K'],
  ],
}
export type Settings = typeof defaultSettings
export type Scores = Record<string, Result>
export type Progress = { concerts: string[]; heard: number[]; quiz: number; scores: Scores }
export const empty: Progress = { concerts: [], heard: [], quiz: 0, scores: {} }
export function read<T extends object>(key: string, defaults: T): T {
  try {
    const saved = JSON.parse(localStorage.getItem('wonders.v1.' + key) || '{}')
    return { ...defaults, ...saved }
  } catch {
    return defaults
  }
}
export function save(key: string, value: object) {
  try {
    localStorage.setItem('wonders.v1.' + key, JSON.stringify(value))
  } catch {
    /* private browsing */
  }
}
export function scoreKey(songId: string, id: number, difficulty: Difficulty) {
  return [songId, id, difficulty, chartVersion].join(':')
}
export function record(scores: Scores, key: string, result: Result) {
  const prior = scores[key]
  const best = result.score > (prior?.score ?? 0)
  return {
    best,
    scores: {
      ...scores,
      [key]: {
        score: Math.max(prior?.score ?? 0, result.score),
        accuracy: Math.max(prior?.accuracy ?? 0, result.accuracy),
        combo: Math.max(prior?.combo ?? 0, result.combo),
        medal: Math.max(prior?.medal ?? 0, result.medal) as Result['medal'],
      },
    },
  }
}
