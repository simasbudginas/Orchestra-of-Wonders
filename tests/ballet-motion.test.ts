import { Line3, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { pose, steps, type Pose } from '../src/ballet/motion'

const up = new Vector3(0, 1, 0)
const world = (p: Pose, point: Vector3) => point.clone().applyAxisAngle(up, p.turn)
const floor = 0.05 // centre of a slipper tip at full contact

function joints(p: Pose) {
  return [
    p.hip,
    ...p.legs.flatMap((leg) => [leg.hip, leg.knee, leg.ankle, leg.toe]),
    ...p.arms.flatMap((arm) => [arm.shoulder, arm.elbow, arm.wrist, arm.tip]),
    new Vector3(0, 0.83, 0).applyQuaternion(p.torso).add(p.hip),
  ].map((v) => world(p, v))
}

describe('eight-count ballet phrases', () => {
  it.each(steps)('%s preserves the rig, floor contacts, and left/right symmetry', (step) => {
    const support = pose(step, 0).legs[0].toe
    const samples = 240
    let previous = joints(pose(step, 0))
    let error = 0,
      slide = 0,
      shoeHeight = Infinity,
      clearance = Infinity,
      stride = 0,
      reflectionError = 0
    const distance = (v: Vector3, a: Vector3, b: Vector3) =>
      v.distanceTo(new Line3(a, b).closestPointToPoint(v, true, new Vector3()))
    for (let i = 0; i <= samples; i++) {
      const p = pose(step, i / samples)
      const mirror = pose(step, i / samples, true)
      const head = new Vector3(0, 0.83, 0).applyQuaternion(p.torso).add(p.hip)
      const sole = world(p, p.legs[0].toe)
      slide = Math.max(slide, Math.hypot(sole.x - support.x, sole.z - support.z))
      if (step !== 'saute') slide = Math.max(slide, Math.abs(sole.y - floor))
      error = Math.max(
        error,
        Math.abs(p.head.length() - 1),
        Math.abs(p.torso.length() - 1),
        -p.flare,
        p.flare - 1,
      )
      for (const j of [0, 1]) {
        const { hip, knee, ankle, toe } = p.legs[j]
        const { shoulder, elbow, wrist, tip } = p.arms[j]
        shoeHeight = Math.min(shoeHeight, toe.y, ankle.y)
        clearance = Math.min(
          clearance,
          distance(head, shoulder, elbow),
          distance(head, elbow, wrist),
          distance(head, wrist, tip),
        )
        error = Math.max(
          error,
          Math.abs(hip.distanceTo(knee) - 0.46),
          Math.abs(knee.distanceTo(ankle) - 0.46),
          Math.abs(ankle.distanceTo(toe) - 0.235),
          Math.abs(shoulder.distanceTo(elbow) - 0.33),
          Math.abs(elbow.distanceTo(wrist) - 0.3),
          Math.abs(wrist.distanceTo(tip) - 0.13),
        )
        const original = [p.legs[j].toe, p.arms[j].tip]
        const reflected = [mirror.legs[1 - j].toe, mirror.arms[1 - j].tip]
        original.forEach((v, n) => {
          const a = world(p, v),
            b = world(mirror, reflected[n])
          reflectionError = Math.max(reflectionError, a.distanceTo(b.setX(-b.x)))
        })
      }
      const current = joints(p)
      stride = Math.max(stride, ...current.map((v, j) => v.distanceTo(previous[j])))
      previous = current
    }
    // These comparisons also fail if any sampled transform contains NaN.
    expect(error).toBeLessThan(1e-6)
    expect(slide).toBeLessThan(1e-6)
    expect(shoeHeight).toBeGreaterThanOrEqual(floor - 1e-6)
    expect(clearance).toBeGreaterThan(0.39)
    expect(reflectionError).toBeLessThan(1e-6)
    expect(stride).toBeLessThan(0.15)
  })

  it('can change movements or loop across a full turn without a position jump', () => {
    const neutral = joints(pose('plie', 0))
    for (const step of steps)
      for (const time of [0, 1]) {
        const p = pose(step, time)
        const offsets = joints(p).map((v, i) => v.distanceTo(neutral[i]))
        expect(Math.max(...offsets)).toBeLessThan(1e-6)
        expect(p.head.w).toBeCloseTo(1)
        expect(p.torso.w).toBeCloseTo(1)
      }
  })

  it('demonstrates distinct movements at the teaching points', () => {
    const rest = pose('plie', 0)
    const bent = pose('plie', 0.69)
    expect(bent.hip.y).toBeLessThan(rest.hip.y - 0.18)
    expect(bent.legs[1].knee.x).toBeGreaterThan(bent.legs[1].ankle.x + 0.18)
    expect(pose('releve', 0.5).legs.every((l) => l.ankle.y > 0.24)).toBe(true)
    const brushed = pose('tendu', 0.5).legs[1]
    expect(brushed.toe.x).toBeGreaterThan(rest.legs[1].toe.x + 0.25)
    expect(brushed.toe.y).toBeCloseTo(floor)
    const lifted = pose('passe', 0.5).legs
    expect(lifted[1].toe.distanceTo(lifted[0].knee)).toBeLessThan(0.15)
    const back = pose('arabesque', 0.52).legs[1]
    expect(back.toe.z).toBeLessThan(-0.9)
    expect(back.toe.y).toBeGreaterThan(0.7)
    for (const t of [0.25, 0.75]) expect(pose('saute', t).legs.every((l) => l.toe.y > floor + 0.2)).toBe(true)
    expect(pose('pirouette', 1).turn).toBeCloseTo(2 * Math.PI)
    expect(pose('pirouette', 1, true).turn).toBeCloseTo(-2 * Math.PI)
    expect(pose('port', 0.5).arms.every((a) => a.tip.y > a.shoulder.y + 0.4)).toBe(true)
    const bow = pose('curtsy', 0.5)
    expect(bow.legs[1].toe.x).toBeLessThan(bow.hip.x)
    expect(bow.legs[1].toe.z).toBeLessThan(-0.3)
    expect(bow.head.x).toBeGreaterThan(0.2)
  })
})
