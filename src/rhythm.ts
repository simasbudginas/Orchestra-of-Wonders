import type { Song } from './music'

export type Difficulty = 0 | 1 | 2
export type Note = { time: number; lanes: number[]; hold: number }
export type Result = { score: number; accuracy: number; combo: number; medal: 0 | 1 | 2 | 3 }
export const chartVersion = 3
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
  readonly lanes: number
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

  constructor(chart: Note[], level: Difficulty, lesson?: number) {
    this.chart = chart
    this.level = level
    this.lanes = lesson === undefined ? level + 3 : lesson + 1
    this.window = lesson === undefined ? windows[level] : [0.48, 0.4, 0.32][lesson]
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

// Rhythm starters use a short original call above a steady piano pulse.
// The score is rendered at the chosen tempo instead of transposing a recording.
export const lessonTempos = [60, 76, 92]
export const lessonSizes = [4, 6, 8]

export type RhythmRun = { points: number; rounds: number }
export type TourStop = { index: number; id: number; difficulty: Difficulty }
export type Tour = RhythmRun & { song: string; id: number; difficulty: Difficulty }
export type TourResult = Result & { best: boolean; newRecord: boolean; run: RhythmRun; next: TourStop }
export const keepRun = (score: Result) => score.accuracy >= 50
export function addRound(run: RhythmRun | undefined, score: Result): RhythmRun {
  return { points: (run?.points ?? 0) + score.score, rounds: (run?.rounds ?? 0) + 1 }
}

// Keep the player's difficulty. After a full circuit, move to the next part
// so the second visit to the same song plays a new line in the ensemble.
export function nextStop(songs: Song[], { index, id, difficulty }: TourStop, rounds: number): TourStop {
  const part = songs[index].parts.findIndex((instrument) => instrument.id === id)
  const next = (index + 1) % songs.length
  const parts = songs[next].parts
  const position = (Math.max(0, part) + Number(rounds % songs.length === 0)) % parts.length
  return { index: next, id: parts[position].id, difficulty }
}

// Use stable song and instrument IDs for a checkpoint. Only use a saved
// selection if that part still exists in the installed arrangement.
export function resumeStop(songs: Song[], tour?: Tour): TourStop | undefined {
  if (!tour) return
  const index = songs.findIndex((s) => s.id === tour.song && s.parts.some((p) => p.id === tour.id))
  if (index >= 0) return { index, id: tour.id, difficulty: tour.difficulty }
}

function readRun(value: unknown): RhythmRun | undefined {
  const run = value as RhythmRun | undefined
  if (
    run &&
    Number.isSafeInteger(run.rounds) &&
    run.rounds > 0 &&
    run.rounds <= 1e6 &&
    Number.isSafeInteger(run.points) &&
    run.points > 0 &&
    run.points <= 1e12
  )
    return { points: run.points, rounds: run.rounds }
}

function readTour(value: unknown): Tour | undefined {
  const run = readRun(value)
  if (!run) return
  const { song, id, difficulty } = value as Tour
  if (
    typeof song === 'string' &&
    /^[a-z0-9-]{1,60}$/.test(song) &&
    Number.isSafeInteger(id) &&
    id >= 0 &&
    [0, 1, 2].includes(difficulty)
  )
    return { ...run, song, id, difficulty }
}

export function sanitizePractice(value: unknown) {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const count = (raw: unknown, max: number) =>
    typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0 && raw <= max ? raw : 0
  const list = (raw: unknown, max: number) =>
    Array.from({ length: lessonTempos.length * lessonSizes.length }, (_, i) =>
      count(Array.isArray(raw) ? raw[i] : undefined, max),
    )
  return {
    version: 1,
    step: count(v.step, lessonSizes.length - 1),
    tempo: count(v.tempo, lessonTempos.length - 1),
    turns: v.turns === true,
    solo: readRun(v.solo),
    tour: readTour(v.tour),
    rounds: list(v.rounds, 1000000),
    teamTurns: list(v.teamTurns, 1000000),
    streak: list(v.streak, 2),
    best: list(v.best, 800),
    points: count(v.points, 8000000000),
  }
}

export type PracticeProgress = ReturnType<typeof sanitizePractice>

export function lessonSlot(progress: PracticeProgress) {
  return progress.step * lessonTempos.length + progress.tempo
}

export function finishLesson(progress: PracticeProgress, result: Result) {
  const slot = lessonSlot(progress)
  return {
    ...progress,
    rounds: progress.rounds.map((n, i) => (i === slot ? n + 1 : n)),
    teamTurns: progress.teamTurns.map((n, i) => (i === slot && progress.turns ? n + 1 : n)),
    streak: progress.streak.map((n, i) =>
      i === slot ? (result.accuracy >= 70 && result.combo >= 2 ? Math.min(n + 1, 2) : 0) : n,
    ),
    best: progress.best.map((n, i) => (i === slot ? Math.max(result.score, n) : n)),
    points: progress.points + result.score,
    solo: progress.turns ? progress.solo : keepRun(result) ? addRound(progress.solo, result) : undefined,
  }
}

export function practiceScore(progress: PracticeProgress) {
  const { step, tempo, rounds } = progress
  const round = rounds[lessonSlot(progress)]
  const bpm = lessonTempos[tempo]
  const beat = 60 / bpm
  // Each pair gets the same music in turn-taking mode.
  const variant = progress.turns ? Math.floor(progress.teamTurns[lessonSlot(progress)] / 2) : round
  const root = [60, 65, 62, 67, 63][variant % 5]
  const count = lessonSizes[step]
  const patterns = [
    [0, 1, 2, 1],
    [0, 0, 1, 2],
    [0, 2, 1, 2],
    [2, 1, 0, 1],
  ]
  const lead = variant % 2 ? 4 : 26
  // Once the first two phrases are familiar, sometimes leave a quiet
  // space in the answer. Preserve the full interval for every target.
  const pause = variant % 4 === 2 ? count / 2 : variant % 4 === 3 ? count - 1 : count
  const times = Array.from({ length: count }, (_, i) => 1 + i * 2 + Number(i >= pause))
  const twoLanes = [
    [0, 1, 0, 1],
    [1, 0, 1, 0],
    [0, 0, 1, 1],
    [0, 1, 1, 0],
  ]
  const pattern = (step === 2 ? patterns : twoLanes)[variant % 4]
  const part = times.map((pulse, i) => {
    const lane = pattern[i % pattern.length]
    const pitch = root + (step ? [0, 4, 7][lane] : [0, 4, 7, 12][i])
    return { time: pulse * beat, pitch, velocity: 0.85, duration: 0.75 * beat }
  })
  const length = times[count - 1] + 2
  const pulse = Array.from({ length }, (_, i) => ({
    time: i * beat,
    pitch: root + (i % 2 ? -5 : -12),
    duration: beat * (i % 2 ? 0.32 : 0.52),
    velocity: i % 2 ? 0.43 : 0.68,
  }))
  const song: Song = {
    id: 'pulse',
    title: ['Pirmieji žingsniai', 'First steps'],
    composer: 'Orchestra of Wonders',
    world: ['Žvaigždžių takas', 'Star trail'],
    ensemble: ['Duetas', 'Duet'],
    bpm,
    duration: beat * (length + 0.3),
    parts: [
      { id: lead, notes: part },
      { id: 25, notes: pulse },
    ],
  }
  return song
}

export function lessonChart(song: Song, step: number): Note[] {
  const notes = song.parts[0].notes
  const pitches = [...new Set(notes.map((note) => note.pitch))].sort((a, b) => a - b)
  return notes.map(({ time, pitch }) => ({
    time,
    lanes: [step === 0 ? 0 : pitches.indexOf(pitch)],
    hold: 0,
  }))
}
