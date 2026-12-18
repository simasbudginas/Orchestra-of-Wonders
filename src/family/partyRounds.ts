import { repertoire } from '../academy/repertoire'
import { carolTrack, countIn } from '../carols'
import { moreCarols } from '../music/christmas'
import { songs } from '../music/scores'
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

export const collections = [
  ['Visi', 'Mix'],
  ['Orkestras', 'Orchestra'],
  ['Dainelės', 'Little tunes'],
] as const

// Jingle Bells, Ode to Joy and Happy Birthday already have orchestral
// recordings. Keep one identity per tune across both listening games.
type Title = [string, string]
export type GuessSong = {
  id: string
  title: Title
  art: string
} & (
  | { kind: 'recording'; file: string; start: number; composer: string }
  | { kind: 'melody'; score: (typeof repertoire)[number] }
)
const orchestra: GuessSong[] = [
  ...songs.map((song) => ({
    id: song.id,
    title: song.title,
    art: song.id,
    kind: 'recording' as const,
    file: '/recordings/' + song.id + '.mp3',
    start: cue[song.id],
    composer: song.composer,
  })),
  ...moreCarols.map((song) => ({
    id: song.id,
    title: song.title,
    art: song.id,
    kind: 'recording' as const,
    file: carolTrack(song, true),
    start: countIn(song),
    composer: song.composer,
  })),
]
const pictures: Record<string, string> = {
  'Žiba žiba žvaigždelė': 'night',
  'Du gaideliai': 'spring',
  'Keturinė polka': 'cancan',
  'Šiaudų batai': 'joy',
  'Plaukė žąselė': 'wish',
  'Ant kalno gluosnys': 'tree',
  'Karštos bandelės': 'halls',
  'Brolis Jokūbas': 'bells',
  'Merės ėriukas': 'fairy',
  'Londono tiltas': 'king',
  'Irkluok lengvai': 'tell',
}
const nursery: GuessSong[] = repertoire
  .filter((score) => !orchestra.some((song) => song.title[0] === score.title[0]))
  .map((score) => ({
    id: score.title[0],
    title: score.title,
    kind: 'melody',
    art: pictures[score.title[0]],
    score,
  }))

export const guessSongs = [...orchestra, ...nursery]
export type GuessRound = {
  song: GuessSong
  choices: GuessSong[]
  seconds: number
  answer: number
  instrument: number
}

export function guessDeck(levels: Level[], random = Math.random, collection = 0): GuessRound[] {
  const decks = [shuffled(orchestra, random), shuffled(nursery, random)]
  const first = random() < 0.5 ? 0 : 1
  const rounds = levels.length === 1 ? 4 : 2
  // Each child gets the same number of recordings and acoustic solo
  // passages. Every choice in a question shares one sound and clip length.
  return Array.from({ length: levels.length * rounds }, (_, index) => {
    const level = levels[index % levels.length]
    const lap = Math.floor(index / levels.length)
    const group = collection ? collection - 1 : (lap + first) % 2
    const song = decks[group].pop()!
    const pool = group ? nursery : orchestra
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
