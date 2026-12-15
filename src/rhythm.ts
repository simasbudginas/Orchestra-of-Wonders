import type { Song } from './music'

export type Difficulty = 0 | 1 | 2
export type Note = { time: number; lanes: number[]; hold: number }
export type Result = { score: number; accuracy: number; combo: number; medal: 0 | 1 | 2 | 3 }
export const chartVersion = 2
export const windows = [0.18, 0.12, 0.085] as const
const epsilon = 0.000001

function progression(time: number, duration: number) {
  const x = Math.min(1, Math.max(0, time / duration))
  return x * x * (3 - 2 * x)
}

// A visual multiplier only. Targets and the orchestra stay on the score's clock.
export function scrollSpeed(time: number, duration: number) {
  return 1 + 0.6 * progression(time, duration)
}

/** Derive every target time from this part's own attacks, including offbeats.
 * Sustains use a clear stretch of the lane and finish before the next window. */
export function makeChart(song: Song, id: number, level: Difficulty): Note[] {
  const part = song.parts.find((p) => p.id === id)
  if (!part?.notes.length) throw new Error('Empty rhythm part')
  const count = level + 3
  const beat = 60 / song.bpm
  const firstGap = [1.65, 1, 0.65][level]
  const lastGap = [0.78, 0.44, 0.22][level]
  const notes = [...part.notes].sort((a, b) => a.time - b.time || b.pitch - a.pitch)
  const chart: Note[] = []
  let earliest = 0,
    lane = 0,
    pitch = notes[0].pitch
  let nextHold = 5,
    nextChord = 3,
    chords = 0

  for (let i = 0; i < notes.length; i++) {
    const n = notes[i]
    if (n.time < earliest - epsilon || n.time > song.duration - 0.35) continue
    const index = chart.length
    if (index) {
      // Follow melodic direction. For repeated pitches walk between adjacent lanes.
      const step = Math.sign(n.pitch - pitch) || (Math.floor(index / count) % 2 ? -1 : 1)
      lane = lane + step >= count || lane + step < 0 ? lane - step : lane + step
    }
    pitch = n.pitch
    const lanes = [lane]
    let hold = 0
    if (level && index >= nextHold && n.time < song.duration - 1.5) {
      // For short percussion attacks, a sustain represents a roll over the
      // following pulse. This also keeps monophonic percussion charts playable.
      hold = Math.min(1.05, Math.max(0.42, beat, n.duration * 0.9))
      nextHold = index + (level === 1 ? 10 : 8)
    } else if (level && index >= nextChord) {
      lanes.push((lane + 2) % count)
      if (level === 2 && ++chords % 3 === 0) lanes.push((lane + 3) % count)
      nextChord = index + (level === 1 ? 8 : 5)
    }
    chart.push({ time: n.time, lanes, hold })
    const gap = beat * (firstGap + (lastGap - firstGap) * progression(n.time, song.duration))
    earliest = n.time + Math.max(gap, 2 * windows[level] + 0.02, hold + windows[level] + 0.08)
  }
  return chart
}

export function multiplier(streak: number) {
  return streak >= 50 ? 4 : streak >= 25 ? 3 : streak >= 10 ? 2 : 1
}

export function medal(accuracy: number): Result['medal'] {
  return accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : accuracy >= 60 ? 1 : 0
}

type Feedback = { time: number; lanes: number[]; kind: 'perfect' | 'good' | 'miss' | 'hold' }

/** Inputs and update() receive the same calibrated transport time in seconds.
 * Each note (or complete chord) is counted once. No animation timers or audio
 * dependencies are needed in this class. */
export class RhythmJudge {
  readonly chart: Note[]
  readonly level: Difficulty
  readonly window: number
  readonly down = new Set<number>()
  index = 0
  score = 0
  streak = 0
  feedback?: Feedback
  holding = false
  private base = 0
  private longest = 0
  private chord = new Map<number, number>()
  private hit = 0
  private graceUntil = -Infinity

  constructor(chart: Note[], level: Difficulty) {
    this.chart = chart
    this.level = level
    this.window = windows[level]
  }

  get current(): Note | undefined {
    return this.chart[this.index]
  }
  private finish(time: number, value: number, complete: boolean) {
    const note = this.chart[this.index++]
    this.chord.clear()
    this.holding = false
    this.base += value
    if (complete) {
      this.streak++
      this.longest = Math.max(this.longest, this.streak)
    }
    this.score += value * multiplier(this.streak)
    if (!complete) {
      this.streak = 0
    }
    this.feedback = { time, lanes: note.lanes, kind: !complete ? 'miss' : value === 100 ? 'perfect' : 'good' }
  }

  update(time: number) {
    const note = this.current
    if (note && this.holding) {
      const elapsed = time - note.time
      if (time > this.graceUntil && !note.lanes.every((lane) => this.down.has(lane))) {
        this.finish(time, Math.round(this.hit * Math.min(elapsed / note.hold, 1)), false)
      } else if (elapsed >= note.hold - epsilon) this.finish(time, this.hit, true)
    }
    while (!this.holding && this.current && time > this.current.time + this.window + epsilon) {
      this.finish(this.current.time + this.window, 0, false)
    }
  }

  press(lane: number, time: number) {
    this.update(time)
    if (this.down.has(lane)) return
    this.down.add(lane)
    const note = this.current
    if (!note || this.holding || time < note.time - this.window - epsilon) return
    if (!note.lanes.includes(lane)) {
      this.finish(time, 0, false)
      return
    }
    this.chord.set(lane, Math.abs(time - note.time))
    if (this.chord.size !== note.lanes.length) return
    this.hit = Math.max(...this.chord.values()) <= this.window / 2 + epsilon ? 100 : 70
    if (!note.hold) this.finish(time, this.hit, true)
    else {
      this.holding = true
      this.graceUntil = -Infinity
      this.feedback = { time, lanes: note.lanes, kind: 'hold' }
    }
    return note
  }

  release(lane: number, time: number) {
    this.update(time)
    if (!this.down.delete(lane)) return
    this.chord.delete(lane)
    const note = this.current
    if (!note || !this.holding || !note.lanes.includes(lane)) return
    const elapsed = Math.max(0, time - note.time)
    const complete = elapsed + this.window / 2 >= note.hold
    this.finish(time, complete ? this.hit : Math.round((this.hit * elapsed) / note.hold), complete)
  }

  pause(time: number) {
    this.down.clear()
    this.chord.clear()
    // A held key can be re-engaged in the resume countdown or just after it.
    if (this.holding) this.graceUntil = time + 0.18
  }

  result(): Result {
    const accuracy = this.base / Math.max(this.chart.length, 1)
    return { score: this.score, combo: this.longest, accuracy, medal: medal(accuracy) }
  }
}
