import { expect, test } from 'vitest'
import { readFileSync, statSync } from 'node:fs'
import { steps, pose } from '../src/ballet/motion'
import { mouse } from '../src/ballet/mouse'
import { cue, moves, routine, fairy, phraseDuration } from '../src/ballet/score'

test('the entire performance and all nine lessons share a timed ballet vocabulary', () => {
  expect(new Set(routine)).toEqual(new Set(steps))
  expect(routine.length * phraseDuration).toBeCloseTo(fairy.duration - 1.23, 4)
  for (const [index, step] of routine.entries()) {
    const current = cue(0.08 + (index + 0.5) * phraseDuration)
    expect(current.index).toBe(index)
    expect(current.step).toBe(step)
    expect(current.progress).toBeCloseTo(0.5)
    expect(moves[step].every((text) => text.length > 0)).toBe(true)
    expect(statSync('public/ballet/' + step + '.webp').size).toBeGreaterThan(2000)
  }
  expect(cue(fairy.duration)).toMatchObject({ step: 'curtsy', progress: 1 })
  const mp3 = readFileSync('public/fairy.mp3')
  const header = mp3.indexOf('Xing')
  expect(header).toBeGreaterThan(0)
  expect(mp3.readUInt32BE(header + 12)).toBeLessThanOrEqual(mp3.length)
  expect((mp3.readUInt32BE(header + 8) * 1152) / 48000).toBeGreaterThanOrEqual(fairy.duration)
  for (const part of fairy.parts)
    expect(statSync('public/ballet/m' + part.id + '.webp').size).toBeGreaterThan(2000)
})
test('all dancers can display each lesson from either direction', () => {
  for (let i = 0; i < 3; i++) {
    const actor = mouse(i)
    for (const step of steps)
      for (const mirror of [false, true]) {
        actor.update(pose(step, 0.45, mirror), Math.PI / 2, 2)
        actor.root.updateMatrixWorld()
        actor.root.traverse((node) => expect(node.matrixWorld.elements.every(Number.isFinite)).toBe(true))
      }
  }
})
