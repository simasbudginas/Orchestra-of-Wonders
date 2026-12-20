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

import {
  sanitizePractice,
  lessonTempos,
  lessonSizes,
  lessonChart,
  practiceScore,
  finishLesson,
} from '../src/rhythm'

describe('Introductory lane practice', () => {
  it('fits a slow, sparse, forgiving single input before adding new lanes', () => {
    for (const step of lessonSizes.keys()) {
      for (const tempo of lessonTempos.keys()) {
        let p = sanitizePractice({ step, tempo })
        for (let turn = 0; turn < 8; turn++) {
          const song = practiceScore(p)
          const chart = lessonChart(song, step)
          expect(chart).toHaveLength(lessonSizes[step])
          expect(new Set(chart.flatMap((note) => note.lanes)).size).toBe(step + 1)
          const judge = new RhythmJudge(chart, 0, step)
          expect(judge.lanes).toBe(step + 1)
          chart.forEach((note, i) => {
            expect(note.time).toBe(song.parts[0].notes[i].time)
            expect(note.lanes).toHaveLength(1)
            expect(note.hold).toBe(0)
            if (i) expect(note.time - chart[i - 1].time).toBeGreaterThan(1.3)
            judge.press(note.lanes[0], note.time + 0.29)
            judge.release(note.lanes[0], note.time + 0.4)
          })
          expect(judge.result().combo).toBe(chart.length)
          p = finishLesson(p, judge.result())
        }
        expect(p).toMatchObject({ step, tempo })
        expect(p.streak[step * 3 + tempo]).toBe(2)
        expect(sanitizePractice(JSON.parse(JSON.stringify(p)))).toEqual(p)
      }
    }
  })

  it('starts on the first player even after an odd number of solo rounds', () => {
    const score = { score: 400, combo: 4, accuracy: 100, medal: 3 } as const
    const solo = finishLesson(sanitizePractice({}), score)
    const pair = { ...solo, turns: true }
    const first = finishLesson(pair, score)
    const second = finishLesson(first, score)
    expect(solo.teamTurns[0]).toBe(0)
    expect(first.teamTurns[0]).toBe(1)
    expect(practiceScore(pair)).toEqual(practiceScore(first))
    expect(practiceScore(second)).not.toEqual(practiceScore(first))
    expect(second.points).toBe(1200)
  })

  it('offers the same music to both partners and protects results on replay', () => {
    const p = sanitizePractice({ turns: true, rounds: ['8'], step: 7, tempo: 1.5 })
    const first = finishLesson(p, { score: 400, combo: 4, accuracy: 100, medal: 3 })
    expect(practiceScore(p)).toEqual(practiceScore(first))
    const second = finishLesson(first, { score: 0, combo: 0, accuracy: 0, medal: 0 })
    expect(practiceScore(first)).not.toEqual(practiceScore(second))
    expect(second.best[0]).toBe(400)
    expect(second.streak[0]).toBe(0)
    expect(second.points).toBe(400)
  })
})

import { addRound, keepRun, nextStop, resumeStop, type TourStop } from '../src/rhythm'

describe('Rhythm personal tours', () => {
  const perfect = { score: 400, combo: 4, accuracy: 100, medal: 3 } as const
  it('carries solo points across lanes and reloads, unaffected by shared turns', () => {
    const first = finishLesson(sanitizePractice({}), perfect)
    const pair = finishLesson({ ...first, turns: true }, perfect)
    expect(first.solo).toEqual({ points: 400, rounds: 1 })
    expect(pair.solo).toEqual(first.solo)
    const restored = sanitizePractice(JSON.parse(JSON.stringify(pair)))
    const second = finishLesson({ ...restored, step: 1, turns: false }, { ...perfect, accuracy: 50 })
    expect(second.solo).toEqual({ points: 800, rounds: 2 })
    expect(keepRun({ ...perfect, accuracy: 49.9 })).toBe(false)
    const end = { score: 70, combo: 1, accuracy: 17.5, medal: 0 } as const
    expect(addRound(second.solo, end)).toEqual({ points: 870, rounds: 3 })
    const fresh = finishLesson(second, end)
    expect(fresh.solo).toBeUndefined()
    expect(fresh.points).toBe(1270)
    expect(fresh.best[0]).toBe(400)
  })

  it('visits every song and part without forcing a difficulty increase', () => {
    let stop: TourStop = { index: 4, id: songs[4].parts[2].id, difficulty: 1 }
    const visited = new Set<string>()
    const length = songs.flatMap((s) => s.parts).length
    for (let i = 1; i <= length; i++) {
      visited.add(songs[stop.index].id + ':' + stop.id)
      stop = nextStop(songs, stop, i)
      expect(stop.difficulty).toBe(1)
      const tour = { ...stop, rounds: i, points: 1000 * i, song: songs[stop.index].id }
      expect(resumeStop(songs, sanitizePractice({ tour }).tour)).toEqual(stop)
    }
    expect(visited.size).toBe(length)
    expect(stop).toEqual({ index: 4, id: songs[4].parts[2].id, difficulty: 1 })
  })

  it('ignores malformed checkpoints and removed instruments', () => {
    const tour = { song: songs[0].id, id: 1000, difficulty: 0, rounds: 12, points: 900 }
    expect(resumeStop(songs, sanitizePractice({ tour }).tour)).toBeUndefined()
    expect(sanitizePractice({ tour: { ...tour, difficulty: 3 } }).tour).toBeUndefined()
    expect(sanitizePractice({ solo: { rounds: -1, points: 500 } }).solo).toBeUndefined()
  })

  it('varies the two-lane response and leaves room for a breath', () => {
    let book = sanitizePractice({ step: 1 })
    const patterns = new Set<string>()
    for (let i = 0; i < 4; i++) {
      const song = practiceScore(book)
      const chart = lessonChart(song, 1)
      patterns.add(chart.flatMap((n) => n.lanes).join(''))
      expect(chart.some((n, i) => i > 0 && n.time - chart[i - 1].time > 2)).toBe(i >= 2)
      expect(chart.at(-1)!.time + 1).toBeLessThan(song.duration)
      book = finishLesson(book, perfect)
    }
    expect(patterns.size).toBe(4)
  })
})
