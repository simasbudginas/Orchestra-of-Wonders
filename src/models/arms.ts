import * as T from 'three'
import { colors } from './animals'
import { Sculpt, cream, gold, ink, porcelain, vec, type P } from './sculpt'

const up = new T.Vector3(0, 1, 0)
const forward = new T.Vector3(1, 0, 0)
const mallets = [17, 18, 19, 22, 24]
export const usesMallets = (id: number) => mallets.includes(id)
export const stickLength = (id: number) => (id === 19 ? 0.44 : 0.376)

function paw(id: number, side: number, low: boolean) {
  const s = new Sculpt(low)
  const [fur, , ear] = colors(id)
  const shade = id < 0 ? porcelain : id === 2 ? ear : fur
  s.ball(shade, [0, 0, 0], [0.104, 0.103, 0.109])
  s.ball(shade, [-side * 0.071, 0.055, 0.02], 0.047)
  if (id === -1 && side === -1) {
    s.rod(ink, [-0.1, 0, 0], [0.12, 0, 0], 0.024)
    s.rod(porcelain, [0.12, 0, 0], [0.94, 0, 0], 0.017, 0.006)
    s.ball(gold, [0.94, 0, 0], 0.021)
  }
  if (id >= 0 && id < 4 && side === -1) {
    s.rod(0x653021, [-0.113, 0, 0], [0.919, 0, 0], 0.017)
    s.rod(cream, [0.064, 0, -0.029], [0.918, 0, -0.029], 0.009)
    s.ball(ink, [0.921, 0, -0.015], 0.026)
    s.block(ink, [0.067, 0, -0.016], [0.1, 0.04, 0.063], 0.009)
  }
  if (usesMallets(id)) {
    const size = stickLength(id)
    s.rod(0xe38d39, [-0.083, 0, 0], [size, 0, 0], 0.019)
    s.ball(id === 18 || id === 24 ? cream : porcelain, [size, 0, 0], id === 18 || id === 24 ? 0.021 : 0.051)
  }
  return s.build(side < 0 ? 'right-paw' : 'left-paw')
}

function sleeve(id: number, low: boolean, upper: boolean) {
  const s = new Sculpt(low)
  const jacket = colors(id)[3]
  if (upper) {
    s.rod(jacket, [0, 0, 0], [0, 1, 0], 0.106, 0.094)
  } else {
    s.rod(jacket, [0, 0, 0], [0, 0.695, 0], 0.094, 0.082)
    s.rod(gold, [0, 0.682, 0], [0, 0.75, 0], 0.093)
    s.rod(cream, [0, 0.75, 0], [0, 0.995, 0], 0.084, 0.067)
    s.ball(jacket, [0, 0, 0], [0.094, 0.25, 0.094])
  }
  return s.build(upper ? 'upper-arm' : 'forearm')
}

const axis = new T.Vector3()
function segment(mesh: T.Mesh, start: T.Vector3, end: T.Vector3) {
  mesh.position.copy(start)
  mesh.scale.y = axis.subVectors(end, start).length()
  mesh.quaternion.setFromUnitVectors(up, axis.normalize())
}

/** A two-link shoulder / elbow / wrist rig. The instrument dictates wrist position.
 * Bend each elbow out and down in the plane selected by its pole vector. */
export function arm(parent: T.Group, id: number, side: number, low: boolean, grip: P) {
  const upper = sleeve(id, low, true)
  const lower = sleeve(id, low, false)
  const hand = paw(id, side, low)
  parent.add(upper, lower, hand)
  const socket = vec([side * 0.313, 0.914, 0.013])
  const pole = vec([side * 0.63, -1, -0.28])
  const shoulder = new T.Vector3()
  const elbow = new T.Vector3()
  const normal = new T.Vector3()
  const rest = vec(grip)
  // Adapt arm lengths to each musician's reach and the size of their instrument.
  const half = Math.sqrt(rest.distanceToSquared(socket) * 0.25 + 0.17 * 0.17)
  const target = hand.position
  const direction = new T.Vector3()
  function place(torso: T.Matrix4) {
    shoulder.copy(socket).applyMatrix4(torso)
    const length = axis.subVectors(target, shoulder).length()
    axis.normalize()
    normal.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize()
    const bend = Math.sqrt(Math.max(0.004, half * half - length * length * 0.25))
    elbow.lerpVectors(shoulder, target, 0.5).addScaledVector(normal, Math.min(0.27, bend))
    segment(upper, shoulder, elbow)
    segment(lower, elbow, target)
    hand.quaternion.setFromUnitVectors(forward, direction.normalize())
  }
  return { rest, target, direction, place }
}
export type Arm = ReturnType<typeof arm>
