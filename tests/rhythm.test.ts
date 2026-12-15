import { describe, expect, it } from 'vitest'
import { makeChart, scrollSpeed, medal, multiplier, RhythmJudge, windows } from '../src/rhythm'
import { songs } from '../src/music/scores'

const levels = [0, 1, 2] as const
const note = (time = 1, lanes = [0], hold = 0) => ({ time, lanes, hold })

describe('chart generation', () => {
  it.each(levels)('aligns all targets with the selected instrument on level %i', (level) => {
    for (const song of songs)
      for (const part of song.parts) {
        const chart = makeChart(song, part.id, level)
        expect(chart.length).toBeGreaterThan(10)
        expect(chart.some((n) => n.hold > 0)).toBe(level !== 0)
        expect(Math.max(...chart.map((n) => n.lanes.length))).toBe(level + 1)
        const times = new Set(part.notes.map((n) => n.time))
        expect(
          chart.every((n, i) => {
            if (!times.has(n.time) || n.time + n.hold >= song.duration) return false
            if (!n.lanes.every((v) => v >= 0 && v < level + 3) || new Set(n.lanes).size !== n.lanes.length)
              return false
            if (i === 0) return true
            const prev = chart[i - 1]
            return n.time - prev.time > Math.max(prev.hold + windows[level], 2 * windows[level])
          }),
        ).toBe(true)
        // A playthrough of every target, including complete holds and chords.
        const judge = new RhythmJudge(chart, level)
        for (const n of chart) {
          for (const lane of n.lanes) judge.press(lane, n.time)
          for (const lane of n.lanes) judge.release(lane, n.time + n.hold)
        }
        expect(judge.result()).toMatchObject({ accuracy: 100, combo: chart.length, medal: 3 })
      }
  })
})

describe('timing and scoring', () => {
  it.each(levels)('grades both edges and exact half windows on level %i', (level) => {
    const score = (fraction: number) => {
      const judge = new RhythmJudge([note()], level)
      judge.press(0, 1 + fraction * windows[level])
      judge.update(2)
      return judge.score
    }
    for (const sign of [-1, 1]) {
      expect(score(0.5 * sign)).toBe(100)
      expect(score(0.6 * sign)).toBe(70)
      expect(score(sign)).toBe(70)
      expect(score(1.001 * sign)).toBe(0)
    }
  })

  it('requires all chord keys and grades the least precise hit', () => {
    const judge = new RhythmJudge([note(1, [0, 1]), note(2, [1, 2, 4])], 2)
    judge.press(1, 0.94)
    judge.press(1, 0.96)
    expect(judge.score).toBe(0)
    judge.press(0, 1.01)
    expect(judge.score).toBe(70)
    judge.release(1, 1.1)
    judge.press(2, 1.99)
    judge.press(4, 2)
    judge.press(1, 2.09)
    expect(judge.result()).toEqual({ score: 70, accuracy: 35, combo: 1, medal: 0 })
    expect(judge.streak).toBe(0)
  })

  it('awards partial credit for releases and supports held keys after pausing', () => {
    const judge = new RhythmJudge([note(1, [1], 0.8), note(2, [0], 0.6)], 1)
    judge.press(1, 1)
    judge.release(1, 1.4)
    expect(judge.score).toBe(50)
    expect(judge.streak).toBe(0)
    judge.press(0, 2)
    judge.pause(2.2)
    judge.press(0, 2.21)
    judge.update(2.6)
    expect(judge.result()).toEqual({ score: 150, accuracy: 75, combo: 1, medal: 1 })
  })

  it.each(levels)('only triggers sound on accepted targets at level %i', (level) => {
    const chart = [note(), note(1.6), note(2.2, [0, 1]), note(3, [0], 0.45)]
    const judge = new RhythmJudge(chart, level)
    expect(judge.press(2, 1)).toBeUndefined()
    judge.update(1.6 + windows[level] + 0.01)
    expect(judge.press(1, 2.2)).toBeUndefined()
    expect(judge.press(0, 2.2)).toBe(chart[2])
    expect(judge.press(0, 2.2)).toBeUndefined()
    judge.release(0, 2.4)
    expect(judge.press(0, 3)).toBe(chart[3])
    expect(judge.holding).toBe(true)
  })

  it('gradually accelerates the track and adds targets without shifting the score', () => {
    expect([-1, 0, 5, 10, 11].map((t) => scrollSpeed(t, 10))).toEqual([1, 1, 1.3, 1.6, 1.6])
    const part = songs[0].parts[0]
    const notes = Array.from({ length: 400 }, (_, i) => ({ ...part.notes[0], time: i / 10 }))
    const song = { ...songs[0], bpm: 120, parts: [{ ...part, notes }], duration: 40 }
    for (const level of levels) {
      const chart = makeChart(song, part.id, level)
      expect(chart.filter((n) => n.time > 30).length).toBeGreaterThan(chart.filter((n) => n.time < 10).length)
      expect(chart.every((n) => notes.some((m) => m.time === n.time))).toBe(true)
    }
  })

  it('computes medals and streak multipliers without inflating accuracy', () => {
    expect([59.9, 60, 79.9, 80, 94.9, 95].map(medal)).toEqual([0, 1, 1, 2, 2, 3])
    expect([9, 10, 24, 25, 49, 50].map(multiplier)).toEqual([1, 2, 2, 3, 3, 4])
    const judge = new RhythmJudge(
      Array.from({ length: 51 }, (_, i) => note(i)),
      0,
    )
    for (let i = 0; i < 50; i++) {
      judge.press(0, i)
      judge.release(0, i + 0.1)
    }
    judge.update(51)
    expect(judge.result()).toEqual({ score: 11800, accuracy: 5000 / 51, combo: 50, medal: 3 })
    expect(judge.streak).toBe(0)
  })
})
