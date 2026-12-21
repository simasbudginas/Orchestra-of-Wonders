import { anthology } from '../catalog/anthology'
import { workTitle } from '../catalog/title'
import { availableWorks, type Work } from '../catalog/works'
import type { Player } from '../village/players'
import { scale } from './notes'
import { repertoire } from './repertoire'

type Score = (typeof repertoire)[number]
type Note = Work['notes'][number]
export type ConcertKey = number | `work-${string}`
export type ConcertPiece = Score & { key: ConcertKey }

// Existing classroom pieces keep their numbered award slots. Catalog awards
// use the work ID so adding a new item cannot reassign a child's stars.
export const classroom: ConcertPiece[] = repertoire.map((score, key) => ({ ...score, key }))

// Each chord is voiced for cello bass and two harp strings. Favour the most
// sustained pitches in a bar, with extra weight on the downbeat.
const chords = [
  [48, 55, 64],
  [43, 59, 62],
  [41, 57, 60],
  [45, 60, 64],
  [50, 57, 65],
  [52, 59, 67],
]
function harmony(bar: Note[]) {
  const match = (chord: number[]) =>
    bar.reduce(
      (sum, n, i) => sum + (chord.some((p) => p % 12 === n.pitch % 12) ? n.beats + (i === 0 ? 2 : 0) : 0),
      0,
    )
  return chords.reduce((best, chord) => (match(chord) > match(best) ? chord : best))
}

function transpose(notes: Note[]) {
  const bottom = Math.min(...notes.map((n) => n.pitch))
  const span = Math.max(...notes.map((n) => n.pitch)) - bottom
  if (!span || span > 12) return
  // Shift every note by the same amount. Never flatten individual chromatic
  // notes or fold a leap into the wrong octave to force it onto the keyboard.
  const destinations = [...scale, 72, 74, 76, 77, 79]
  for (const low of destinations) {
    if (low + span > 79) break
    const shift = low - bottom
    if (notes.every((n) => destinations.includes(n.pitch + shift))) return { shift, low }
  }
}

export function classroomExcerpt(
  { id, title, notes, bpm, meter }: Pick<Work, 'id' | 'title' | 'notes' | 'bpm' | 'meter'>,
  notation: string,
): ConcertPiece | undefined {
  if (meter !== 2 && meter !== 3 && meter !== 4) return
  // Use the bar boundaries in the compact score. The keyboard lesson accepts
  // only intact, rest-free bars for which the staff has accurate glyphs.
  const bars: Note[][] = []
  let cursor = 0
  for (const text of notation.split('|').filter((part) => part.trim())) {
    if (text.includes('z')) break
    const count = text.match(/[A-Ga-g]/g)?.length ?? 0
    const bar = notes.slice(cursor, cursor + count)
    cursor += count
    const beats = bar.reduce((sum, n) => sum + n.beats, 0)
    if (!bars.length && beats < meter && cursor === count) continue // pickup
    if (beats !== meter || !bar.every((n) => [0.5, 1, 1.5, 2, 3, 4].includes(n.beats))) break
    bars.push(bar)
    if (bars.length === 4) break
  }
  for (const length of [4, 2]) {
    if (bars.length < length) continue
    const excerpt = bars.slice(0, length).flat()
    if (excerpt.length < 5 || excerpt.length > 18) continue
    const voicing = transpose(excerpt)
    if (!voicing) continue
    const { shift, low } = voicing
    const cues: Score['notes'] = []
    const staves: Score['staves'] = []
    let total = 0
    for (const source of bars.slice(0, length)) {
      const bar = source.map((n) => ({ ...n, pitch: n.pitch + shift }))
      const chord = harmony(bar)
      const row = staves.at(-1)
      if (!row || row.notes.length + bar.length > 8)
        staves.push({ start: cues.length, notes: [], beats: [], barEnds: [] })
      const staff = staves.at(-1)!
      for (const [i, { pitch, beats }] of bar.entries()) {
        const end = i === bar.length - 1
        cues.push({ pitch, beats, at: total, chord, downbeat: i === 0, line: staves.length - 1, end })
        staff.notes.push(pitch)
        staff.beats.push(beats)
        if (end) staff.barEnds.push(staff.notes.length - 1)
        total += beats
      }
    }
    return {
      key: `work-${id}`,
      id,
      title: workTitle(title),
      bpm: Math.min(bpm, 82),
      meter,
      low,
      high: low + 12,
      total,
      notes: cues,
      staves,
    }
  }
}

export function concertExcerpts(player: Pick<Player, 'earned'>) {
  const unlocked = new Map(availableWorks(player).map((work) => [work.id, work]))
  return anthology
    .flatMap(({ id, tune }) => {
      const work = unlocked.get(id)
      if (!work || classroom.some((piece) => piece.id === id)) return []
      return classroomExcerpt(work, tune) ?? []
    })
    .sort((a, b) => a.notes.length - b.notes.length)
}
