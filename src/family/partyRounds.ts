import type { Player } from './games'
import { works, type Work } from '../catalog/works'
import { workTitle } from '../catalog/title'

type Level = Player['level']

function shuffled<T>(items: readonly T[], random: () => number) {
  const output = [...items]
  for (let i = output.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[output[i], output[j]] = [output[j], output[i]]
  }
  return output
}

// Shuffle unseen cards first, then less recent cards. Grouping by age
// avoids locking every subsequent stage into the same rotation.
function recency<T>(history: T[], id: T) {
  const index = history.lastIndexOf(id)
  return index < 0 ? 0 : index < history.length - 4 ? 1 : 2 + index
}

export const collections = [
  ['Visi', 'Mix'],
  ['Orkestras', 'Orchestra'],
  ['Solo', 'Solo'],
] as const

// Keep one identity per tune, even if it is also in the Academy.
export type GuessSong = {
  id: string
  title: [string, string]
  art: string
  composer: string
  pack: number
} & ({ kind: 'recording'; file: string; start: number } | { kind: 'melody'; score: Work })

export const guessSongs: GuessSong[] = works.map((work) => {
  const { id, art, composer, pack, recording } = work
  const info = { id, art, composer, pack, title: workTitle(work.title) }
  return recording ? { ...info, kind: 'recording', ...recording } : { ...info, kind: 'melody', score: work }
})

export type GuessRound = {
  song: GuessSong
  choices: GuessSong[]
  seconds: number
  answer: number
  instrument: number
}

export function guessDeck(
  levels: Level[],
  random = Math.random,
  collection = 0,
  pack = Infinity,
  heard: string[] = [],
): GuessRound[] {
  const available = guessSongs.filter((song) => song.pack <= pack)
  const orchestra = available.filter((song) => song.kind === 'recording')
  const nursery = available.filter((song) => song.kind === 'melody')
  let previous: GuessSong | undefined
  // Draw from the end. Use every eligible work before repeating one.
  const fresh = (pool: GuessSong[]) =>
    shuffled(pool, random).sort((a, b) => recency(heard, b.id) - recency(heard, a.id))
  const decks = [fresh(orchestra), fresh(nursery)]
  const first = random() < 0.5 ? 0 : 1
  const rounds = levels.length === 1 ? 4 : 2
  // Each child gets the same number of recordings and acoustic solo
  // passages. Every choice in a question shares one sound and clip length.
  return Array.from({ length: levels.length * rounds }, (_, index) => {
    const level = levels[index % levels.length]
    const lap = Math.floor(index / levels.length)
    const group = collection ? collection - 1 : (lap + first) % 2
    const pool: GuessSong[] = group ? nursery : orchestra
    // A group of four may request eight recordings from a five-work
    // starter deck. Exhaust it first and never repeat across the seam.
    if (!decks[group].length) {
      decks[group] = shuffled(pool, random)
      if (decks[group].at(-1) === previous) decks[group].reverse()
    }
    const song = decks[group].pop()!
    previous = song
    const others = shuffled(
      pool.filter((piece) => piece !== song),
      random,
    ).slice(0, level + 1)
    const choices = shuffled([...others, song], random)
    const instrument = [25, 4, 26, 5][(lap + Math.floor(random() * 4)) % 4]
    return { song, choices, answer: choices.indexOf(song), seconds: [7, 5, 3][level], instrument }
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
  phraseId: number
  reference: number[]
  players: { instrument: number; notes: number[] }[]
  answer: number
  changed: number
  beat: number
}
export function mistakeDeck(levels: Level[], random = Math.random, heard: number[] = []): MistakeRound[] {
  return shuffled([...phrases.keys()], random)
    .sort((a, b) => recency(heard, a) - recency(heard, b))
    .slice(0, levels.length * 2)
    .map((phraseId, index) => {
      const phrase = phrases[phraseId]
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
      return { phraseId, reference, players, changed, answer, beat: [0.46, 0.4, 0.34][level] }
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
