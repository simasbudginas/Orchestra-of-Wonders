import { it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import {
  caughtAt,
  checkpoint,
  collected,
  course,
  makeCourse,
  multiplier,
  nextLevel,
  raised,
  resumeRun,
  speedAt,
  step,
  type Run,
} from '../src/trail/course'
import { instrumentAt, trailWorlds, worldAt } from '../src/trail/melody'

const dt = 1 / 120
function passNote(game: Run, jump: boolean) {
  const tiles = makeCourse(game.level, game.seed)
  const target = game.count
  let taps = 0
  for (let i = 0; i < 720 && game.count === target; i++) {
    const leap = jump && game.y === 0 && game.x >= tiles[target].x - speedAt(game.level) * 0.5
    if (leap) taps++
    step(game, 1, leap, dt, tiles)
  }
  expect(game.count).toBe(target + 1)
  return taps
}

it('waits at the teaching stone, then rewards a precisely timed melody', () => {
  const run = checkpoint()
  for (let n = 0; n < 480; n++) step(run, 1, false, dt)
  expect(run.waiting).toBe(true)
  expect(run.count).toBe(1)
  let taps = 0
  while (run.count < course.length) taps += passNote(run, raised(course[run.count].kind))
  expect(taps).toBe(5)
  expect(run).toMatchObject({ count: 8, combo: 8, lives: 3, score: 360, secret: true })
  expect(collected(run)).toBe(8)
  expect([1, 2, 3, 5, 6, 9].map(multiplier)).toEqual([1, 1, 2, 2, 3, 3])
})

it('allows missed pickups, breaks a streak, spends hearts once, then recovers by jumping', () => {
  const run = checkpoint(3)
  run.combo = 3
  passNote(run, false)
  expect(caughtAt(run, 3)).toBe(false)
  expect(run).toMatchObject({ combo: 0, lives: 3, secret: false })
  passNote(run, false)
  expect(run.lives).toBe(2)
  expect(run.stun).toBeGreaterThan(0)
  for (let i = 0; i < 60; i++) step(run, 1, false, dt)
  expect(run.lives).toBe(2)
  passNote(run, true)
  expect(run.lives).toBe(3)
  passNote(run, false)
  passNote(run, false)
  expect(run).toMatchObject({ count: 8, lives: 2 })
  expect(collected(run)).toBe(5)
  expect(nextLevel(run)).toMatchObject({ score: run.score, level: 2, lives: 2, count: 0, combo: 1 })
})

it('stops at zero lives and cannot recover by refreshing or moving away', () => {
  const game = checkpoint(0, false, 2, 4)
  while (game.lives) passNote(game, false)
  expect(game.count).toBeLessThanOrEqual(8)
  const before = { ...game }
  for (let i = 0; i < 360; i++) step(game, 1, true, dt, makeCourse(2, 4))
  expect(game).toEqual(before)
  expect(resumeRun(game)).toMatchObject({ score: game.score, level: 2, lives: 0, count: game.count })
})

it('restores a safe checkpoint without trusting a saved position', () => {
  expect(resumeRun({ count: 5, secret: true, y: 10000 })).toEqual(checkpoint(5, true))
  expect(resumeRun({ count: 999 })).toEqual(checkpoint())
  expect(resumeRun({ level: 3.3, lives: -1, score: 3e9, combo: 500, seed: 'a', caught: -1 })).toEqual(
    checkpoint(),
  )
  const game = checkpoint(9, true, 7, 111)
  game.lives = 2
  game.caught -= 4
  game.combo = 6
  game.score = 1230
  expect(resumeRun(JSON.parse(JSON.stringify(game)))).toEqual(game)
})

it('rotates eight scenes with different tunes and varies the layout after each tour', () => {
  expect(new Set(trailWorlds.map((w) => w.art)).size).toBe(8)
  expect(new Set(trailWorlds.map((w) => w.notes.map((n) => n.pitch).join(','))).size).toBe(8)
  for (const w of trailWorlds) expect(existsSync('public' + w.art)).toBe(true)
  expect(worldAt(9)).toBe(worldAt(1))
  expect([1, 9, 17].map(instrumentAt)).toEqual([25, 26, 4])
  expect(makeCourse(9)).not.toEqual(makeCourse(1))
  expect(makeCourse(9, 111)).not.toEqual(makeCourse(9, 112))
  expect(makeCourse(9, 111)).toEqual(makeCourse(9, 111))
  expect(
    makeCourse(3)
      .slice(8)
      .map((n) => n.pitch),
  ).toEqual(
    worldAt(3)
      .notes.map((n) => n.pitch)
      .reverse(),
  )
  expect(speedAt(20)).toBeGreaterThan(speedAt(9))
})

it('penalizes an unnecessary jump under a later bell but rewards running beneath it', () => {
  const bell = makeCourse(5).findIndex((n) => n.kind === 'bell')
  expect(bell).toBeGreaterThanOrEqual(0)
  for (const leap of [true, false]) {
    const game = checkpoint(bell, false, 5)
    passNote(game, leap)
    expect(game.lives).toBe(leap ? 2 : 3)
    expect(caughtAt(game, bell)).toBe(!leap)
  }
})

it('keeps every note reachable throughout faster, longer and mirrored phrases', () => {
  let game = checkpoint(0, false, 1, 72)
  for (let level = 1; level <= 32; level++) {
    const path = makeCourse(level, game.seed)
    expect(path.filter((n) => n.kind === 'heart')).toHaveLength(path.length / 8)
    for (const n of path) passNote(game, raised(n.kind))
    expect(collected(game)).toBe(path.length)
    expect(game.lives).toBe(3)
    game = nextLevel(game)
    expect(resumeRun(game)).toEqual(game)
  }
})
