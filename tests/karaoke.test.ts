import { readFileSync } from 'node:fs'
import { it, expect, describe } from 'vitest'
import { carols, lyrics, lineAt, carolTrack, countIn } from '../src/carols'

describe('sing-along scores', () => {
  it('includes both Christmas songs', () => {
    expect(carols.map((s) => s.id)).toEqual(['bells', 'wish'])
  })
  it.each(carols)('includes synchronized guided and backing mixes of $id', (song) => {
    const mixes = [true, false].map((guide) => readFileSync('public' + carolTrack(song, guide)))
    const duration = song.duration + countIn(song)
    expect(countIn(song)).toBeCloseTo((6 * 60) / song.bpm)
    expect(mixes[0].equals(mixes[1])).toBe(false)
    // The generation script writes 48 kHz MPEG-1 Layer III. Inspect the
    // Info header to catch truncated assets and count-in / score drift.
    const counts = mixes.map((mix) => {
      const header = mix.indexOf('Info')
      expect(header).toBeGreaterThan(0)
      const frames = mix.readUInt32BE(header + 8)
      const bytes = mix.readUInt32BE(header + 12)
      expect(bytes).toBeLessThanOrEqual(mix.byteLength)
      expect(Math.abs((frames * 1152) / 48000 - duration)).toBeLessThan(0.06)
      return frames
    })
    expect(counts[0]).toBe(counts[1])
  })

  for (const song of carols)
    for (const lang of [0, 1] as const) {
      it(
        'synchronizes every ' + ['Lithuanian', 'English'][lang] + ' syllable of ' + song.id + ' to the lead',
        () => {
          const lines = lyrics(song, lang)
          expect(lines.flatMap((l) => l.syllables.map((s) => s.start))).toEqual(
            song.melody?.map((m) => m.time),
          )
          expect(lines.length).toBe(song.id === 'bells' ? 16 : 24)
          expect(lines.map((l) => l.syllables.length)).toEqual(
            Array.from({ length: song.id === 'bells' ? 2 : 3 }, () =>
              song.id === 'bells' ? [6, 5, 7, 8, 6, 5, 7, 7] : [8, 8, 8, 6, 5, 5, 6, 6],
            ).flat(),
          )
          expect(lineAt(lines, -3)).toBe(0)
          for (const [i, line] of lines.entries()) {
            expect(lineAt(lines, line.start)).toBe(i)
            expect(lineAt(lines, line.start - 0.01)).toBe(Math.max(0, i - 1))
          }
          expect(lineAt(lines, song.duration)).toBe(lines.length - 1)
        },
      )
    }
})
