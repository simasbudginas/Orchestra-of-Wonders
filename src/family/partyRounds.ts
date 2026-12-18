import { songs, type Song } from '../music/scores'
import type { Player } from './games'

type Level = Player['level']

function shuffled<T>(items: readonly T[], random: () => number) {
  const output = [...items]
  for (let i = output.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[output[i], output[j]] = [output[j], output[i]]
  }
  return output
}

// Start inside a clear phrase rather than the quiet lead-in of the recordings.
const cue: Record<string, number> = {
  spring: 0.3,
  night: 0.2,
  joy: 0.2,
  bells: 13,
  wish: 2,
  cancan: 17.2,
  king: 102.3,
  tell: 15.5,
  birthday: 1.9,
  fairy: 8.7,
}

export type GuessRound = { song: Song; choices: Song[]; start: number; seconds: number; answer: number }
export function guessDeck(levels: Level[], random = Math.random): GuessRound[] {
  return shuffled(songs, random)
    .slice(0, levels.length * 2)
    .map((song, index) => {
      const level = levels[index % levels.length]
      const others = shuffled(
        songs.filter((piece) => piece !== song),
        random,
      ).slice(0, level + 1)
      const choices = shuffled([...others, song], random)
      return { song, choices, answer: choices.indexOf(song), start: cue[song.id], seconds: [7, 5, 3][level] }
    })
}

const phrases = [
  [60, 64, 67, 69, 67],
  [67, 65, 64, 62, 60],
  [64, 62, 60, 64, 62],
  [67, 69, 72, 71, 69],
  [60, 62, 65, 67, 65],
  [65, 69, 67, 64, 65],
  [69, 67, 64, 60, 64],
  [62, 65, 69, 65, 62],
]
export type MistakeRound = {
  reference: number[]
  players: { instrument: number; notes: number[] }[]
  answer: number
  changed: number
  beat: number
}
export function mistakeDeck(levels: Level[], random = Math.random): MistakeRound[] {
  return shuffled(phrases, random)
    .slice(0, levels.length * 2)
    .map((phrase, index) => {
      const level = levels[index % levels.length]
      const reference = phrase.slice(0, level + 3)
      const answer = Math.floor(random() * (level + 2))
      const changed = 1 + Math.floor(random() * (reference.length - 1))
      const players = shuffled([0, 5, 7, 4], random)
        .slice(0, level + 2)
        .map((instrument, i) => {
          const notes = reference.slice()
          if (i === answer) notes[changed] += (notes[changed] >= 67 ? -1 : 1) * [5, 3, 1][level]
          return { instrument, notes }
        })
      return { reference, players, changed, answer, beat: [0.46, 0.4, 0.34][level] }
    })
}

// Give each singer the same number of two-line phrases. Any remaining
// lines form a shared refrain. Duet partners change on each full rotation.
export function singers(line: number, length: number, count: number, duet: boolean) {
  const turn = Math.floor(line / 2)
  if (turn >= Math.floor(length / (2 * count)) * count) return Array.from({ length: count }, (_, i) => i)
  const first = turn % count
  if (!duet) return [first]
  const partner = (first + 1 + (Math.floor(turn / count) % (count - 1))) % count
  return [first, partner]
}
