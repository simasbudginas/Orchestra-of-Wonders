import * as T from 'three'
import { vec, type P } from './models/sculpt'
import { head, body, shoes, tail } from './models/animals'
import { arm } from './models/arms'
import { conduct, mount } from './models/playing'
import { phrasing, smooth, type Cues, type Pose } from './models/phrasing'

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
    put([-0.277, 1.124, 0.433], [-0.304, 0.04, -1.9], id === 0 ? 0.89 : 1)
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
    put([0, 0.851, 0.615], [0.136, -0.326, -0.122])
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

const poses = new WeakMap<T.Group, ReturnType<typeof rig>>()

function rig(id: number, low: boolean, root: T.Group) {
  // Feet stay grounded as the torso pivots from the hips.
  const hips = new T.Group()
  hips.name = 'hips'
  const chest = new T.Group()
  chest.position.y = -0.405
  hips.add(chest)
  const { mesh: face, eyes, ears } = head(id, low)
  face.position.y = 1.493
  chest.add(face, body(id, low))
  const plume = tail(id, low)
  if (plume) chest.add(plume)
  const legs = shoes(low)
  root.add(hips, ...legs)
  const instrument = id === -1 ? undefined : mount(id, low, root, chest, positionInstrument)
  const right = arm(root, id, -1, low, instrument?.grips.right ?? [-0.531, 1.113, 0.533])
  const left = arm(root, id, 1, low, instrument?.grips.left ?? [0.578, 1.086, 0.383])
  return { id, face, eyes, ears, plume, legs, hips, chest, instrument, left, right }
}

/** Feet at the origin. +Z points towards the audience. */
export function musician(id: number, low = false): T.Group {
  const root = new T.Group()
  poses.set(root, rig(id, low, root))
  animateMusician(root, 0, 0, 'idle')
  return root
}

const torso = new T.Matrix4()
const { sin, cos, abs, max } = Math
export function animateMusician(model: T.Group, time: number, activity: number, pose: Pose, cues: Cues = {}) {
  const puppet = poses.get(model)
  if (!puppet) return
  const { id, face, eyes, ears, plume, legs, hips, chest, instrument, left, right } = puppet
  const music = phrasing(id, time, activity, pose, cues)
  const { playing, walk, bow, salutation, phase, breathe, lilt, stride, pulse, accent, step } = music
  const wind = id >= 5 && id < 17
  const gesture = id === -1
  const floor = (id >= 2 && id <= 4) || id >= 17
  const strong = playing ? 1 : 0
  const range = gesture ? 1.26 : floor ? 0.74 : 1
  const turn = sin(0.59 * phase + 0.61)
  const tuck = salutation * 0.16
  const weight = playing ? 0.5 - 0.5 * cos(step - 0.1) : 0
  const roll = (0.098 * lilt + 0.024 * turn) * range

  hips.rotation.set(
    0.307 * bow + 0.044 * walk + 0.014 * breathe - 0.031 * pulse + tuck,
    0.048 * turn + 0.125 * lilt * range + 0.135 * stride,
    roll + 0.09 * stride,
  )
  hips.position.set(
    0.03 * lilt + 0.039 * stride,
    0.405 + 0.014 * breathe + 0.078 * abs(stride) + 0.021 * weight - 0.036 * pulse - 0.028 * bow,
    0,
  )
  face.rotation.set(
    0.291 * bow +
      0.024 * breathe +
      0.035 * walk +
      0.11 * salutation +
      (floor ? 0.071 : wind ? -0.012 : -0.087) +
      0.054 * pulse +
      0.028 * accent,
    (wind ? 0.041 : 0.119) * sin(0.66 * phase) - 0.069 * lilt + 0.052 * stride,
    -0.43 * roll + 0.062 * sin(0.97 * phase) + 0.034 * strong * sin(step - 0.77),
  )

  // Each character blinks independently of note rate. Eye reflections travel
  // with the pupils as the animal looks from the page to the conductor.
  const period = 3.12 + ((id + 1) % 6) * 0.347
  const since = ((cues.bodyTime ?? time) + 0.74 + (id + 1) * 1.759) % period
  const blink = cues.reduced ? 0 : 1 - smooth(abs(since - 0.11), 0.019, 0.113)
  eyes.scale.y = 1 - 0.934 * max(blink, bow * 0.77)
  eyes.position.x = 0.007 * sin(0.86 * phase)
  for (const ear of ears) {
    const side = Math.sign(ear.position.x)
    const flop = sin(phase * 1.52 + side * 0.61)
    ear.rotation.z = 0.054 * flop + 0.119 * stride + side * (0.138 * bow + 0.071 * blink + 0.07 * pulse)
    ear.rotation.x = 0.066 * flop - 0.094 * stride + 0.099 * strong * sin(step * 2 - 0.79)
  }
  if (plume) {
    plume.rotation.y = (gesture ? 0.407 : 0.28) * sin(phase * 1.16) + 0.078 * lilt
    plume.rotation.z = 0.152 * cos(phase * 1.16) + 0.093 * stride
  }
  for (const leg of legs) {
    const side = Math.sign(leg.position.x)
    const swing = side * stride
    const toe =
      strong * (id === 24 && side < 0 ? 0.29 * music.kick : 0.115 * (side > 0 ? weight : 1 - weight))
    leg.position.y = 0.39 + max(0, swing) * 0.137
    leg.rotation.x = toe + 0.305 * swing
    leg.rotation.z = 0.198 * swing - 0.023 * lilt
  }

  hips.updateMatrix()
  chest.updateMatrix()
  torso.multiplyMatrices(hips.matrix, chest.matrix)
  if (instrument) instrument.play(right, left, face, torso, music)
  else conduct(right, left, torso, music)
  right.place(torso)
  left.place(torso)
}
