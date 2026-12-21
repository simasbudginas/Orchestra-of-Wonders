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
  ['2 natos', '2 notes'],
] as const

// The fourth collection uses the written melodic lines for every work,
// including pieces whose other rounds use a full recording.
export const twoNotes = 3
export const clueLengths = [2, 4, 8] as const
export type Clue = (typeof clueLengths)[number]

export function prize(points: number, length: Clue) {
  return Math.round(points * [1, 0.8, 0.6][clueLengths.indexOf(length)])
}

export function opening(score: Work, length: Clue) {
  const unit = 60 / score.bpm
  return score.notes.slice(0, length).map(({ pitch, at, beats }) => ({
    pitch,
    at: (at - score.notes[0].at) * unit,
    length: beats * unit,
  }))
}

// Remember the order of the last encounter with each tune, bounded by the
// live catalog size. An expanded collection need not change a history limit.
export function recentlyHeard<T>(previous: T[], ids: T[], limit = works.length) {
  const seen = new Set([...previous, ...ids].reverse())
  return [...seen].slice(0, limit).reverse()
}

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

export type Melody = Extract<GuessSong, { kind: 'melody' }>
const openings: Melody[] = works.flatMap((score, i) =>
  score.notes.length < 8 ? [] : [{ ...guessSongs[i], kind: 'melody', score }],
)

// A pair of melodies can start with the very same two notes. Exclude
// alternatives sharing the first two pitches and prefer different pictures.
function alternatives(
  song: GuessSong,
  pool: GuessSong[],
  count: number,
  random: () => number,
  short: boolean,
) {
  const pictures = new Set([song.art])
  const chosen: GuessSong[] = []
  const candidates = shuffled(
    pool.filter((other) => {
      if (other === song) return false
      if (!short || song.kind !== 'melody' || other.kind !== 'melody') return true
      const a = song.score.notes
      const b = other.score.notes
      return a[0].pitch !== b[0].pitch || a[1].pitch !== b[1].pitch
    }),
    random,
  )
  for (const other of candidates) {
    if (!pictures.has(other.art)) {
      chosen.push(other)
      pictures.add(other.art)
      if (chosen.length === count) return chosen
    }
  }
  return chosen.concat(candidates.filter((other) => !chosen.includes(other))).slice(0, count)
}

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
  const short = collection === twoNotes
  const available = (short ? openings : guessSongs).filter((song) => song.pack <= pack)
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
    const group = short ? 1 : collection ? collection - 1 : (lap + first) % 2
    const pool: GuessSong[] = group ? nursery : orchestra
    // A group of four may request eight recordings from a five-work
    // starter deck. Exhaust it first and never repeat across the seam.
    if (!decks[group].length) {
      decks[group] = shuffled(pool, random)
      if (decks[group].at(-1) === previous) decks[group].reverse()
    }
    const song = decks[group].pop()!
    previous = song
    const others = alternatives(song, pool, level + 1, random, short)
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
// In the ear exercise the reference and copies share a steady pulse.
// Select playable pitch patterns from unlocked scores, skipping duplicates
// and octave leaps beyond the flutist's teaching register.
export function practicePhrases(pack: number) {
  const result = phrases.map((notes) => ({ notes, title: '' }))
  const seen = new Set(phrases.map((notes) => notes.join()))
  for (const work of works) {
    if (work.pack > pack) continue
    const notes = work.notes.slice(0, 5).map((note) => note.pitch)
    if (notes.length < 5 || seen.has(notes.join()) || Math.max(...notes) - Math.min(...notes) > 16) continue
    const shift = Math.min(80 - Math.max(...notes), Math.max(0, 60 - Math.min(...notes)))
    const normalized = notes.map((note) => note + shift)
    if (seen.has(normalized.join())) continue
    result.push({ notes: normalized, title: work.title })
    seen.add(normalized.join())
  }
  return result
}

// Persist pitches instead of list positions. An expansion or reordered pack
// must not silently mark a different phrase as already heard.
export function mistakeHistory(pack: number, previous: string[]) {
  const keys = new Map(practicePhrases(pack).map(({ notes }, i) => [notes.join(','), i]))
  return previous.flatMap((key) => {
    const index = keys.get(key)
    return index === undefined ? [] : [index]
  })
}

export type MistakeRound = {
  title: string
  phraseId: number
  reference: number[]
  players: { instrument: number; notes: number[] }[]
  answer: number
  changed: number
  beat: number
}
export function mistakeDeck(
  levels: Level[],
  random = Math.random,
  heard: number[] = [],
  pack = 0,
): MistakeRound[] {
  const available = practicePhrases(pack)
  return shuffled([...available.keys()], random)
    .sort((a, b) => recency(heard, a) - recency(heard, b))
    .slice(0, levels.length * 2)
    .map((phraseId, index) => {
      const { notes: phrase, title } = available[phraseId]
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
      return { phraseId, title, reference, players, changed, answer, beat: [0.46, 0.4, 0.34][level] }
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
