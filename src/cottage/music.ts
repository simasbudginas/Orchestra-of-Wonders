import { availableWorks, melodyFor } from '../catalog/works'
import { fresh } from '../composer/library'
import type { Piece, Tone } from '../composer/theory'
import type { Lang } from '../save'
import { trailWorlds } from '../trail/melody'
import type { Player } from '../village/players'
import { melody, secretId, tempo } from '../village/secret'
import { stock } from './decor'
import type { SoloInstrument } from './house'

export type Note = { pitch: number; at: number; length: number; gain?: number }
export type Tune = {
  id: string
  title: string
  source: string
  kind: 'work' | 'piece' | 'discovery'
  edit?: string
  bpm?: number
  meter?: number
  piece?: Piece
  notes: Note[]
}

export function soloNotes(tones: Pick<Tone, 'pitch' | 'beats'>[], bpm: number): Note[] {
  const notes: Note[] = []
  let at = 0
  for (const tone of tones) {
    const length = (tone.beats * 60) / bpm
    if (tone.pitch !== null) {
      const gain = 'gain' in tone && typeof tone.gain === 'number' ? tone.gain : 0.88
      if (gain > 0) notes.push({ at, length, pitch: tone.pitch, gain })
    }
    at += length
  }
  return notes
}

export function makePiece(title: string, pitches: number[], instrument: SoloInstrument): Piece {
  const piece = fresh()
  piece.title = title
  piece.auto = false
  piece.tracks[0].instrument = stock[instrument].sound!
  piece.tracks[0].notes = pitches.map((pitch) => ({ pitch, beats: 1, gain: 0.82 }))
  return piece
}

export function pieceTune(piece: Piece, lang: Lang): Tune {
  // The keyboard preview needs one line. The ensemble also gets the complete score.
  const part = piece.tracks.find(
    ({ volume, notes }) => volume > 0 && notes.some((n) => n.pitch !== null && n.gain > 0),
  )
  return {
    id: 'song:' + piece.id,
    title: piece.title,
    source: ['Mano kūrinys', 'My piece'][lang],
    bpm: piece.tempo,
    piece,
    kind: 'piece',
    edit: piece.id,
    notes: soloNotes(part?.notes ?? [], piece.tempo),
  }
}

export function homeTunes(player: Pick<Player, 'earned'>, pieces: Piece[], lang: Lang): Tune[] {
  const tunes = pieces.map((piece) => pieceTune(piece, lang))
  for (const trailMelody of trailWorlds) {
    const id = 'trail:' + trailMelody.id
    if (!player.earned[id]) continue
    tunes.push({
      id,
      title: trailMelody.name[lang],
      kind: 'discovery',
      source: ['Rasos tako melodija', 'Trail discovery'][lang],
      bpm: trailMelody.bpm,
      notes: trailMelody.notes.map(({ pitch, at, beats }) => ({
        pitch,
        at: (at * 60) / trailMelody.bpm,
        length: (beats * 60) / trailMelody.bpm,
      })),
    })
  }
  if (Array.from({ length: 7 }, (_, i) => player.earned['note:' + i]).every((stars) => stars > 0)) {
    tunes.push({
      id: secretId,
      title: ['Slapta melodija', 'Secret melody'][lang],
      kind: 'discovery',
      source: ['Septynios slaptos natos', 'Seven hidden notes'][lang],
      edit: secretId,
      bpm: tempo,
      notes: soloNotes(melody, tempo),
    })
  }
  for (const work of availableWorks(player)) {
    tunes.push({
      id: 'work:' + work.id,
      title: work.title,
      source: work.composer === 'Traditional' ? ['Liaudies melodija', 'Traditional'][lang] : work.composer,
      kind: 'work',
      bpm: work.bpm,
      meter: work.meter,
      notes: melodyFor(work),
    })
  }
  return tunes
}

// Room defaults stay stable as new works and creations join the shelf.
export function selectedTune(tunes: Tune[], id: string, room: number) {
  return (
    tunes.find((tune) => tune.id === id) ?? tunes.filter((tune) => tune.kind === 'work')[room] ?? tunes[0]
  )
}

export function inRegister(notes: Note[], instrument: number) {
  if (instrument !== stock.violin.sound) return notes
  // Shift the whole phrase for the violin's open G string without altering intervals.
  const lowest = Math.min(...notes.map((n) => n.pitch))
  const shift = Math.max(0, Math.ceil((55 - lowest) / 12) * 12)
  return shift ? notes.map((n) => ({ ...n, pitch: n.pitch + shift })) : notes
}
