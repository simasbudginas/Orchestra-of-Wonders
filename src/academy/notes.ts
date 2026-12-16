import type { Lang } from '../save'

export const scale = [60, 62, 64, 65, 67, 69, 71]
const syllables = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI']
const colors = ['#ff6c72', '#ffa040', '#ffdc41', '#59db88', '#59bdff', '#ab92ff', '#fc8fcd']
const index = (pitch: number, flats: boolean) => scale.indexOf(60 + (pitch % 12) + (flats ? 1 : -1))
export function noteName(pitch: number, flats = false, lang: Lang = 0) {
  const i = scale.indexOf(60 + (pitch % 12))
  const degree = i >= 0 ? i : index(pitch, flats)
  return (degree === 6 && lang ? 'TI' : syllables[degree]) + (i >= 0 ? '' : flats ? '♭' : '♯')
}
export function noteColor(pitch: number, flats = false) {
  const i = scale.indexOf(60 + (pitch % 12))
  return colors[i >= 0 ? i : index(pitch, flats)]
}
export function letter(pitch: number, flats = false) {
  const i = scale.indexOf(60 + (pitch % 12))
  return (
    'CDEFGAB'[i >= 0 ? i : index(pitch, flats)] +
    (i >= 0 ? '' : flats ? '♭' : '♯') +
    (Math.floor(pitch / 12) - 1)
  )
}
export type Results = Record<number, { correct: number; total: number }>
export type Book = {
  ear: Results
  read: Results
  music: Results
  stars: Record<string, number>
  dress: number
  scene: number
}
export const initial: Book = { ear: {}, read: {}, music: {}, stars: {}, dress: 0, scene: 0 }
export function recordAttempt(scores: Results, pitch: number, correct: boolean): Results {
  const last = scores[pitch % 12]
  return {
    ...scores,
    [pitch % 12]: { correct: (last?.correct || 0) + Number(correct), total: (last?.total || 0) + 1 },
  }
}
export function pickNote(pool: number[], scores: Results, last?: number, random = Math.random()) {
  // Avoid predictable alternation in two-choice listening exercises.
  const choices = pool.filter((n) => pool.length <= 2 || n !== last)
  const weights = choices.map((n) => {
    const result = scores[n % 12]
    return result ? 1 + 3 * (1 - result.correct / result.total) : 3
  })
  let at = random * weights.reduce((a, b) => a + b, 0)
  return choices.find((_, i) => (at -= weights[i]) < 0) ?? choices[0]
}
