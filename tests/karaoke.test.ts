import { readFileSync, statSync } from 'node:fs'
import { it, expect, describe } from 'vitest'
import { carols, lyrics, lineAt, carolTrack, countIn } from '../src/carols'

// Score attacks per line, including notes that extend an earlier syllable.
const repeat = (times: number, lines: number[]) => Array.from({ length: times }, () => lines).flat()
const phrases: Record<string, number[]> = {
  bells: repeat(2, [6, 5, 7, 8, 6, 5, 7, 7]),
  wish: repeat(3, [8, 8, 8, 6, 5, 5, 6, 6]),
  silent: [4, 4, 3, 3, 9, 9, 7, 7],
  halls: repeat(8, [8, 9]),
  tree: repeat(2, [8, 7, 8, 7, 8, 8, 8, 7]),
  joycarol: repeat(3, [8, 6, 8, 8, 8, 10]),
  snowflake: [4, 3, 5, 3, 4, 3, 3, 3],
  lantern: [4, 3, 3, 3, 4, 3, 4, 3],
}

// Zero-based melody indices that continue a syllable rather than start one.
// The two translations can sing a line differently but must enter together.
const holds: Record<string, number[][]> = {
  silent: [
    [38, 45],
    [1, 5, 17, 38, 45],
    [1, 38, 45],
  ],
  joycarol: [
    [28, 29, 36, 37, 47, 76, 77, 84, 85, 124, 125, 132, 133],
    [28, 29, 36, 37, 76, 77, 84, 85, 90, 95, 124, 125, 132, 133, 143],
  ],
}

describe('sing-along scores', () => {
  it('offers eight illustrated winter songs in their original singing languages', () => {
    expect(carols.map((s) => s.id)).toEqual(Object.keys(phrases))
    expect(carols.map((s) => s.versions[s.original].code)).toEqual([
      'en',
      'en',
      'de',
      'en',
      'de',
      'en',
      'lt',
      'en',
    ])
    for (const song of carols)
      expect(statSync('public/worlds/' + song.art + '.webp').size).toBeGreaterThan(5000)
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
    for (const { lang, rights, credit } of song.versions) {
      it(
        'synchronizes every ' +
          ['Lithuanian', 'English', 'German'][lang] +
          ' syllable of ' +
          song.id +
          ' to the lead',
        () => {
          expect(credit.length).toBeGreaterThan(0)
          expect(['project-lyrics', 'public-domain']).toContain(rights)
          const lines = lyrics(song, lang)
          const melody = song.melody!
          const held = new Set(holds[song.id]?.[lang])
          expect(lines.flatMap((l) => l.syllables.map((s) => s.start))).toEqual(
            melody.filter((_, i) => !held.has(i)).map((m) => m.time),
          )
          expect(lines.length).toBe(phrases[song.id].length)
          expect(lineAt(lines, -3)).toBe(0)
          let note = 0
          for (const [i, line] of lines.entries()) {
            expect(line.start).toBe(melody[note].time)
            expect(line.text).not.toMatch(/[~-]|^ | $|  /)
            expect(line.syllables.every((s) => s.text.trim().length > 0)).toBe(true)
            expect(lineAt(lines, line.start)).toBe(i)
            expect(lineAt(lines, line.start - 0.01)).toBe(Math.max(0, i - 1))
            note += phrases[song.id][i]
          }
          expect(note).toBe(melody.length)
          expect(lineAt(lines, song.duration)).toBe(lines.length - 1)
        },
      )
    }
})
