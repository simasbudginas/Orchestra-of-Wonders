import { scale, pickNote, type Results } from './notes'
import type { Lang } from '../save'

const twoOctaves = [...scale, ...scale.map((n) => n + 12)]
const five = scale.slice(0, 5)
const three = scale.slice(0, 3)
const black = [61, 63, 66, 68, 70]
const bass = [...scale.map((n) => n - 12), 60]
const groups = [
  [[60, 67], [60, 64, 67], five, scale, scale, twoOctaves],
  [three, scale, [...twoOctaves, 84], [60, 67, ...black], [60, 67, ...black], bass],
  [three, five, scale, scale, [...scale, 72], twoOctaves],
]
export function poolFor(mode: number, level: number) {
  return groups[mode - 1][level]
}
export function lessonNames(mode: number, lang: Lang) {
  const seven = lang ? 'Seven notes' : 'Septynios natos'
  const octaves = lang ? 'Two octaves' : 'Dvi oktavos'
  const first = 'DO · RE · MI'
  return [
    [
      'DO · SOL',
      'DO · MI · SOL',
      'DO – SOL',
      seven,
      lang ? 'Different instruments' : 'Skirtingi instrumentai',
      octaves,
    ],
    [
      first,
      seven,
      octaves,
      lang ? 'Sharps ♯' : 'Diezai ♯',
      lang ? 'Flats ♭' : 'Bemoliai ♭',
      lang ? 'Bass clef' : 'Boso raktas',
    ],
    [first, 'DO – SOL', seven, lang ? 'Faster' : 'Greičiau', lang ? 'An octave' : 'Oktava', octaves],
    lang
      ? ['2 notes', '3 notes', '4 notes', '5 notes', '8 notes', 'Rhythm']
      : ['2 natos', '3 natos', '4 natos', '5 natos', '8 natos', 'Ritmas'],
  ][mode - 1]
}

export const questionCount = 7
export function grade(first: number, solved: number) {
  if (solved === 0) return 0
  if (first === questionCount) return 3
  return first >= Math.ceil(questionCount * 0.6) ? 2 : 1
}

// Introduce every note before the lesson ends when the pool fits in one round.
// With two choices, allow doubles without letting a hard note dominate the round.
export function nextNote(pool: number[], scores: Results, asked: number[], random = Math.random()) {
  const prior = asked.at(-1)
  const missing = pool.filter((n) => !asked.includes(n))
  if (pool.length <= questionCount && questionCount - asked.length === missing.length)
    return pickNote(missing, scores, undefined, random)
  if (pool.length === 2 && prior !== undefined && prior === asked.at(-2))
    return pool.find((n) => n !== prior)!
  return pickNote(pool, scores, prior, random)
}
