import { describe, expect, it } from 'vitest'
import { noteAt, repertoire } from '../src/academy/repertoire'

describe('academy concert scores', () => {
  it.each(repertoire)('fits the keyboard, score and meter of $title.0', (score) => {
    const { staves, notes, meter, low, high } = score
    expect(staves.flatMap((row) => row.notes)).toEqual(notes.map((n) => n.pitch))
    expect(staves.every((row) => row.notes.length <= 8)).toBe(true)
    let at = 0
    const bars: number[] = []
    let measure = 0
    for (const cue of notes) {
      expect(cue.at).toBe(at)
      expect(cue.pitch).toBeGreaterThanOrEqual(low)
      expect(cue.pitch).toBeLessThanOrEqual(high)
      expect(cue.chord).toHaveLength(3)
      expect([0.5, 1, 1.5, 2, 3, 4]).toContain(cue.beats)
      at += cue.beats
      measure += cue.beats
      if (cue.end) {
        bars.push(measure)
        measure = 0
      }
    }
    expect(at).toBe(score.total)
    if (bars[0] < meter) expect(bars.shift()! + bars.pop()!).toBe(meter)
    expect(bars.every((value) => value === meter)).toBe(true)
  })
  it('keeps demo notes at their written times and allows slightly early attacks in concert', () => {
    for (const { notes } of repertoire) {
      notes.forEach(({ at }, i) => {
        expect(noteAt(notes, at)).toBe(i)
        if (i > 0) {
          expect(noteAt(notes, at - 0.1, 0)).toBe(i - 1)
          expect(noteAt(notes, at - 0.1)).toBe(i)
          expect(noteAt(notes, at - 0.2)).toBe(i - 1)
        }
      })
    }
  })
})
