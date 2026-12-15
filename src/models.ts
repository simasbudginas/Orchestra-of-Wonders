import * as T from 'three'
import { Sculpt, ink, cream, gold, porcelain, vec, type P } from './models/sculpt'
import { head, body, colors } from './models/animals'
import { makeInstrument } from './models/instruments'

export { instrument } from './models/instruments'

type Grip = { left: P; right: P }
function positionInstrument(id: number, mesh: T.Mesh): Grip {
  const put = (p: P, angle: P = [0, 0, 0], scale = 1) => {
    mesh.position.set(...p)
    mesh.rotation.set(...angle)
    mesh.scale.setScalar(scale)
  }
  const local = (p: P): P => mesh.localToWorld(vec(p)).toArray()
  if (id < 2) {
    put([-0.227, 1.08, 0.431], [-0.48, -0.23, -1.41], id === 0 ? 0.89 : 1)
    return { right: [-0.227, 0.754, 0.607], left: local([0.077, 0.761, -0.042]) }
  }
  if (id < 4) {
    put([0.106, id === 2 ? 0.151 : 0.176, 0.669], [-0.197, 0, -0.114], id === 2 ? 1.09 : 1.291)
    return { right: [-0.301, 0.478, 0.721], left: local([0.044, 0.806, -0.032]) }
  }
  if (id === 4) {
    put([0.447, 0, 0.423], [0, -0.51, 0])
    return { right: [0.19, 0.768, 0.416], left: [0.498, 0.853, 0.398] }
  }
  if (id < 7) {
    put([0, 1.301, 0.495], [0.43, 0.388, 0.297], id === 5 ? 1 : 0.818)
    return { right: local([-0.696, -0.074, -0.031]), left: local([-0.317, -0.064, -0.037]) }
  }
  if (id === 7 || id === 9) {
    put([0, 1.33, 0.463], [-0.454, -0.256, -0.123], id === 9 ? 0.91 : 1)
    return { right: local([-0.087, -0.549, -0.016]), left: local([0.09, -0.302, -0.031]) }
  }
  if (id === 10) {
    put([0.22, 1.302, 0.394], [-0.19, 0.38, -0.1], 0.93)
    return { right: local([-0.091, -0.483, 0.01]), left: local([0.088, -0.241, 0.026]) }
  }
  if (id === 8 || id === 11) {
    put([0.263, 1.253, 0.48], [-0.208, -0.03, 0.236])
    return { right: local([-0.079, -0.533, 0.006]), left: local([0.085, -0.228, 0.021]) }
  }
  if (id === 12 || id === 13) {
    const shift = id === 12 ? 0 : 0.092
    put([shift, id === 12 ? 1.325 : 1.123, 0.473 + shift * 1.51], [-0.152, -0.935, -0.096])
    return { right: local([0.215, -0.16, -0.011]), left: local([id === 12 ? 0.338 : 0.459, -0.017, 0.018]) }
  }
  if (id === 14) {
    put([0, 1.325, 0.47], [-0.183, -0.408, -0.14], 0.932)
    return { right: [0.083, 0.787, 0.612], left: [0.337, 1.007, 0.691] }
  }
  if (id < 17) {
    put([0, 1.322, 0.467], [-0.204, -0.249, 0.063], id === 15 ? 0.808 : 1)
    return { right: local([0.045, -0.51, 0]), left: local([0.371, -0.211, 0.159]) }
  }
  if (id === 20) {
    put([0, 0.851, 0.615], [0.136, -0.695, -0.122])
    return { right: local([-0.273, 0, 0]), left: local([0.273, 0, 0]) }
  }
  if (id === 21) {
    put([-0.105, 0.536, 0.542], [0, -0.234, -0.048])
    return { right: [-0.111, 1.115, 0.533], left: [0.362, 0.748, 0.685] }
  }
  if (id === 23) {
    put([-0.215, 0.746, 0.48], [0.181, -0.338, 0.208])
    return { right: [-0.478, 0.644, 0.421], left: [0.144, 0.829, 0.626] }
  }
  if (id >= 25) {
    put([0.108, 0, 0.584], [0, 0.344, 0], 0.85)
    return { right: [-0.168, 0.689, 0.488], left: [0.296, 0.689, 0.371] }
  }
  put([0, 0, 0.577], [0, -0.152, 0], id === 24 ? 0.94 : 1)
  if (id === 19) return { right: [-0.56, 0.774, 0.749], left: [0.567, 0.774, 0.767] }
  return { right: [-0.346, 0.898, 0.412], left: [0.346, 0.898, 0.412] }
}

function arm(id: number, side: number, hand: P, low: boolean) {
  const s = new Sculpt(low)
  const [fur, , ear, jacket] = colors(id)
  const shoulder: P = [side * 0.313, 0.914, 0.013]
  const elbow: P = [side * 0.431, (hand[1] + shoulder[1]) * 0.5 - 0.124, hand[2] * 0.395]
  const cuff = vec(hand).lerp(vec(elbow), 0.233).toArray()
  s.rod(jacket, shoulder, elbow, 0.103, 0.096)
  s.ball(jacket, elbow, 0.096)
  s.rod(jacket, elbow, cuff, 0.096, 0.082)
  s.rod(cream, cuff, hand, 0.083, 0.061)
  s.rod(gold, cuff, vec(cuff).lerp(vec(hand), 0.262).toArray(), 0.089)
  const paw = id < 0 ? porcelain : id === 2 ? ear : fur
  const [x, y, z] = hand
  s.ball(paw, hand, [0.107, 0.11, 0.115])
  s.ball(paw, [x - 0.072 * side, y + 0.06, z + 0.02], 0.046)
  if (id === -1 && side === -1) {
    s.rod(ink, [x + 0.047, y - 0.072, z], [x - 0.05, y + 0.099, z], 0.024)
    s.rod(porcelain, [x - 0.05, y + 0.099, z], [x - 0.426, y + 0.844, z + 0.106], 0.018, 0.006)
    s.ball(gold, [x - 0.426, y + 0.844, z + 0.106], 0.018)
  }
  if (id >= 0 && id < 4 && side === -1) {
    const a = vec(hand),
      b = id < 2 ? new T.Vector3(0.612, 0.736, -0.052) : new T.Vector3(1, 0.039, -0.115)
    s.rod(
      0x653021,
      a.clone().addScaledVector(b, -0.122).toArray(),
      a.clone().addScaledVector(b, 0.914).toArray(),
      0.015,
    )
    a.z += 0.031
    s.rod(cream, a.toArray(), a.clone().addScaledVector(b, 0.914).toArray(), 0.009)
    s.ball(ink, a.clone().addScaledVector(b, 0.921).toArray(), 0.024)
  }
  if ([17, 18, 19, 22, 24].includes(id)) {
    const end: P =
      id === 19
        ? [x - side * 0.321, 0.61, 0.867]
        : [x - side * 0.216, id === 22 ? 0.832 : id === 24 ? 0.786 : 0.711, z + 0.273]
    s.rod(0xe38d39, hand, end, 0.019)
    s.ball(id === 18 || id === 24 ? cream : porcelain, end, id === 18 || id === 24 ? 0.021 : 0.059)
  }
  const mesh = s.build(side > 0 ? 'left' : 'right')
  mesh.geometry.translate(-shoulder[0], -shoulder[1], -shoulder[2])
  mesh.position.set(...shoulder)
  return mesh
}

interface Puppet {
  id: number
  face: T.Mesh
  chest: T.Group
  left: T.Mesh
  right: T.Mesh
}
const poses = new WeakMap<T.Group, Puppet>()

/** Feet at the origin. +Z points towards the audience. */
export function musician(id: number, low = false): T.Group {
  const root = new T.Group()
  const chest = new T.Group()
  const face = head(id, low)
  face.position.y = 1.493
  chest.add(face, body(id, low))
  root.add(chest)
  let hands: Grip = { right: [-0.531, 1.113, 0.533], left: [0.578, 1.086, 0.383] }
  if (id !== -1) {
    const { mesh } = makeInstrument(id, low)
    hands = positionInstrument(id, mesh)
    const floor = [2, 3, 4, 17, 18, 19, 22, 24, 25, 26].includes(id)
    ;(floor ? root : chest).add(mesh)
  }
  const left = arm(id, 1, hands.left, low),
    right = arm(id, -1, hands.right, low)
  chest.add(left, right)
  poses.set(root, { id, face, chest, left, right })
  return root
}

export function animateMusician(
  model: T.Group,
  time: number,
  activity: number,
  pose: 'idle' | 'play' | 'bow' | 'enter',
) {
  const puppet = poses.get(model)
  if (!puppet) return
  const { id, face, chest, left, right } = puppet
  const phase = time * 2.7 + id * 1.41
  const strike = pose === 'play' ? activity : 0
  const walk = pose === 'enter' ? Math.sin(time * 14) : 0
  const nod = pose === 'bow' ? 1 : 0
  chest.rotation.z = 0.014 * Math.sin(phase) + strike * 0.034 * Math.sin(phase * 1.28) + 0.065 * walk
  chest.rotation.x = nod * 0.157
  chest.position.y = 0.007 * Math.sin(phase) + Math.abs(walk) * 0.097 + 0.014 * strike
  face.rotation.z = 0.041 * Math.sin(phase * 0.62) + 0.067 * strike * Math.sin(phase)
  face.rotation.y = 0.04 * Math.sin(phase * 0.49)
  face.rotation.x = nod * 0.43 + 0.071 * strike - (id >= 5 && id < 17 ? 0.047 : 0.115)
  if (id < 0) {
    right.rotation.x = 0.303 * Math.sin(phase * 2.18) - 0.368 * strike + 0.16 * nod
    right.rotation.z = 0.462 * Math.cos(phase * 1.09)
    left.rotation.x = 0.215 * Math.sin(phase) - 0.219 * strike + 0.334 * nod
  } else if (id < 4) {
    right.rotation.x = (id < 2 ? -0.193 : 0.032) * strike
    right.rotation.y = (id < 2 ? 0.093 : 0.246) * strike
  } else if ([17, 18, 19, 22, 24].includes(id)) {
    left.rotation.x = -0.431 * (1 - strike) * (0.74 + 0.26 * Math.cos(phase * 2))
    right.rotation.x = -0.431 * (1 - strike) * (0.74 - 0.26 * Math.cos(phase * 2))
  } else {
    right.rotation.x = 0.091 * strike
    left.rotation.x = -0.059 * strike
    if (id === 23) left.rotation.y = -0.123 * strike
  }
}
