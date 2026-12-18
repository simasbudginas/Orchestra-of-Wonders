import { describe, it, expect } from 'vitest'
import { midi, wave } from '../src/composer/exports'
import { arrange, beatsOf, scaleFor, harmony, chordOptions, moods, type Piece } from '../src/composer/theory'

function score(): Piece {
  return {
    id: 'test',
    title: 'Žvaigždė',
    tempo: 120,
    key: 0,
    mood: 0,
    auto: true,
    chords: [],
    tracks: [
      {
        instrument: 25,
        volume: 0.8,
        notes: [
          { pitch: 60, gain: 0.75, beats: 4 },
          { pitch: 67, gain: 0.75, beats: 4 },
          { pitch: 60, gain: 0.75, beats: 4 },
        ],
      },
      {
        instrument: 0,
        volume: 0.8,
        notes: [
          { pitch: null, gain: 0, beats: 1.5 },
          { pitch: 64, gain: 1, beats: 3 },
        ],
      },
      { instrument: 5, volume: 0, notes: [{ pitch: 61, gain: 1, beats: 1 }] },
    ],
  }
}
describe('Composer arrangement', () => {
  it('retains the manual parts, rests, timing and dynamics of overlapping tracks', () => {
    const piece = score()
    piece.auto = false
    const result = arrange(piece)
    expect(beatsOf(piece)).toBe(12)
    expect(result.map((n) => [n.pitch, n.track, n.index, n.time, n.duration])).toEqual([
      [60, 0, 0, 0, 2],
      [64, 1, 1, 0.75, 1.5],
      [67, 0, 1, 2, 2],
      [60, 0, 2, 4, 2],
    ])
    expect(result[0].gain).toBeCloseTo(0.6)
    expect(result[1].gain).toBeCloseTo(0.8)
    piece.tempo = 60
    expect(arrange(piece).map((n) => n.time)).toEqual([0, 1.5, 4, 8])
  })
  it('chooses a tonic and dominant cadence, preserving manual chord overrides', () => {
    const piece = score()
    // The second part holds E into bar two. A G triad avoids a semitone
    // clash with the F of G7 until the accompaniment releases its E earlier.
    expect(harmony(piece)).toEqual(['C', 'G', 'C'])
    piece.tracks[1].notes[1].beats = 2
    expect(harmony(piece)).toEqual(['C', 'G7', 'C'])
    piece.chords = ['', 'F']
    expect(harmony(piece)[1]).toBe('F')
    expect(arrange(piece).find((e) => e.track === 4 && e.index === 1)?.pitch).toBe(41)
  })
  it('covers four moods and every key with bounded, ordered notes', () => {
    const piece = score()
    piece.tracks[0].notes[2].beats = 0.5
    for (let i = 0; i < 12; i++) {
      piece.key = i
      const parts = new Set()
      for (let m = 0; m < moods.length; m++) {
        piece.mood = m
        expect(scaleFor(i, m).at(-1)).toBe(i + 72)
        expect(scaleFor(i, m)[2]).toBe(i + (m === 1 || m === 2 ? 63 : 64))
        expect(harmony(piece).every((c) => chordOptions.includes(c))).toBe(true)
        const events = arrange(piece)
        parts.add(JSON.stringify(events.filter((e) => e.track === 3).map((e) => [e.time, e.duration])))
        expect(
          events.every(
            (e, j) =>
              e.time >= (events[j - 1]?.time ?? 0) &&
              e.duration > 0 &&
              e.time + e.duration <= 4.25 &&
              e.gain > 0 &&
              e.pitch >= 36 &&
              e.pitch <= 84,
          ),
        ).toBe(true)
      }
      expect(parts.size).toBe(4)
    }
  })
  it('does not make the orchestra play by itself for empty or silent tracks', () => {
    const piece = score()
    piece.tracks.forEach((t) => (t.volume = 0))
    expect(arrange(piece)).toEqual([])
    piece.tracks = []
    expect(arrange(piece)).toEqual([])
    expect(harmony(piece)).toEqual([])
  })
})
describe('Composer export files', () => {
  it('creates a type 1 MIDI file with UTF-8 title, tempo and per-player tracks', () => {
    const bytes = Buffer.from(midi(score()))
    expect(bytes.toString('ascii', 0, 4)).toBe('MThd')
    expect(bytes.readUInt16BE(8)).toBe(1)
    expect(bytes.readUInt16BE(10)).toBe(5)
    expect(bytes.readUInt16BE(12)).toBe(480)
    expect(bytes.includes('Žvaigždė')).toBe(true)
    expect(bytes.includes(Buffer.from([0xff, 0x51, 3, 7, 0xa1, 0x20]))).toBe(true)
    let pos = 14
    for (let i = 0; i < 5; i++) {
      expect(bytes.toString('ascii', pos, pos + 4)).toBe('MTrk')
      pos += 8 + bytes.readUInt32BE(pos + 4)
      expect([...bytes.subarray(pos - 3, pos)]).toEqual([255, 47, 0])
    }
    expect(pos).toBe(bytes.length)
  })
  it('interleaves the stereo wave channels without clipping', () => {
    const audio = Buffer.from(wave(new Float32Array([0, 2, -1]), new Float32Array([1, -1, 0])))
    expect(audio.toString('ascii', 0, 4)).toBe('RIFF')
    expect(audio.readUInt32LE(4)).toBe(audio.length - 8)
    expect(audio.readUInt16LE(22)).toBe(2)
    expect(audio.readUInt32LE(24)).toBe(48000)
    expect(audio.readUInt32LE(40)).toBe(12)
    expect(audio.readInt16LE(44)).toBe(0)
    expect(audio.readInt16LE(48)).toBeCloseTo(0.975 * 32767, 0)
    expect(audio.readInt16LE(46)).toBe(-audio.readInt16LE(52))
  })
})
