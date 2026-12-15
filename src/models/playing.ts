import * as T from 'three'
import { type Arm, stickLength, usesMallets } from './arms'
import { type Phrase } from './phrasing'
import { makeInstrument } from './instruments'
import { type P } from './sculpt'

const { sin, cos } = Math
const tool = new T.Vector3(),
  delta = new T.Vector3()
const transform = new T.Matrix4()

/** The moving baton traces a downward beat, a rebound and a small cross-body cue.
 * Its wrist and tip lead the forearm, while the other hand shapes the phrase. */
export function conduct(r: Arm, l: Arm, torso: T.Matrix4, m: Phrase) {
  const { step, playing, breathe, bow, walk, stride, phase } = m
  const beat = 2 * step
  const lift = playing ? 0.5 - 0.5 * cos(beat + 0.35) + 0.12 * sin(beat * 2) : 0.28 + 0.07 * breathe
  const spread = playing ? sin(step + 0.22) : 0.22 * sin(phase)
  const swell = playing ? 0.5 - 0.5 * cos(step * 0.5) : 0.23 + 0.1 * breathe
  r.target.set(
    -0.53 - 0.169 * spread,
    0.88 + 0.44 * lift - 0.26 * bow + 0.13 * stride,
    0.472 + 0.078 * cos(beat) * +playing,
  )
  l.target.set(
    0.476 + 0.144 * swell,
    0.776 + 0.43 * swell - 0.086 * spread - 0.22 * bow - 0.18 * stride,
    0.375 + 0.12 * swell,
  )
  r.direction
    .set(-0.51 - 0.3 * spread, 0.2 + lift * 0.973 - 0.47 * bow, 0.77 - 0.53 * lift + 0.32 * walk)
    .transformDirection(torso)
  l.direction.set(0.91, swell * 0.36, 0.11)
  r.target.applyMatrix4(torso)
  l.target.applyMatrix4(torso)
}

function strike(id: number, hand: Arm, side: number, m: Phrase) {
  const impact = side < 0 ? m.right : m.left
  const rise = 1 - impact
  let x = side * 0.128,
    y = id === 17 ? 0.752 : 0.716,
    z = 0.039
  if (id === 22) {
    x = T.MathUtils.lerp(side * 0.205, m.key, impact)
    z = side * 0.064
    y = 0.843
  } else if (id === 24) {
    const high = side > 0
    x = side * (high ? 0.463 : 0.207)
    y = high ? 1.014 : 0.84
    z = 0.078
  } else if (id === 19) {
    x = side * 0.267
    y = 0.57
    z = 0.294
  }
  // Wrist rolls up between taps. Solve backwards from the head of the
  // mallet, along its fixed length, so fast repeated notes stay connected.
  const length = stickLength(id)
  if (id === 19) {
    hand.direction.set(-side * 0.92, -0.42 + 0.92 * rise, -0.41 + 0.5 * rise)
    tool.set(x, y + 0.284 * rise, z + 0.07 * rise)
  } else {
    hand.direction.set(-side * (id === 24 ? 0.27 : 0.64), -0.51 + 1.14 * rise, 0.84)
    tool.set(x, y + 0.414 * rise, z - 0.038 * rise)
  }
  hand.direction.transformDirection(transform)
  hand.target.copy(tool).applyMatrix4(transform).addScaledVector(hand.direction, -length)
}

export function mount(
  id: number,
  low: boolean,
  root: T.Group,
  chest: T.Group,
  position: (id: number, mesh: T.Mesh) => { left: P; right: P },
) {
  const { mesh, movable } = makeInstrument(id, low, true)
  const grips = position(id, mesh)
  const floor = [2, 3, 4, 17, 18, 19, 22, 24, 25, 26].includes(id)
  const wind = id >= 5 && id < 17
  const origin = mesh.position.clone(),
    base = mesh.rotation.clone()
  const mouth = origin.clone().add(new T.Vector3(0, -1.493, 0))
  ;(floor ? root : chest).add(mesh)
  function play(r: Arm, l: Arm, face: T.Mesh, torso: T.Matrix4, m: Phrase) {
    const { energy, stroke, finger, lilt, accent, pulse, breathe, phase, walk, bow } = m
    const rest = 1 - energy
    const release = 0.101 * rest + 0.038 * walk + 0.087 * bow
    mesh.rotation.copy(base)
    mesh.position.copy(origin)
    if (id === 0 || id === 1) {
      mesh.rotation.z += 0.048 * lilt - 0.14 * rest
      mesh.position.y -= 0.093 * rest
    } else if (id === 2 || id === 3) {
      // Keep the cello/bass pin on the floor, tilting around it.
      mesh.rotation.z += 0.07 * lilt
      mesh.rotation.x += 0.028 * breathe - 0.018 * accent
    } else if (wind) {
      // Rotate the mouthpiece about the head, not the shoulder, and
      // lower it between phrases to catch a breath.
      mesh.position.copy(mouth).applyQuaternion(face.quaternion).add(face.position)
      mesh.position.y -= release
      mesh.position.z += 0.045 * rest
      mesh.rotation.x += 0.029 * breathe - 0.044 * accent
      mesh.rotation.z += 0.032 * lilt + 0.024 * pulse
      if (id < 7 || id >= 12) mesh.rotation.z += (id < 7 ? 0.34 : -0.26) * rest
      if (id >= 7 && id <= 11) mesh.rotation.x += 0.16 * rest
    } else if (id === 20 && movable) {
      // Symmetric motion of the two plates on the crash.
      const offset = 0.145 - 0.31 * (1 - accent)
      mesh.position.x += offset
      mesh.rotation.y = -0.326 + 0.14 * lilt
      movable.position.x = -2 * offset
    } else if (id === 23) {
      mesh.position.y += 0.078 * pulse
      mesh.rotation.y += 0.28 * accent
    }
    mesh.updateMatrix()
    if (floor) transform.copy(mesh.matrix)
    else transform.multiplyMatrices(torso, mesh.matrix)

    function set(hand: Arm, x: number, y: number, z: number) {
      hand.target.set(x, y, z).applyMatrix4(transform)
    }

    r.direction.set(1, 0, 0)
    l.direction.set(1, 0, 0)
    if (id < 4) {
      // Translate the bow along its own axis. Its hair passes through
      // the same point above the bridge throughout each reversal.
      const small = id < 2
      set(r, 0, 0.319, 0.14 + 0.115 * rest)
      r.direction.set(small ? -1 : 1, 0, small ? 0.37 : 0.039).transformDirection(transform)
      r.target.addScaledVector(r.direction, -stroke)
      const vibrato = energy * 0.006 * sin(phase * 14)
      set(l, small ? 0.051 : 0.064, 0.735 - 0.085 * finger + vibrato, -0.023)
    } else if (id === 4) {
      set(r, -0.19 + 0.078 * finger, 0.826 + 0.088 * lilt, 0.07 + 0.105 * (1 - m.right))
      set(l, -0.005 + 0.08 * finger, 1.076 + 0.067 * lilt, -0.08 - 0.092 * (1 - m.left))
    } else if (wind) {
      // Original grips are in chest space. Convert them to the
      // moving instrument's local space once, then add fine fingering.
      r.target.copy(localR)
      l.target.copy(localL)
      if (id === 13 && movable) {
        movable.position.x = energy * (0.105 - 0.125 * finger)
        r.target.set(0.431 + movable.position.x, -0.075, -0.02)
        l.target.set(0.227, -0.086, 0.034)
      } else if (id >= 12 && movable) {
        movable.position.y = -0.036 * accent
        l.target.y -= 0.03 * accent
      } else {
        r.target.y += 0.032 * m.right
        l.target.y += 0.032 * m.left
        r.target.x += finger * 0.018
        l.target.x -= finger * 0.018
      }
      r.target.applyMatrix4(transform)
      l.target.applyMatrix4(transform)
    } else if (usesMallets(id)) {
      strike(id, r, -1, m)
      strike(id, l, 1, m)
    } else if (id === 20 && movable) {
      set(r, -0.267, 0, 0)
      set(l, 0.267 + movable.position.x, 0, 0)
    } else if (id === 21 && movable) {
      const swing = 0.55 * (1 - accent)
      movable.rotation.z = swing
      // Rotate about the hand while bringing the beater to the lower edge.
      delta.set(0.43, 0.218, 0.057)
      tool.copy(delta).applyQuaternion(movable.quaternion)
      movable.position.subVectors(delta, tool)
      movable.position.y += 0.078 * (1 - accent) - 0.058
      set(r, 0, 0.592, 0)
      set(l, 0.43, 0.218 + 0.078 * (1 - accent) - 0.058, 0.057)
    } else if (id === 23) {
      set(r, -0.295, -0.031, 0)
      set(l, 0.124 + 0.211 * (1 - accent), 0.06 + 0.075 * pulse, 0.129)
    } else if (id >= 25) {
      set(r, T.MathUtils.lerp(-0.25, Math.min(m.key, 0), m.right), 0.849 + 0.118 * (1 - m.right), -0.143)
      set(l, T.MathUtils.lerp(0.25, Math.max(m.key, 0), m.left), 0.849 + 0.118 * (1 - m.left), -0.143)
    }
  }
  mesh.updateMatrix()
  const inverse = mesh.matrix.clone().invert()
  const localR = new T.Vector3(...grips.right).applyMatrix4(inverse)
  const localL = new T.Vector3(...grips.left).applyMatrix4(inverse)
  return { grips, play }
}
