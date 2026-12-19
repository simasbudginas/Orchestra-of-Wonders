import { Quaternion, Vector3 } from 'three'
import type { Pose } from './motion'

const paints = [
  { fur: '#fff1d9', edge: '#bf856e', silk: '#e73776', shine: '#ffbad3', fold: '#911748' },
  { fur: '#eaeaef', edge: '#827496', silk: '#9365e8', shine: '#e7d0ff', fold: '#522880' },
  { fur: '#f1c394', edge: '#ac6254', silk: '#1abaaa', shine: '#bcfff0', fold: '#076176' },
]
const gold = '#ffcb65',
  pearl = '#fff7d9'
const tau = Math.PI * 2
const up = new Vector3(0, 1, 0)
const v = (x: number, y: number, z = 0) => new Vector3(x, y, z)
type Point = Pick<Vector3, 'x' | 'y'>
type Paint = string | CanvasGradient

// The software renderer shares the articulated 3D skeleton with WebGL. Canvas
// units are stage units, with the origin at floor level and +Y pointing up.
export function drawMouse(
  c: CanvasRenderingContext2D,
  p: Pose,
  variant: number,
  angle: number,
  time: number,
) {
  const { fur, edge, silk, shine, fold } = paints[variant]
  const yaw = new Quaternion().setFromAxisAngle(up, p.turn + angle)
  const project = (point: Vector3) => point.clone().applyQuaternion(yaw)
  const hips = project(p.hip)
  const frame = (base: Vector3, rotation: Quaternion) => {
    const q = yaw.clone().multiply(rotation)
    return (x: number, y: number, z = 0) => v(x, y, z).applyQuaternion(q).add(base)
  }
  const body = frame(hips, p.torso)
  const head = body(0, 0.83)
  const face = frame(head, p.head)
  const side = Math.sign(face(1, 0).z - head.z) || 1
  const sides = [-side, side]
  c.save()
  c.lineCap = c.lineJoin = 'round'

  function fill(color: Paint, outline?: Paint, width = 0.007) {
    c.fillStyle = color
    c.fill()
    if (outline) stroke(outline, width)
  }
  function stroke(color: Paint, width: number) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  function line(color: Paint, width: number, ...points: Point[]) {
    c.beginPath()
    for (const point of points) c.lineTo(point.x, point.y)
    stroke(color, width)
  }
  function oval(at: Point, rx: number, ry: number, color: Paint, tilt = 0, outline?: Paint) {
    c.beginPath()
    c.ellipse(at.x, at.y, rx, ry, tilt, 0, tau)
    fill(color, outline)
  }
  function stops(g: CanvasGradient, colors: string[]) {
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
    return g
  }
  function velvet(at: Point, r: number, ...colors: string[]) {
    return stops(c.createRadialGradient(at.x - r * 0.24, at.y + r * 0.38, 0.002, at.x, at.y, r), colors)
  }
  function sparkle(at: Point, size: number, n: number) {
    c.beginPath()
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n,
        r = i % 2 ? size * 0.45 : size
      c.lineTo(at.x + Math.sin(a) * r, at.y + Math.cos(a) * r)
    }
    c.closePath()
    fill(pearl, gold, 0.006)
  }

  // Orient the paint across each limb, even when a limb swings toward
  // the viewer and its length on screen is close to zero.
  function segment(a: Vector3, b: Vector3, width: number, colors: string[], rim: string) {
    const dx = b.x - a.x,
      dy = b.y - a.y
    const lens = Math.hypot(dx, dy)
    const scale = (width * 0.5) / Math.max(0.0001, lens)
    const nx = lens < 0.0001 ? width * 0.5 : -dy * scale,
      ny = dx * scale
    const light = stops(c.createLinearGradient(a.x - nx, a.y - ny, a.x + nx, a.y + ny), colors)
    line(rim, width + 0.012, a, b)
    line(light, width, a, b)
  }
  const soft = [edge, fur, fur, edge]
  // A continuous, softly tapered silhouette avoids visible seams at the
  // joints. Build nested strokes along each link, using the same rig and
  // camera projection as the turns, the foot contacts and the hands.
  function limb(a: Vector3, b: Vector3, d: Vector3, width: number) {
    for (const [color, padding] of [
      [edge, 0.01],
      ['#f5c4aa', 0],
      [fur, -0.014],
      [pearl, -0.059],
    ] as const) {
      const first = width + padding,
        second = width * 0.82 + padding
      const inner = b.clone().lerp(a, 0.2)
      line(color, first, a, inner)
      line(color, (first + second) / 2, inner, b)
      line(color, second, b, d)
    }
  }
  // The heel follows the ankle. Taper the shoe to a rounded satin point.
  function slipper(a: Vector3, b: Vector3) {
    const length = Math.hypot(b.x - a.x, b.y - a.y)
    c.save()
    c.translate(a.x, a.y)
    c.rotate(Math.atan2(b.y - a.y, b.x - a.x))
    const light = stops(c.createLinearGradient(0, -0.065, 0, 0.065), [fold, silk, shine, silk, fold])
    c.beginPath()
    c.moveTo(-0.035, 0)
    c.bezierCurveTo(-0.035, -0.077, length * 0.4, -0.062, length, -0.047)
    c.quadraticCurveTo(length + 0.086, 0, length, 0.047)
    c.bezierCurveTo(length * 0.4, 0.025, -0.035, 0.084, -0.035, 0)
    fill(light, fold)
    line(shine, 0.012, v(length * 0.72, 0.008), v(length, 0.012))
    c.restore()
  }
  function leg({ hip, knee, ankle, toe }: Pose['legs'][number]) {
    const a = project(hip),
      b = project(knee),
      d = project(ankle),
      e = project(toe)
    limb(a, b, d, 0.128)
    const around = (f: number, side: number) => {
      const x = b.x - d.x,
        y = b.y - d.y
      const w = (side * 0.054) / Math.max(0.17, Math.hypot(x, y))
      return v(d.x + x * f + y * w, d.y + y * f - x * w)
    }
    for (const i of [-1, 1]) {
      const points = [around(0.02, i), around(0.19, -i), around(0.36, i)]
      line(silk, 0.022, ...points)
      line(shine, 0.008, ...points)
    }
    line(silk, 0.026, around(0.37, -1), around(0.37, 1))
    slipper(d, e)
    const bow = around(0.13, 0)
    for (const i of [-1, 1]) oval(v(bow.x + i * 0.032, bow.y + 0.014), 0.033, 0.018, shine, i * 0.56, silk)
    oval(bow, 0.018, 0.018, gold)
  }
  function arm({ shoulder, elbow, wrist, tip }: Pose['arms'][number]) {
    const a = project(shoulder),
      b = project(elbow),
      d = project(wrist),
      e = project(tip)
    limb(a, b, d, 0.099)
    const paw = d.clone().lerp(e, 0.51)
    oval(
      paw,
      Math.max(0.047, 0.025 + 0.49 * Math.hypot(e.y - d.y, e.x - d.x)),
      0.047,
      velvet(paw, 0.1, pearl, fur, edge),
      Math.atan2(e.y - d.y, e.x - d.x),
      edge,
    )
    const thumb = d.clone().lerp(e, 0.33)
    thumb.y += 0.035
    oval(thumb, 0.031, 0.03, fur)
    const cuff = Math.atan2(d.y - b.y, d.x - b.x)
    oval(d, 0.016, 0.05, gold, cuff, fold)
    oval(d, 0.009, 0.04, pearl, cuff)
    oval(a, 0.082, 0.071, velvet(a, 0.09, shine, silk, fold))
    for (const i of [-1, 0, 1]) oval(v(a.x + i * 0.038, a.y - 0.032), 0.03, 0.018, shine, i * 0.4, silk)
  }
  function dress() {
    const neck = body(0, 0.53)
    segment(body(0, 0.38), body(0, 0.65), 0.176, soft, edge)
    c.save()
    c.translate(hips.x, hips.y)
    c.rotate(Math.atan2(hips.x - neck.x, neck.y - hips.y))
    const height = hips.distanceTo(neck)
    const satinLight = stops(c.createLinearGradient(-0.2, 0, 0.2, 0), [fold, silk, shine, silk, fold])
    c.beginPath()
    c.moveTo(-0.2, height - 0.05)
    c.quadraticCurveTo(-0.145, 0.25, -0.2, 0.03)
    c.lineTo(0.2, 0.03)
    c.quadraticCurveTo(0.145, 0.25, 0.2, height - 0.05)
    c.quadraticCurveTo(0, height + 0.05, -0.2, height - 0.05)
    fill(satinLight, fold)
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(s * 0.178, 0.452)
      c.quadraticCurveTo(s * 0.07, 0.45, 0, 0.31)
      stroke(gold, 0.016)
    }
    sparkle(v(0, 0.355), 0.052, 5)
    c.restore()
    const waist = body(0, 0.105)
    c.save()
    c.translate(waist.x, waist.y)
    c.rotate(0.5 * Math.atan2(hips.x - neck.x, neck.y - hips.y))
    const width = 0.46 + 0.054 * p.flare
    const drop = 0.18 - 0.057 * p.flare
    for (let layer = 1; layer >= 0; layer--) {
      const r = width - layer * 0.046,
        h = drop + layer * 0.065
      const lace = stops(c.createLinearGradient(0, 0.04, 0, -h - 0.06), [
        fold,
        silk,
        layer ? shine : silk,
        layer ? pearl : shine,
      ])
      c.beginPath()
      c.moveTo(-0.155, 0.018)
      c.bezierCurveTo(-0.24, -0.05, -r, -0.08, -r, -h)
      c.bezierCurveTo(-r * 0.64, -h - 0.09, r * 0.64, -h - 0.09, r, -h)
      c.bezierCurveTo(r, -0.08, 0.24, -0.05, 0.155, 0.018)
      fill(lace, layer ? shine : fold)
      for (let j = -5; j <= 5; j++) {
        const s = j / 5.5,
          x = s * r,
          y = -h - 0.059 * (1 - s * s)
        c.beginPath()
        c.moveTo(s * 0.16, 0.01)
        c.quadraticCurveTo(s * r * 0.68, -0.08, x - 0.04, y)
        c.quadraticCurveTo(x, y - 0.042, x + 0.04, y)
        c.quadraticCurveTo(s * r * 0.64, -0.11, s * 0.16, 0.01)
        fill(layer ? '#ffebff70' : '#fff6f446')
        c.beginPath()
        c.moveTo(x - 0.04, y)
        c.quadraticCurveTo(x, y - 0.032, x + 0.04, y)
        stroke(layer ? pearl : gold, 0.012)
        if (!layer) {
          oval(v(x, y + 0.017), 0.009, 0.009, pearl)
          if (j % 2 === 0) sparkle(v(0.68 * x, y + 0.089), 0.017, 4)
        }
      }
    }
    line(fold, 0.054, v(-0.148, 0), v(0.148, 0))
    line(gold, 0.033, v(-0.148, 0.008), v(0.148, 0.008))
    oval(v(0, 0), 0.049, 0.044, velvet(v(0, 0), 0.054, pearl, silk, fold), 0, gold)
    c.restore()
  }

  function ear(s: number) {
    const at = face(s * 0.265, 0.22, -0.056)
    const w = 0.214 - 0.08 * Math.abs(face(0, 0, 1).x - head.x)
    oval(at, w, 0.219, velvet(at, 0.25, pearl, fur, edge), 0, edge)
    oval(at, w * 0.78, 0.165, velvet(at, 0.18, '#ffded3', '#f69bad', '#b55b76'))
    c.setLineDash([0.012, 0.013])
    stroke('#ffe5c0', 0.007)
    c.setLineDash([])
  }

  function portrait() {
    for (const s of sides) ear(s)
    oval(head, 0.339, 0.321, velvet(head, 0.36, '#fffdf3', fur, fur, edge), 0, edge)
    if (face(0, 0, 0.31).z > head.z) {
      // A sweep of fur follows the head through its spotting turn.
      for (const n of [-1, 0, 1]) {
        const a = face(n * 0.047, 0.298, 0.125)
        const b = face(0.105 + n * 0.079, 0.237 - 0.021 * n, 0.189)
        c.beginPath()
        c.moveTo(a.x, a.y)
        const middle = face(0.012 + n * 0.059, 0.201, 0.221)
        c.quadraticCurveTo(middle.x, middle.y, b.x, b.y)
        const back = face(0.073 + n * 0.059, 0.258, 0.169)
        c.quadraticCurveTo(back.x, back.y, a.x, a.y)
        fill(fur, edge + '75', 0.004)
      }
    }
    const blink = Math.min(1, Math.abs(((time + variant * 0.83) % 3.79) - 2) * 12)
    for (const s of sides) {
      const eye = face(s * 0.144, 0.005, 0.292)
      if (eye.z < head.z) continue
      const width = 0.062 * Math.min(1, (eye.z - head.z) * 5)
      const cheek = face(s * 0.195, -0.078, 0.239)
      oval(cheek, 0.083, 0.061, velvet(cheek, 0.08, '#f87878c9', '#f88b8b00'))
      const h = 0.005 + 0.07 * blink
      oval(eye, width, h, velvet(eye, 0.07, '#533d4a', '#150e29', '#30132c'))
      oval(v(eye.x - width * 0.26, eye.y + 0.024 * blink), width * 0.32, 0.019 * blink, pearl)
      oval(v(eye.x + width * 0.29, eye.y - 0.022 * blink), width * 0.13, 0.008 * blink, 'white')
      for (let i = 0; i < 2; i++) {
        line(
          '#45213d',
          0.01,
          v(eye.x + s * width * 0.73, eye.y + h * 0.48),
          v(eye.x + s * width * (1.15 + i * 0.24), eye.y + h * (1 - i * 0.38)),
        )
      }
    }
    if (face(0, 0, 0.32).z < head.z - 0.05) {
      const bow = face(0, 0.05, -0.33)
      for (const s of [-1, 1])
        oval(
          v(bow.x + s * 0.1, bow.y + 0.017),
          0.092,
          0.062,
          velvet(bow, 0.18, pearl, silk, fold),
          s * 0.23,
          gold,
        )
      sparkle(bow, 0.061, 5)
    }
    const muzzle = face(0, -0.106, 0.324)
    if (muzzle.z >= head.z - 0.03) oval(muzzle, 0.131, 0.102, velvet(muzzle, 0.136, pearl, '#fff2e4', fur))
    const a = face(-0.058, -0.134, 0.4),
      b = face(0.058, -0.134, 0.4),
      mouth = face(0, -0.19, 0.408)
    if (mouth.z > head.z) {
      c.beginPath()
      c.moveTo(a.x, a.y)
      c.quadraticCurveTo(mouth.x, mouth.y, b.x, b.y)
      stroke('#822f46', 0.011)
    }
    const nose = face(0, -0.088, 0.419)
    if (nose.z > head.z - 0.05) oval(nose, 0.057, 0.044, velvet(nose, 0.055, '#fff2e2', '#db657c', '#802d51'))
    for (const s of sides)
      for (let k = -1; k <= 1; k++) {
        const root = face(s * 0.108, -0.107 + 0.014 * k, 0.351)
        if (root.z > head.z) line('#533442ab', 0.005, root, face(s * 0.388, -0.09 + 0.068 * k, 0.31))
      }
    const crown = face(0, 0.329, 0.024)
    const base = face(0, 0.294, 0.034)
    const tip = face(0, 0.436, 0.034)
    oval(base, 0.171, 0.037, velvet(base, 0.17, pearl, gold, '#a95623'), 0, gold)
    for (let i = -2; i <= 2; i++) {
      const point = face(i * 0.068, 0.404 - 0.03 * Math.abs(i), 0.03)
      line(gold, 0.025, point, crown)
      oval(point, 0.032, 0.048, silk, 0, gold)
    }
    sparkle(tip, 0.077, 5)
    const rose = face(variant === 2 ? 0.202 : -0.202, 0.202, 0.16)
    if (rose.z >= head.z) {
      for (let i = 0; i < 6; i++)
        oval(
          v(rose.x + 0.05 * Math.sin((i * tau) / 6), rose.y + 0.05 * Math.cos((i * tau) / 6)),
          0.039,
          0.039,
          shine,
          0,
          silk,
        )
      oval(rose, 0.032, 0.032, gold)
      sparkle(rose, 0.024 + 0.004 * Math.cos(time * 4), 4)
    }
  }

  const tail = body(0, 0.046, -0.2)
  const tip = body(0.677, 0.13 + 0.07 * Math.sin(time * 2), -0.4)
  c.beginPath()
  c.moveTo(tail.x, tail.y)
  c.bezierCurveTo(tail.x, tail.y - 0.46, tip.x + 0.17, tip.y - 0.38, tip.x, tip.y)
  stroke('#8d534f', 0.033)
  stroke('#f0b1a3', 0.021)
  const limbs = [...p.arms].sort((a, b) => project(a.elbow).z - project(b.elbow).z)
  for (const a of limbs) if (project(a.elbow).z < hips.z) arm(a)
  for (const l of [...p.legs].sort((a, b) => project(a.knee).z - project(b.knee).z)) leg(l)
  dress()
  for (const a of limbs) if (project(a.elbow).z >= hips.z) arm(a)
  portrait()
  c.restore()
}
