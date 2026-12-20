import { worldAt } from './melody'

type Kind = 'low' | 'stone' | 'heart' | 'star' | 'bell'
export const raised = (kind: Kind) => kind !== 'low' && kind !== 'bell'
export type Seed = { x: number; pitch: number; beats: number; kind: Kind }
export type Run = {
  level: number
  seed: number
  lives: number
  score: number
  combo: number
  count: number
  caught: number
  secret: boolean
  x: number
  y: number
  speedY: number
  waiting: boolean
  stun: number
}

export const speedAt = (level: number) => 130 + Math.min(level - 1, 15) * 6
export const multiplier = (streak: number) => (streak >= 6 ? 3 : streak >= 3 ? 2 : 1)
export const caughtAt = (game: Run, index: number) => !!(game.caught & (1 << index))
export const collected = (game: Run) => game.caught.toString(2).split('1').length - 1

// A seed makes a second attempt different, yet lets the same run be restored
// at a safe checkpoint on another device. Each phrase has a heart and a star.
export function makeCourse(level = 1, seed = 0): Seed[] {
  let state = (Math.imul(level, 2654435761) + seed) >>> 0
  const dice = (n: number) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * n)
  }
  let x = 56
  const path: Seed[] = []
  const phrases = level < 3 ? 1 : level < 9 ? 2 : 3
  for (let phrase = 0; phrase < phrases; phrase++) {
    const notes = worldAt(level).notes
    const obstacles = Math.min(5, 3 + Math.floor(level / 4))
    const tiles: Kind[] = ['low', 'stone', 'low', 'star', 'stone', 'heart', 'stone', 'low']
    if (level > 1) {
      // Keep the heart near mid-phrase. Grouping and spacing change with each pass.
      const heart = 3 + dice(3)
      const choices = tiles.map((_, i) => i).filter((i) => i !== heart)
      tiles.fill('low')
      tiles[heart] = 'heart'
      for (let n = 0; n <= obstacles; n++)
        tiles[choices.splice(dice(choices.length), 1)[0]] = n === 0 ? 'star' : 'stone'
      // Keep at least one ground note. The hanging bell rewards deliberate
      // rests between jumps as the player learns longer phrases.
      if (level >= 5) tiles[choices[dice(choices.length)]] = 'bell'
    }
    tiles.forEach((kind, i) => {
      // Separate consecutive opportunities by more than one full jump.
      const gap = Math.max(212, speedAt(level) * 1.12)
      x += Math.round(gap + (i === 4 ? 55 : 0) + (level === 1 ? 0 : dice(70)))
      const note = notes[phrase === 1 ? 7 - i : i]
      path.push({ kind, x, pitch: note.pitch + (phrase === 2 ? 12 : 0), beats: note.beats })
    })
  }
  return path
}
export const course = makeCourse()

export function checkpoint(count = 0, secret = false, level = 1, seed = 0): Run {
  const tiles = makeCourse(level, seed)
  return {
    level,
    seed,
    lives: 3,
    score: 0,
    combo: 0,
    count,
    secret,
    caught: (1 << count) - 1,
    x: count ? tiles[count - 1].x + 24 : 92,
    y: 0,
    speedY: 0,
    waiting: false,
    stun: 0,
  }
}
export function nextLevel(game: Run): Run {
  return {
    ...checkpoint(0, false, game.level + 1, game.seed),
    lives: game.lives,
    score: game.score,
    combo: game.combo,
  }
}
export function resumeRun(value: unknown): Run {
  const data = value as Partial<Run> | null
  const valid = (n: unknown, min: number, max: number): n is number =>
    typeof n === 'number' && Number.isSafeInteger(n) && n >= min && n <= max
  const level = valid(data?.level, 1, 1_000_000) ? data.level : 1
  const seed = valid(data?.seed, 0, 0xffffffff) ? data.seed : 0
  const length = makeCourse(level, seed).length
  const lives = valid(data?.lives, 0, 3) ? data.lives : 3
  const count = valid(data?.count, 0, lives ? length - 1 : length) ? data.count : 0
  const game = checkpoint(count, data?.secret === true, level, seed)
  game.lives = lives
  if (valid(data?.caught, 0, game.caught)) game.caught = data.caught
  if (valid(data?.combo, 0, level * 24)) game.combo = data.combo
  if (valid(data?.score, 0, level * 2000)) game.score = data.score
  return game
}

// Fixed simulation steps keep the jump arc independent of screen refresh rate.
// Only the first stone waits for a demonstration. Every later note can be
// missed, and a collision costs one heart exactly once, even after reloading.
export function step(run: Run, direction: number, leap: boolean, dt: number, tiles = course) {
  const next = tiles[run.count]
  if (!next || !run.lives) return
  if (run.stun > 0) {
    run.stun = Math.max(0, run.stun - dt)
    return
  }
  const pace = speedAt(run.level)
  if (leap && run.y === 0) run.speedY = 498
  run.y = Math.max(0, run.y + run.speedY * dt - 540 * dt * dt)
  run.speedY = run.y === 0 ? 0 : run.speedY - 1080 * dt
  const floor = run.count ? tiles[run.count - 1].x : 48
  run.x = Math.max(floor, run.x + direction * pace * dt)
  run.waiting = run.level === 1 && run.count === 1 && run.x >= next.x - 64 && run.y < 32 && run.speedY <= 0
  if (run.waiting) run.x = next.x - 64
  if (run.x < next.x) return
  const high = run.y >= (next.kind === 'stone' ? 32 : 46)
  const caught = raised(next.kind) ? high : run.y <= (next.kind === 'bell' ? 45 : 64)
  if (caught) {
    run.caught |= 1 << run.count
    run.score += 10 * multiplier(++run.combo)
    if (next.kind === 'star') {
      run.secret = true
      run.score += 40
    }
    if (next.kind === 'heart') {
      if (run.lives < 3) run.lives++
      else run.score += 20
    }
  } else {
    run.combo = 0
    if (next.kind === 'stone' || next.kind === 'bell') {
      run.lives--
      run.stun = 0.72
      run.y = run.speedY = 0
    }
  }
  run.count++
  if (run.count === tiles.length && run.lives) run.score += collected(run) === tiles.length ? 130 : 50
}
