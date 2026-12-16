import * as T from 'three'
import { Sculpt, gold, light, cream, ink, sides, type P } from '../models/sculpt'

const midnight = 0x181831,
  enamel = 0x373a69
const keyWidth = 0.067
// Looking over the player's shoulder: high notes are on her right (-X).
const keys = Array.from({ length: 37 }, (_, i) => {
  const offset = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6][i % 12] + 7 * Math.floor(i / 12)
  return { x: (10.5 - offset) * keyWidth, black: !Number.isInteger(offset) }
})

function cabinet(s: Sculpt) {
  const shape = new T.Shape()
  shape.moveTo(-0.813, 0.81)
  shape.lineTo(-0.813, 1.105)
  shape.bezierCurveTo(-0.813, 1.575, 0.045, 1.33, 0.115, 1.885)
  shape.bezierCurveTo(0.168, 2.218, 0.813, 2.125, 0.813, 1.823)
  shape.lineTo(0.813, 0.81)
  shape.closePath()
  // Rotate a solid and its gilded edge about the same hinge.
  const layer = (tint: number, top: number, depth: number, angle = 0) => {
    const geometry = new T.ExtrudeGeometry(shape, {
      depth,
      bevelSegments: 2,
      bevelThickness: 0.008,
      bevelSize: 0.008,
    })
    geometry
      .rotateX(Math.PI / 2)
      .translate(-0.813, 0, 0)
      .rotateZ(-angle)
      .translate(0.813, top, 0)
    s.shape(geometry, tint, [0, 0, 0])
    geometry.dispose()
  }
  layer(midnight, 1.075, 0.325)
  layer(gold, 0.773, 0.012)
  layer(enamel, 1.095, 0.032)
  layer(gold, 1.108, 0.008)
  layer(0x7d463c, 1.125, 0.014)
  const angle = 0.643
  layer(midnight, 1.167, 0.052, angle)
  layer(gold, 1.137, 0.013, angle)
  layer(0x797dbf, 1.114, 0.012, angle)
  // Star marquetry on the underside of the raised lid.
  const star = new T.Shape()
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      r = i % 2 ? 0.24 : i % 4 ? 0.61 : 1
    star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  star.closePath()
  const ornament = new T.ExtrudeGeometry(star, { depth: 0.014, bevelEnabled: false })
  const orient = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, -angle, 'ZXY'))
  for (const [x, z, r] of [
    [-0.157, 1.19, 0.166],
    [-0.424, 1.19, 0.067],
    [0.114, 1.19, 0.064],
    [0.342, 1.452, 0.1],
  ]) {
    const center: P = [0.813 + (x - 0.813) * Math.cos(angle), 1.085 - (x - 0.813) * Math.sin(angle), z]
    s.shape(ornament, gold, center, [r, r, 1], orient)
    if (r > 0.1) s.shape(new T.TorusGeometry(0.181, 0.006, 6, 36), light, center, [1, 1, 1], orient)
  }
  // Prop and a fan of strings over the soundboard.
  s.rod(gold, [-0.708, 1.13, 1.18], [-0.38, 2.018, 1.086], 0.018)
  for (let i = 0; i < 27; i++) {
    const x = (i - 13) * 0.053
    s.rod(
      i % 5 ? light : gold,
      [x, 1.136, 0.873],
      [x + 0.035, 1.136, 1.272 + 0.705 * (i / 26) ** 2],
      i % 5 ? 0.005 : 0.015,
    )
  }
  s.block(midnight, [0, 0.794, 0.662], [1.658, 0.128, 0.39], 0.025)
  s.block(gold, [0, 0.758, 0.659], [1.668, 0.017, 0.399], 0.006)
  s.block(gold, [0, 0.964, 0.798], [1.496, 0.014, 0.04])
  for (const side of sides) {
    s.block(enamel, [side * 0.783, 0.893, 0.65], [0.088, 0.128, 0.357], 0.022)
    s.block(gold, [side * 0.784, 0.93, 0.66], [0.092, 0.014, 0.35], 0.007)
  }
  // Inlaid lyre on the fallboard.
  for (const side of sides) {
    s.curve(
      gold,
      0.012,
      [0, 0.988, 0.795],
      [side * 0.062, 1.009, 0.795],
      [side * 0.056, 1.087, 0.795],
      [side * 0.09, 1.1, 0.795],
    )
    s.rod(light, [side * 0.02, 1.001, 0.795], [side * 0.02, 1.065, 0.795], 0.005)
  }
  s.block(gold, [0, 1.064, 0.795], [0.14, 0.014, 0.014])
}

function furniture(s: Sculpt) {
  for (const [x, z, height] of [
    [-0.724, 0.969, 0.75],
    [0.724, 0.969, 0.75],
    [0.446, 1.881, 0.75],
    [-0.25, 0, 0.445],
    [0.25, 0, 0.445],
  ]) {
    const base = height * 0.075
    s.rod(midnight, [x, base, z], [x, height, z], 0.029, 0.073)
    s.ball(gold, [x, base, z], [0.045, 0.044, 0.045])
    for (const y of [0.23, 0.82, 0.95])
      s.rod(gold, [x, height * y, z], [x, height * y + 0.021, z], 0.04 + y * 0.045)
  }
  s.block(midnight, [0, 0.43, 0], [0.614, 0.091, 0.389], 0.042)
  s.block(gold, [0, 0.449, 0], [0.618, 0.017, 0.398], 0.008)
  s.block(0x9d2456, [0, 0.502, 0], [0.651, 0.11, 0.44], 0.052)
  for (const side of sides) s.rod(gold, [side * 0.108, 0.17, 0.842], [side * 0.198, 0.747, 1.051], 0.02)
  s.block(enamel, [0, 0.136, 0.853], [0.32, 0.081, 0.197], 0.026)
  for (let i = -1; i <= 1; i++)
    s.block(gold, [i * 0.1, 0.081, 0.714], [0.065, 0.044, 0.191], 0.017, [-0.35, 0, 0])
}

export function grand(scene: T.Scene) {
  const s = new Sculpt(false, true)
  cabinet(s)
  furniture(s)
  scene.add(s.build('Concert grand'))
  const keyboard = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshPhongMaterial(), keys.length)
  keyboard.frustumCulled = false
  scene.add(keyboard)
  const matrix = new T.Matrix4(),
    tint = new T.Color()
  function setKey(index: number, pressed: boolean) {
    const { x, black } = keys[index]
    matrix.makeScale(keyWidth * (black ? 0.59 : 0.955), black ? 0.052 : 0.066, black ? 0.193 : 0.324)
    matrix.setPosition(x, (black ? 0.945 : 0.89) - (pressed ? 0.02 : 0), black ? 0.709 : 0.647)
    keyboard.setMatrixAt(index, matrix)
    keyboard.setColorAt(index, tint.setHex(pressed ? gold : black ? ink : cream))
    keyboard.instanceMatrix.needsUpdate = true
    keyboard.instanceColor!.needsUpdate = true
  }
  keys.forEach((_, i) => setKey(i, false))
  let previous = -1
  return (pitch?: number) => {
    const index = pitch === undefined ? -1 : Math.round(T.MathUtils.clamp(pitch, 48, 84)) - 48
    if (index !== previous) {
      if (previous >= 0) setKey(previous, false)
      if (index >= 0) setKey(index, true)
      previous = index
    }
    return keys[index]
  }
}
