import { repertoire } from '../academy/repertoire'
import { carolTrack, countIn } from '../carols'
import { moreCarols } from '../music/christmas'
import { songs, type Song } from '../music/scores'
import type { Player } from '../village/players'
import { miniatures } from './miniatures'
import { lessons, type Lesson } from './lessons'
import { anthology } from './anthology'
import { readPhrase } from './phrase'

type Progress = Pick<Player, 'earned'>
// Keep the first five unlock thresholds. A sampler of five new tunes is
// available immediately. Each later discovery reveals up to five more.
const sampler = 5
const newPacks = Math.ceil(Math.max(0, anthology.length - sampler) / 5)
export const milestones = [0, 2, 4, 6, 8, ...Array.from({ length: newPacks }, (_, i) => 9 + i)]

export function collectionProgress({ earned }: Progress) {
  // Stars earned for repeating a skill do not move the goalposts. Either
  // exploring a new activity or finishing a new piece counts once.
  const count = Object.values(earned).filter((value) => value > 0).length
  const pack = milestones.filter((required) => count >= required).length
  return { count, pack, remaining: (milestones[pack] ?? count) - count }
}

function solo(song: Song) {
  const rate = song.bpm / 60
  const notes = song.melody!.map(({ time, duration, pitch }) => ({
    at: time * rate,
    beats: duration * rate,
    pitch,
  }))
  return { notes, bpm: song.bpm }
}

type Source = {
  title: string
  composer: string
  notes: { at: number; beats: number; pitch: number }[]
  bpm: number
  meter: number
  source: string
  recording?: { file: string; start: number }
  credit: 'orchestra' | 'carol' | 'school' | 'miniature' | 'anthology'
}

function source(id: string, start?: number): Source {
  const concert = songs.find((s) => s.id === id)
  const ensemble = concert ?? moreCarols.find((s) => s.id === id)
  if (ensemble) {
    return {
      title: ensemble.title[0],
      composer:
        id === 'wish' || id === 'halls' || id === 'tree'
          ? 'Traditional'
          : id === 'joycarol'
            ? 'Lowell Mason'
            : ensemble.composer,
      ...solo(ensemble),
      meter: ensemble.meter ?? 4,
      source: concert ? 'public/recordings/CREDITS.txt' : 'src/music/christmas.ts',
      recording: concert
        ? { file: '/recordings/' + id + '.mp3', start: start! }
        : { file: carolTrack(ensemble, true), start: countIn(ensemble) },
      credit: concert ? 'orchestra' : 'carol',
    }
  }
  const score = repertoire.find((piece) => piece.id === id)
  if (score)
    return {
      title: score.title[0],
      composer: 'Traditional',
      bpm: score.bpm,
      meter: score.meter,
      notes: score.notes,
      source: 'src/academy/repertoire.ts',
      credit: 'school',
    }
  const scorelet = miniatures[id as keyof typeof miniatures]
  if (!scorelet) throw new Error('Missing notation for ' + id)
  return { ...scorelet, meter: ['elise', 'lullaby', 'gymnopedie'].includes(id) ? 3 : 4, credit: 'miniature' }
}

export type Work = Lesson & Source & { total: number }

function resolve(entry: Lesson & Source): Work {
  const last = entry.notes[entry.notes.length - 1]
  return { ...entry, total: last.at + last.beats }
}

export const works = [
  ...lessons.map((lesson) => resolve({ ...lesson, ...source(lesson.id, lesson.start) })),
  ...anthology.map(({ tune, ...entry }, i) =>
    resolve({
      ...entry,
      pack: i < sampler ? 1 : 6 + Math.floor((i - sampler) / 5),
      credit: 'anthology',
      notes: readPhrase(entry.id, tune),
    }),
  ),
]

// Only append unlocked works to the visible shelf. A child who unlocks a
// new pack by listening to a sampler keeps the same song selected.
const byPack = [...works].sort((a, b) => a.pack - b.pack)
export function availableWorks(player: Progress) {
  const { pack } = collectionProgress(player)
  return byPack.filter((work) => work.pack <= pack)
}

export function melodyFor(work: Work) {
  const unit = 60 / work.bpm
  return work.notes.map((note) => ({
    at: note.at * unit,
    length: note.beats * unit,
    pitch: note.pitch,
  }))
}
