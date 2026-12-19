import { trailMelody } from './melody'

export const course = trailMelody.notes.map((note, index) => ({
  ...note,
  x: 255 + index * 218,
  high: [1, 3, 4, 6].includes(index),
}))
export const secretX = course[4].x + 124
export type Run = { x: number; y: number; speedY: number; count: number; secret: boolean; waiting: boolean }
export function checkpoint(count = 0, secret = false): Run {
  return { x: count ? course[count - 1].x + 24 : 92, y: 0, speedY: 0, count, secret, waiting: false }
}
export function resumeRun(value: unknown) {
  const progress = value as Partial<Run> | null
  return checkpoint(
    typeof progress?.count === 'number' &&
      Number.isInteger(progress.count) &&
      progress.count > 0 &&
      progress.count < course.length
      ? progress.count
      : 0,
    progress?.secret === true,
  )
}

// Use a fixed physics step independent of the display frame rate. The mouse waits at a stone until the child is ready to jump.
export function step(run: Run, direction: number, leap: boolean, dt: number) {
  const next = course[run.count]
  if (!next) return
  if (leap && run.y === 0) run.speedY = 498
  run.y = Math.max(0, run.y + run.speedY * dt - 540 * dt * dt)
  run.speedY = run.y === 0 ? 0 : run.speedY - 1080 * dt
  const destination = Math.max(48, run.x + direction * 162 * dt)
  const wall = next.x - 50
  run.waiting = next.high && destination >= wall && run.y < 46
  run.x = run.waiting ? wall : destination
  if (!run.secret && Math.abs(run.x - secretX) < 30 && run.y > 82) run.secret = true
  if (run.x >= next.x - 21 && (!next.high || run.y >= 46)) run.count++
}
