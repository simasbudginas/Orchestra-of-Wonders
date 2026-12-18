import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  changeKey,
  draftShelf,
  fresh,
  hasNotes,
  lengthOf,
  library,
  maxBeats,
  notation,
  readShelf,
  savePiece,
  segments,
  writeShelf,
  type Shelf,
} from '../src/composer/library'
import { arrange, type Tone } from '../src/composer/theory'

function tone(pitch: number | null, beats = 1): Tone {
  return { pitch, beats, gain: 0.78 }
}

describe('Composer library', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps unsaved changes separate from the last published version and from other players', () => {
    const stored = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored.get(key),
      setItem: (key: string, data: string) => stored.set(key, data),
    })
    const first = fresh()
    first.title = 'Naktis'
    first.tracks[0].notes = [tone(60)]
    const saved = savePiece(readShelf('one'), first)
    const change = { ...first, title: 'Mėnulio šviesa' }
    const editing = draftShelf(saved, change)
    expect(writeShelf('one', editing)).toBe(true)
    expect(library('two')).toEqual([])
    expect(library('one')).toEqual([first])
    expect(readShelf('one').drafts).toEqual([change])
    expect(draftShelf(editing, first).drafts).toEqual([])
    const second = { ...fresh(), title: 'Vakaras' }
    const next = savePiece(draftShelf(editing, second), change)
    expect(next).toEqual({ active: change.id, drafts: [second], saved: [change] })
    expect(draftShelf(next, fresh()).drafts).toEqual([second])
  })

  it('keeps valid works when storage contains malformed tracks or unsupported durations', () => {
    const good = fresh()
    good.tracks[2].notes = Array.from({ length: 128 }, () => tone(72, 0.5))
    expect(lengthOf(good.tracks[2].notes)).toBe(maxBeats)
    const invalid = [tone(60, 0.125), tone(85), tone(47), tone(null, 0)].map((note) => {
      const piece = fresh()
      piece.tracks[0].notes = [note]
      return piece
    })
    const tooLong = fresh()
    tooLong.tracks[0].notes = Array.from({ length: 17 }, () => tone(72, 4))
    const shelf: Shelf = {
      active: good.id,
      saved: [good, tooLong, ...invalid],
      drafts: [
        { ...good, tracks: [] },
        { ...good, chords: ['unknown'] },
      ],
    }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(shelf) })
    expect(readShelf('solo')).toEqual({ ...shelf, saved: [good], drafts: [] })
  })

  it('tolerates corrupted data and unavailable storage without reporting a successful save', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => '{',
      setItem: () => {
        throw new Error('Storage full')
      },
    })
    const shelf = readShelf('solo')
    expect(shelf).toEqual({ active: '', saved: [], drafts: [] })
    expect(writeShelf('solo', shelf)).toBe(false)
  })
})

describe('Composer notation', () => {
  it('changes the key of all parts and manual chords while preserving rests and octave bounds', () => {
    const piece = fresh()
    piece.tracks[0].notes = [tone(48), tone(null, 2)]
    piece.tracks[1].notes = [tone(84)]
    piece.tracks[2].notes = [tone(63)]
    piece.chords = ['C#m', '', 'Bb7', 'G']
    expect(hasNotes(piece)).toBe(true)
    const higher = changeKey(piece, 2)
    expect(higher.tracks.map((t) => t.notes.map((n) => n.pitch))).toEqual([[50, null], [74], [65]])
    expect(higher.chords).toEqual(['Ebm', '', 'C7', 'A'])
    expect(changeKey(piece, 11).tracks[0].notes[0].pitch).toBe(59)
    expect(piece.tracks[1].notes[0].pitch).toBe(84)
  })

  it('resets accidentals at bar lines and keeps low ledger notes on mixed staves', () => {
    const low = notation([tone(48)], false)
    expect(low.bass).toBe(true)
    const mixed = notation([tone(48), tone(66), tone(66, 2), tone(66), tone(65), tone(84)], false)
    expect(mixed.bass).toBe(false)
    expect(mixed.written[0]?.ledger).toEqual([60, 80, 100, 120])
    expect(mixed.written.slice(1, 5).map((n) => n?.sign)).toEqual(['sharp', '', 'sharp', 'natural'])
  })

  it('ties across bar lines without repeating the attack, including spans of 3½ beats', () => {
    const piece = fresh()
    piece.auto = false
    const notes = [tone(null, 0.5), tone(72, 4)]
    piece.tracks[0].notes = notes
    const tiles = segments(notes)
    expect(tiles.map((t) => [t.index, t.start, t.beats, t.tiedIn, t.tiedOut])).toEqual([
      [0, 0, 0.5, false, false],
      [1, 0.5, 3, false, true],
      [1, 3.5, 0.5, true, true],
      [1, 4, 0.5, true, false],
    ])
    expect(arrange(piece)).toHaveLength(1)
    expect(arrange(piece)[0].duration).toBeCloseTo((4 * 60) / piece.tempo)
  })
})
