import { it, expect, describe } from 'vitest'
import { carols, lyrics, lineAt } from '../src/karaoke'

describe('sing-along scores', () => {
  it('includes both Christmas songs', () => {
    expect(carols.map((s) => s.id)).toEqual(['bells', 'wish'])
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
