import { melody, tempo } from '../village/secret'
import { spell } from '../academy/notation'
import { chordOptions, type Piece, type Tone } from './theory'

export const players = [25, 0, 5, 4, 2, 7, 9, 12, 26]
export const maxBeats = 64

export function fresh(): Piece {
  return {
    id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10),
    title: '',
    mood: 0,
    tempo: 108,
    key: 0,
    auto: true,
    chords: [],
    tracks: [25, 0, 5].map((instrument) => ({ instrument, notes: [], volume: 0.85 })),
  }
}

export function secretPiece(title: string): Piece {
  const piece = fresh()
  const notes = melody.map(({ pitch, beats }) => ({ pitch, beats, gain: 0.78 }))
  piece.tracks[0] = { instrument: 26, volume: 0.9, notes }
  return { ...piece, title, mood: 3, tempo, chords: ['C', 'F', 'G7', 'C'] }
}

export function lengthOf(notes: Tone[]) {
  return notes.reduce((beats, n) => beats + n.beats, 0)
}

export function hasNotes(piece: Piece) {
  return piece.tracks.some((track) => track.notes.some((n) => n.pitch !== null))
}

export function valid(piece: Piece) {
  return (
    piece &&
    typeof piece.id === 'string' &&
    typeof piece.title === 'string' &&
    Number.isInteger(piece.mood) &&
    piece.mood >= 0 &&
    piece.mood <= 3 &&
    Number.isInteger(piece.key) &&
    piece.key >= 0 &&
    piece.key <= 11 &&
    typeof piece.auto === 'boolean' &&
    Number.isInteger(piece.tempo) &&
    piece.tempo >= 48 &&
    piece.tempo <= 180 &&
    Array.isArray(piece.chords) &&
    piece.chords.length <= 16 &&
    piece.chords.every((c) => chordOptions.includes(c)) &&
    Array.isArray(piece.tracks) &&
    piece.tracks.length === 3 &&
    piece.tracks.every(
      (track) =>
        track &&
        players.includes(track.instrument) &&
        Number.isFinite(track.volume) &&
        track.volume >= 0 &&
        track.volume <= 1 &&
        Array.isArray(track.notes) &&
        track.notes.length <= 128 &&
        track.notes.every(
          (n) =>
            n &&
            (n.pitch === null || (Number.isInteger(n.pitch) && n.pitch >= 48 && n.pitch <= 84)) &&
            [0.5, 1, 1.5, 2, 3, 4].includes(n.beats) &&
            Number.isFinite(n.gain) &&
            n.gain >= 0 &&
            n.gain <= 1,
        ) &&
        lengthOf(track.notes) <= maxBeats,
    )
  )
}

export type Shelf = { saved: Piece[]; drafts: Piece[]; active: string }
const storageKey = (id: string) => 'wonders.v1.composer.' + id

export function readShelf(playerId: string): Shelf {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey(playerId)) || '{}')
    const saved: Piece[] = Array.isArray(data.saved) ? data.saved.filter(valid) : []
    const drafts: Piece[] = Array.isArray(data.drafts) ? data.drafts.filter(valid) : []
    return { saved, drafts, active: typeof data.active === 'string' ? data.active : '' }
  } catch {
    return { saved: [], drafts: [], active: '' }
  }
}
export function writeShelf(playerId: string, shelf: Shelf) {
  try {
    localStorage.setItem(storageKey(playerId), JSON.stringify(shelf))
    return true
  } catch {
    return false
  }
}

export const library = (playerId: string) => readShelf(playerId).saved

// Keep drafts separate from the published library so experiments never overwrite a concert piece.
export function draftShelf(shelf: Shelf, piece: Piece): Shelf {
  const { saved, drafts } = shelf
  const original = saved.find((item) => item.id === piece.id)
  const modified = original
    ? JSON.stringify(original) !== JSON.stringify(piece)
    : piece.tracks.some((track) => track.notes.length) || !!piece.title
  return {
    saved,
    active: piece.id,
    drafts: [...(modified ? [piece] : []), ...drafts.filter((item) => item.id !== piece.id)],
  }
}

export function savePiece(shelf: Shelf, piece: Piece): Shelf {
  return {
    active: piece.id,
    saved: [piece, ...shelf.saved.filter((item) => item.id !== piece.id)],
    drafts: shelf.drafts.filter((item) => item.id !== piece.id),
  }
}

export function changeKey(piece: Piece, key: number): Piece {
  // Shortest signed interval, octave-folding only the notes outside the keyboard.
  const shift = ((key - piece.key + 18) % 12) - 6
  const roots = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
  const chords = piece.chords.map((chord) =>
    chord.replace(/^[A-G][b#]?/, (root) => roots[(roots.indexOf(root) + shift + 12) % 12]),
  )
  return {
    ...piece,
    key,
    chords,
    tracks: piece.tracks.map((track) => ({
      ...track,
      notes: track.notes.map((n) => {
        if (n.pitch === null) return n
        const pitch = n.pitch + shift
        return { ...n, pitch: pitch < 48 ? pitch + 12 : pitch > 84 ? pitch - 12 : pitch }
      }),
    })),
  }
}

// Split values crossing a bar line only for notation. An attack remains one
// editable note and one sustained sound even when it occupies two measures.
export function segments(notes: Tone[]) {
  const tiles: {
    index: number
    pitch: number | null
    beats: number
    start: number
    tiedIn: boolean
    tiedOut: boolean
  }[] = []
  let start = 0
  notes.forEach((note, index) => {
    let rest = note.beats
    while (rest > 0) {
      const space = Math.min(4 - (start % 4), rest)
      const beats = space === 3.5 ? 3 : space === 2.5 ? 2 : space
      tiles.push({ index, pitch: note.pitch, beats, start, tiedIn: rest < note.beats, tiedOut: rest > beats })
      start += beats
      rest -= beats
    }
  })
  return tiles
}
export function flatKey(piece: Piece) {
  return [3, 5, 8, 10].includes(piece.key) || ([1, 2].includes(piece.mood) && [0, 2, 7].includes(piece.key))
}

// Use one clef and the same accidental resets for the editor and printed score.
export function notation(notes: Tone[], flats: boolean) {
  const tiles = segments(notes)
  const boundaries = tiles.flatMap((tile, i) => ((tile.start + tile.beats) % 4 === 0 ? [i] : []))
  const pitches = notes.flatMap((note) => (note.pitch === null ? [] : [note.pitch]))
  const bass = Math.min(...pitches) < 55 && Math.max(...pitches) < 66
  const written = spell(
    tiles.map((tile) => tile.pitch),
    bass ? 'bass' : 'treble',
    flats,
    boundaries,
  )
  return { tiles, boundaries, bass, written }
}
