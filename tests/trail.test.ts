import { it, expect } from 'vitest'
import { checkpoint, course, resumeRun, step } from '../src/trail/course'
it('waits at a stone and permits a complete run with four taps', () => {
  const run = checkpoint()
  for (let n = 0; n < 480; n++) step(run, 1, false, 1 / 120)
  expect(run.waiting).toBe(true)
  expect(run.count).toBe(1)
  let taps = 0
  for (let n = 0; n < 2400 && run.count < course.length; n++) {
    const leap = run.waiting && run.y === 0
    if (leap) taps++
    step(run, 1, leap, 1 / 120)
  }
  expect(taps).toBe(4)
  expect(run.count).toBe(8)
})
it('restores a safe checkpoint without trusting a saved position', () => {
  expect(resumeRun({ count: 5, secret: true, y: 10000 })).toEqual(checkpoint(5, true))
  expect(resumeRun({ count: 999 })).toEqual(checkpoint())
})
