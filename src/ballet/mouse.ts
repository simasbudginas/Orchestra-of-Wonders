import * as T from 'three'
import { Sculpt, gold, sides, tau, type P } from '../models/sculpt'
import type { Pose } from './motion'

const costumes = [
  { fur: 0xffe6c6, velvet: 0xd92564, silk: 0xfa5084, lace: 0xffbcd3 },
  { fur: 0xe6e1ef, velvet: 0x6540b2, silk: 0x9a71ea, lace: 0xe6c6ff },
  { fur: 0xe5ae79, velvet: 0x08788b, silk: 0x13bfb1, lace: 0xb8ffec },
]
type Costume = (typeof costumes)[number]
const ivory = 0xfff6e1,
  brown = 0x321732,
  blush = 0xfa917d
const smooth = new T.SphereGeometry(1, 36, 26)
const { PI, sin, cos } = Math
function flower(s: Sculpt, [x, y, z]: P, { silk, velvet }: Costume) {
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    s.ball(i % 2 ? silk : velvet, [x + 0.05 * sin(a), y + 0.05 * cos(a), z], [0.037, 0.052, 0.038], -a)
  }
  s.ball(gold, [x, y, z + 0.04], 0.036)
  s.ball(ivory, [x - 0.01, y + 0.012, z + 0.066], 0.012)
}
function face(palette: Costume) {
  const { fur, silk } = palette
  const head = new Sculpt()
  const eyes = new Sculpt()
  head.shape(smooth, fur, [0, 0, 0], [0.345, 0.32, 0.298])
  for (const s of sides) {
    const ang = s * 0.18
    head.shape(smooth, fur, [s * 0.304, 0.234, -0.07], [0.195, 0.221, 0.102], [0.09, ang, -s * 0.55])
    head.shape(smooth, 0xf5a696, [s * 0.322, 0.244, 0.004], [0.153, 0.171, 0.046], [0.1, ang, -s * 0.55])
    head.shape(smooth, 0xffb9b0, [s * 0.327, 0.247, 0.019], [0.135, 0.153, 0.036], [0.13, ang, -s * 0.55])
    // A row of hand-sewn stitches on the rim.
    for (let i = -1; i < 12; i++) {
      const a = i * 0.29
      head.ball(ivory, [s * (0.325 + 0.144 * sin(a)), 0.245 + 0.16 * cos(a), 0.04 - 0.022 * sin(a)], 0.007)
    }
    head.ball(fur, [s * 0.155, -0.099, 0.175], [0.157, 0.143, 0.103], 0, true)
    head.ball(blush, [s * 0.22, -0.074, 0.263], [0.062, 0.032, 0.012], s * 0.21, true)
    head.curve(
      0x875540,
      0.009,
      [s * 0.082, 0.159, 0.248],
      [s * 0.128, 0.174, 0.218],
      [s * 0.167, 0.16, 0.193],
    )
    eyes.shape(smooth, brown, [s * 0.135, 0, 0.263], [0.054, 0.076, 0.032], [0, s * 0.32, -s * 0.07])
    eyes.ball(0x784032, [s * 0.135, -0.034, 0.282], [0.037, 0.031, 0.015])
    eyes.ball(0x1d152c, [s * 0.134, 0.003, 0.278], [0.041, 0.055, 0.022])
    eyes.ball(0xffffff, [s * 0.133 - 0.014, 0.03, 0.301], 0.018)
    eyes.ball(0xffebbc, [s * 0.134 + 0.015, -0.029, 0.3], 0.008)
    for (let k = 0; k < 2; k++)
      eyes.curve(
        brown,
        0.006,
        [s * 0.16, 0.033 + k * 0.013, 0.257],
        [s * 0.188, 0.033 + k * 0.013, 0.25],
        [s * (0.215 - k * 0.013), 0.045 + k * 0.021, 0.236],
      )
    for (let k = -1; k <= 1; k++) {
      head.curve(
        0x935e54,
        0.0031,
        [s * 0.091, -0.118 + 0.014 * k, 0.36],
        [s * 0.245, -0.12 + 0.043 * k, 0.324],
        [s * 0.405, -0.13 + 0.074 * k, 0.239],
      )
      head.ball(0xaf6a50, [s * (0.074 + 0.014 * k), -0.105 + k * 0.021, 0.374], 0.005)
    }
  }
  head.ball(0x66223b, [0, -0.165, 0.292], [0.08, 0.063, 0.042], 0, true)
  head.ball(0xff877f, [0, -0.193, 0.321], [0.04, 0.023, 0.013])
  head.shape(smooth, ivory, [0, -0.095, 0.275], [0.153, 0.081, 0.115])
  head.shape(smooth, 0xc84864, [0, -0.047, 0.376], [0.057, 0.042, 0.04])
  head.ball(0xffd7ba, [-0.012, -0.03, 0.411], [0.016, 0.009, 0.006])
  // Tiny gilt crown, pearls and star.
  head.ring(gold, [0, 0.299, 0.03], 0.15, 0.016)
  for (let k = -2; k <= 2; k++) {
    const x = k * 0.064,
      y = 0.42 - 0.036 * Math.abs(k),
      z = 0.167 - 0.027 * k * k
    head.curve(gold, 0.011, [x - 0.036, 0.295, z - 0.011], [x, y, z], [x + 0.036, 0.295, z - 0.011])
    head.ball(silk, [x, y - 0.048, z], [0.021, 0.031, 0.019])
    head.ball(ivory, [x, y, z], 0.017)
  }
  const star = new T.Shape()
  for (let i = 0; i <= 10; i++) {
    const r = i % 2 ? 0.027 : 0.062
    star[i ? 'lineTo' : 'moveTo'](r * sin((i * PI) / 5), r * cos((i * PI) / 5))
  }
  head.shape(
    new T.ExtrudeGeometry(star, { depth: 0.012, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 2 }),
    gold,
    [0, 0.433, 0.168],
  )
  flower(head, [-0.255, 0.228, 0.143], palette)
  return { head: head.build('face'), eyes: eyes.build('eyes') }
}

// A fluted two-tier skirt. The outer hem follows the folds of both layers.
function tutu({ velvet, silk, lace }: Costume) {
  const verts: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const n = 144
  for (const layer of [0, 1]) {
    const start = verts.length / 3
    const bands = layer
      ? [
          [0, velvet],
          [0.42, silk],
          [0.76, silk],
          [0.79, gold],
          [0.82, silk],
          [0.93, lace],
          [0.965, gold],
          [1, lace],
        ]
      : [
          [0, lace],
          [0.75, lace],
          [0.93, ivory],
          [1, lace],
        ]
    for (const [j, [v, tint]] of bands.entries()) {
      for (let i = 0; i <= n; i++) {
        const a = (tau * i) / n,
          fold = cos(18 * a + layer * 0.8)
        const r = 0.155 + v * (0.361 + layer * 0.033) + v * v * 0.019 * fold
        const height =
          0.104 -
          (layer ? 0.18 : 0.232) * v ** 1.95 +
          v * (fold * 0.027 + 0.013 * sin(9 * a)) -
          0.032 * (1 - layer)
        verts.push(r * sin(a), height, r * cos(a))
        const col = new T.Color(tint).multiplyScalar(0.91 + 0.17 * fold)
        colors.push(col.r, col.g, col.b)
        if (i && j) {
          const b = start + j * (n + 1) + i
          indices.push(b - 1, b, b - n - 2, b - n - 2, b, b - n - 1)
        }
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return new T.Mesh(
    g,
    new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 27, specular: 0x513833 }),
  )
}
function costume(palette: Costume) {
  const { fur, silk, velvet, lace } = palette
  const body = new Sculpt()
  body.rod(fur, [0, 0.4, 0], [0, 0.625, 0], 0.168, 0.086)
  body.shape(smooth, velvet, [0, 0.23, 0], [0.187, 0.315, 0.149])
  body.ball(silk, [0, 0.382, 0.004], [0.222, 0.149, 0.153], 0, true)
  body.ring(gold, [0, 0.098, 0], 0.177, 0.016)
  for (const s of sides) {
    body.curve(
      gold,
      0.011,
      [0, 0.137, 0.145],
      [s * 0.11, 0.272, 0.125],
      [s * 0.148, 0.454, 0.102],
      [s * 0.2, 0.494, 0.063],
    )
    body.curve(lace, 0.015, [0, 0.378, 0.16], [s * 0.095, 0.438, 0.137], [s * 0.174, 0.48, 0.081])
    body.ball(lace, [s * 0.215, 0.484, 0.002], [0.087, 0.079, 0.094])
    body.ball(silk, [s * 0.217, 0.49, 0.032], [0.074, 0.069, 0.081])
    for (let i = 0; i < 4; i++)
      body.ball(ivory, [s * (0.025 + i * 0.023), 0.42 + 0.02 * i, 0.155 - 0.011 * i], 0.013)
    body.ball(lace, [s * 0.14, 0.12, -0.151], [0.122, 0.062, 0.047], s * 0.32)
  }
  body.ball(gold, [0, 0.35, 0.157], [0.042, 0.059, 0.02])
  body.ball(silk, [0, 0.351, 0.174], [0.027, 0.041, 0.013])
  body.ball(ivory, [-0.007, 0.364, 0.187], 0.009)
  const tail = new Sculpt()
  tail.curve(
    0xe99d90,
    0.016,
    [0, 0, 0],
    [0.03, -0.163, -0.17],
    [0.24, -0.26, -0.285],
    [0.62, -0.155, -0.32],
    [0.686, 0.032, -0.26],
    [0.629, 0.085, -0.232],
  )
  return { body: body.build('bodice'), tail: tail.build('tail'), skirt: tutu(palette) }
}

const axis = new T.Vector3(0, 1, 0)
function limb(root: T.Group, palette: Costume, kind: 'thigh' | 'shin' | 'arm' | 'wrist' | 'paw' | 'shoe') {
  const s = new Sculpt()
  const { fur, silk, lace, velvet } = palette
  const [radius, end, length] = {
    thigh: [0.077, 0.058, 0.46],
    shin: [0.059, 0.044, 0.46],
    arm: [0.061, 0.046, 0.33],
    wrist: [0.048, 0.039, 0.3],
    paw: [0.041, 0.046, 0.13],
    shoe: [0.063, 0.05, 0.235],
  }[kind]
  const color = kind === 'shoe' ? silk : fur
  const base: P = [0, 0, 0],
    tip: P = [0, length, 0]
  s.rod(color, base, tip, radius, end)
  s.ball(color, base, radius)
  s.ball(color, tip, end)
  if (kind === 'paw') s.ball(fur, [0, 0.082, 0], [0.053, 0.066, 0.049])
  if (kind === 'shoe') {
    s.ring(velvet, [0, 0.194, 0], 0.052, 0.005)
    s.ring(lace, [0, 0.075, 0], 0.058, 0.009)
  }
  if (kind === 'shin') {
    for (const side of sides) {
      const curve: P[] = []
      for (let j = 0; j <= 12; j++)
        curve.push([0.05 * cos(j * 0.44), 0.3 + 0.012 * j, 0.05 * sin(j * 0.44) * side])
      s.curve(lace, 0.009, ...curve)
    }
    s.ring(silk, [0, 0.295, 0], 0.05, 0.011)
    s.ring(lace, [0, 0.276, 0], 0.05, 0.006)
  }
  const mesh = s.build(kind)
  root.add(mesh)
  const dir = new T.Vector3()
  return (a: T.Vector3, b: T.Vector3) => {
    mesh.position.copy(a)
    dir.subVectors(b, a)
    mesh.scale.y = dir.length() / length
    mesh.quaternion.setFromUnitVectors(axis, dir.normalize())
  }
}

export function mouse(variant: number) {
  const palette = costumes[variant]
  const root = new T.Group()
  const { head, eyes } = face(palette)
  const { body, tail, skirt } = costume(palette)
  head.add(eyes)
  eyes.position.y = 0.044
  body.add(tail)
  tail.position.set(0, 0.01, -0.156)
  root.add(body, head, skirt)
  const limbs = sides.map(() => ({
    upper: limb(root, palette, 'arm'),
    lower: limb(root, palette, 'wrist'),
    paw: limb(root, palette, 'paw'),
    thigh: limb(root, palette, 'thigh'),
    shin: limb(root, palette, 'shin'),
    shoe: limb(root, palette, 'shoe'),
  }))
  const update = (p: Pose, angle: number, t: number) => {
    root.rotation.y = p.turn + angle
    head.position.set(0, 0.83, 0).applyQuaternion(p.torso).add(p.hip)
    head.quaternion.copy(p.head)
    const blink = (t + variant * 0.87) % 3.78
    eyes.scale.y = 1 - 0.96 * Math.max(0, 1 - Math.abs(blink - 0.12) / 0.095)
    body.position.copy(p.hip)
    body.quaternion.copy(p.torso)
    tail.rotation.set(0.11 * sin(t * 3), 0.15 * sin(t * 2), 0.08 * sin(t * 5))
    skirt.position.copy(p.hip)
    skirt.quaternion.identity().slerp(p.torso, 0.44)
    skirt.rotateY(0.09 * sin(t * 4) + 0.37 * p.flare)
    skirt.scale.set(1 + 0.11 * p.flare, 1 - 0.34 * p.flare, 1 + 0.11 * p.flare)
    for (const [i, rig] of limbs.entries()) {
      const a = p.arms[i],
        l = p.legs[i]
      rig.upper(a.shoulder, a.elbow)
      rig.lower(a.elbow, a.wrist)
      rig.paw(a.wrist, a.tip)
      rig.thigh(l.hip, l.knee)
      rig.shin(l.knee, l.ankle)
      rig.shoe(l.ankle, l.toe)
    }
  }
  return { root, update }
}
