import { scale } from '../academy/notes'

export const courses = [
  ['Srovė', 'Current'],
  ['Aidas', 'Echo'],
  ['Bangos', 'Waves'],
] as const
export const contours = {
  up: ['Kyla', 'Up'],
  down: ['Leidžiasi', 'Down'],
  same: ['Nekinta', 'Same'],
  peak: ['Kyla ir leidžiasi', 'Up then down'],
  dip: ['Leidžiasi ir kyla', 'Down then up'],
} as const

export type Contour = keyof typeof contours
export const choices: Contour[][] = [
  ['up', 'down'],
  ['up', 'same', 'down'],
  ['up', 'peak', 'dip', 'down'],
]
export type Puzzle = { notes: number[]; contour: Contour; instrument: number }
export const crossings = 4
const pitches = [...scale, 72, 74, 76]
const instruments = [25, 4, 26]

// Each four-star crossing includes every contour in the selected lesson.
// Use scale steps, so even the smallest intervals stay within the C major scale.
export function crossing(level: number, random = Math.random): Puzzle[] {
  const pick = (count: number) => Math.floor(random() * count)
  const deck = choices[level].slice()
  if (level === 0) deck.push('up', 'down')
  if (level === 1) deck.push(deck[pick(deck.length)])
  return Array.from({ length: crossings }, (_, index) => {
    const contour = deck.splice(pick(deck.length), 1)[0]
    const first = level === 0 ? 3 + pick(3) : 1 + pick(2)
    const shape = contour === 'same' ? [0, 0] : [0, (contour === 'up' || contour === 'peak' ? 1 : -1) * first]
    if (level === 2)
      shape.push(shape[1] + (contour === 'down' || contour === 'peak' ? -1 : 1) * (1 + pick(2)))
    const min = Math.min(...shape)
    const base = pick(pitches.length - (Math.max(...shape) - min)) - min
    return {
      contour,
      notes: shape.map((i) => pitches[base + i]),
      instrument: instruments[(level + index) % instruments.length],
    }
  })
}
