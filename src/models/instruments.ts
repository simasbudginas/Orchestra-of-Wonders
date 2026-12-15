import * as T from 'three'
import {
  Sculpt,
  ink,
  cream,
  gold,
  light,
  bronze,
  copper,
  silver,
  porcelain,
  sides,
  tau,
  vec,
  type P,
} from './sculpt'

type Parts = [P, P, P]

function strings(s: Sculpt, id: number): Parts {
  // Violin outline, separate top and back plates.
  const shape = new T.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.26, 0, 0.25, 0.225, 0.133, 0.255)
  shape.bezierCurveTo(0.082, 0.27, 0.078, 0.36, 0.15, 0.37)
  shape.bezierCurveTo(0.2, 0.485, 0.145, 0.57, 0, 0.57)
  shape.bezierCurveTo(-0.145, 0.57, -0.2, 0.485, -0.15, 0.37)
  shape.bezierCurveTo(-0.078, 0.36, -0.082, 0.27, -0.133, 0.255)
  shape.bezierCurveTo(-0.25, 0.225, -0.26, 0, 0, 0)
  const wood = [0xe67325, 0xb64c2c, 0xa05132, 0x854020][id]
  s.shape(
    new T.ExtrudeGeometry(shape, {
      depth: 0.085,
      bevelSize: 0.01,
      bevelThickness: 0.012,
      bevelSegments: s.low ? 1 : 2,
      curveSegments: s.low ? 5 : 12,
    }),
    0x733018,
    [0, 0, -0.045],
  )
  for (const z of [-0.055, 0.046]) {
    s.shape(
      new T.ExtrudeGeometry(shape, {
        depth: 0.009,
        bevelSize: 0.015,
        bevelThickness: 0.008,
        bevelSegments: s.low ? 1 : 2,
        curveSegments: s.low ? 5 : 12,
      }),
      wood,
      [0, 0, z],
    )
    const edge = shape.getPoints(s.low ? 4 : 8).map((pt) => [pt.x, pt.y, z * 1.16] as P)
    s.curve(bronze, 0.003, ...edge)
    // Double purfling on the spruce top and maple back.
    if (!s.low) {
      const inlay = (size:number) => shape.getPoints(12).map(pt =>
        [pt.x * size, .28 + (pt.y - .28) * size, z < 0 ? -.063 : .063] as P)
      s.curve(0x592416,.002,...inlay(.95))
      s.curve(0xfabe6b,.001,...inlay(.935))
    }
  }
  s.block(wood, [0, 0.72, 0], [0.063, 0.45, 0.06], 0.022)
  s.block(ink, [0, 0.63, 0.055], [0.081, 0.52, 0.034], 0.008)
  s.block(wood, [0, 0.963, 0.02], [0.068, 0.15, 0.08], 0.013)
  s.rod(wood, [-0.052, 1.055, 0.04], [0.052, 1.055, 0.04], 0.045)
  for (const side of sides) {
    for (const dy of [0, 0.064]) {
      const y = 0.922 + dy + side * 0.014
      s.rod(ink, [0, y, 0.02], [side * 0.08, y, 0.02], 0.011)
      s.ball(ink, [side * 0.084, y, 0.02], [0.015, 0.026, 0.02])
    }
    s.ball(copper, [side * 0.056, 1.055, 0.04], [0.012, 0.025, 0.025])
    const x = side * 0.09
    s.curve(
      ink,
      0.007,
      [x * 1.1, 0.19, 0.066],
      [x, 0.18, 0.066],
      [x * 0.76, 0.23, 0.066],
      [x * 0.61, 0.3, 0.066],
      [x * 0.47, 0.294, 0.066],
    )
    s.ball(ink, [x, 0.18, 0.066], 0.012)
    s.ball(ink, [x * 0.47, 0.294, 0.066], 0.011)
  }
  s.block(cream, [0, 0.254, 0.078], [0.1, 0.018, 0.048], 0.005)
  s.block(ink, [0, 0.072, 0.077], [0.066, 0.15, 0.036], 0.01)
  if (id < 2) s.ball(ink, [-0.106, 0.037, 0.081], [0.086, 0.053, 0.025], -0.32)
  else s.rod(silver, [0, 0, 0], [0, -0.14, 0], 0.007)
  for (const i of [-3, -1, 1, 3]) {
    s.rod(silver, [i * 0.009, 0.119, 0.1], [i * 0.01, 0.254, 0.102], 0.0025)
    s.rod(silver, [i * 0.01, 0.254, 0.102], [i * 0.007, 0.94, 0.077], 0.0025)
  }
  return [
    [0.04, 1.04, 0.07],
    [0, 0.49, 0.09],
    [-0.135, 0.105, 0.06],
  ]
}
function harp(s: Sculpt): Parts {
  s.block(0x664029, [0, 0.055, 0], [0.8, 0.11, 0.4], 0.036)
  s.block(gold, [0, 0.114, 0], [0.78, 0.036, 0.36], 0.016)
  s.rod(copper, [-0.27, 0.13, 0], [0.36, 1.34, 0], 0.154, 0.065)
  s.rod(gold, [-0.33, 0.115, 0], [-0.33, 1.54, 0], 0.063)
  for (const y of [0.15, 0.23, 1.37, 1.44, 1.56]) s.ring(light, [-0.33, y, 0], 0.075, 0.024)
  s.ball(gold, [-0.33, 1.612, 0], 0.07)
  const arch: P[] = []
  for (let i = 0; i < 20; i++) {
    const t = i / 19,
      x = -0.325 + 0.7 * t,
      y = 1.5 - 0.173 * t - 0.095 * Math.sin(t * tau)
    arch.push([x, y, 0])
    if (i === 0 || i > 16) continue
    s.rod(i % 5 === 1 ? 0xb62332 : i % 5 === 4 ? 0x2d3f87 : light, [x, 0.23 + t * 1.25, 0], [x, y, 0], 0.004)
    s.ball(light, [x, y, 0.073], 0.013)
  }
  s.curve(gold, 0.076, ...arch)
  for (const side of sides) s.curve(light, 0.012, ...arch.map(([x, y]) => [x, y - 0.027, side * 0.071] as P))
  return [
    [-0.08, 1.35, 0.07],
    [0.027, 0.96, 0.01],
    [0.212, 1.046, 0.106],
  ]
}

/** Turn a hollow flared bell with a rolled rim. */
function bell(s: Sculpt, base: P, tip: P, r: number, lip: number, metal = gold) {
  const d = vec(tip).sub(vec(base)),
    h = d.length()
  const profile: T.Vector2[] = []
  for (let i = 0; i <= 10; i++) profile.push(new T.Vector2(r + (lip - r) * (i / 10) ** 3, (h * i) / 10))
  const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  s.shape(new T.LatheGeometry(profile, s.low ? 14 : 32), metal, base, [1, 1, 1], rot)
  const inside = profile.reverse().map((pt) => new T.Vector2(pt.x * 0.976, pt.y))
  s.shape(new T.LatheGeometry(inside, s.low ? 14 : 32), metal === gold ? bronze : ink, base, [1, 1, 1], rot)
  s.shape(
    new T.TorusGeometry(lip, 0.013, s.low ? 4 : 8, s.low ? 16 : 36),
    metal === gold ? light : silver,
    tip,
    [1, 1, 1],
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d),
  )
  s.ball(ink, base, r * 0.99)
}
function flute(s: Sculpt, id: number): Parts {
  const body = id === 5 ? silver : ink
  s.rod(body, [-0.96, 0, 0], [0.195, 0, 0], 0.036)
  for (const x of [-0.958, -0.76, -0.28, 0.157, 0.19])
    s.rod(gold, [x - 0.009, 0, 0], [x + 0.009, 0, 0], 0.042)
  s.ball(silver, [0, 0.033, 0], [0.061, 0.014, 0.049])
  s.ball(ink, [0, 0.046, 0], [0.03, 0.005, 0.02])
  s.rod(silver, [-0.93, 0, 0.038], [-0.283, 0, 0.038], 0.008)
  for (let i = 0; i < 10; i++) {
    const x = -0.333 - i * 0.058
    s.rod(silver, [x, 0, 0.04], [x, 0.048, 0], 0.007)
    s.rod(silver, [x, 0.032, 0], [x, 0.05, 0], 0.027)
    s.ball(ink, [x, 0.052, 0], [0.014, 0.003, 0.014])
  }
  return [
    [0, 0.042, 0],
    [-0.565, 0.04, 0],
    [-0.925, 0, 0],
  ]
}

function reeds(s: Sculpt, id: number): Parts {
  const sax = id === 11,
    bass = id === 8,
    oboe = id === 9,
    fagott = id === 10
  const body = sax ? gold : fagott ? 0x762d17 : ink
  const bend = fagott || bass || sax
  const foot = fagott ? -0.645 : oboe ? -0.85 : -0.755
  const top = fagott ? -0.15 : bend ? 0.04 : -0.152
  const r = fagott ? 0.051 : sax ? 0.075 : bass ? 0.06 : 0.046
  s.rod(body, [0, foot, 0], [0, top, 0], r, 0.037)
  for (const y of [foot + 0.03, -0.575, -0.38, top - 0.026]) {
    const a = 0.04 + ((r - 0.037) * (top - y)) / (top - foot)
    s.rod(sax ? light : silver, [0, y, 0], [0, y + 0.016, 0], a)
  }
  let mouth: P = [0, 0, 0],
    end: P = [0, foot - 0.204, 0]
  if (fagott) {
    s.curve(body, 0.062, [0, foot, 0], [0.03, foot - 0.065, 0], [0.148, foot - 0.065, 0], [0.173, foot, 0])
    s.rod(body, [0.173, foot, 0], [0.173, 0.55, 0], 0.064, 0.075)
    for (const y of [foot, -0.24, 0.19, 0.55]) s.ring(silver, [0.173, y, 0], 0.068, 0.009)
    end = [0.173, 0.69, 0]
    bell(s, [0.173, 0.55, 0], end, 0.075, 0.09, body)
    s.curve(silver, 0.013, [0, top, 0], [0, 0.022, 0], [-0.055, 0.082, 0], [-0.18, 0.042, 0])
    mouth = [-0.25, 0.02, 0]
    s.rod(cream, [-0.18, 0.042, 0], mouth, 0.013, 0.008)
  } else if (bass || sax) {
    s.curve(sax ? gold : silver, 0.03, [0, top, 0], [0, 0.157, 0], [-0.046, 0.202, 0], [-0.155, 0.172, 0])
    mouth = [-0.25, 0.134, 0]
    s.rod(ink, [-0.155, 0.172, 0], mouth, 0.033, 0.014)
    const metal = sax ? gold : silver
    s.curve(
      metal,
      r,
      [0, foot, 0],
      [0.039, foot - 0.09, 0.02],
      [0.16, foot - 0.09, 0.054],
      [0.196, foot, 0.066],
    )
    end = [0.25, foot + (sax ? 0.379 : 0.19), 0.148]
    bell(s, [0.196, foot, 0.066], end, r, sax ? 0.144 : 0.1, metal)
  } else {
    s.rod(oboe ? cream : ink, [0, top, 0], mouth, oboe ? 0.015 : 0.038, 0.009)
    s.rod(gold, [0, top, 0], [0, top + 0.035, 0], 0.042)
    bell(s, [0, foot, 0], end, r, oboe ? 0.069 : 0.113, ink)
  }
  for (const side of sides)
    s.rod(silver, [side * r * 0.79, foot + 0.09, r * 0.66], [side * 0.036, top - 0.036, 0.018], 0.006)
  for (let i = 0; i < 10; i++) {
    const y = foot + 0.092 + (i * (top - foot - 0.18)) / 9
    const a = 0.04 + ((r - 0.037) * (top - y)) / (top - foot)
    const x = i % 2 === 0 ? 0.016 : -0.016
    s.rod(silver, [x * 0.91, y, a * 0.7], [x, y, a + 0.015], 0.021)
    s.ball(sax ? cream : ink, [x, y, a + 0.016], [0.012, 0.012, 0.003])
  }
  return [mouth, [0, -0.378, r], end]
}

function brass(s: Sculpt, id: number, lever = s): Parts {
  const horn = id === 14,
    tuba = id > 14,
    trombone = id === 13
  const mouth: P = [0, 0, 0]
  let valves: P = [0.278, 0.036, 0.05],
    end: P
  s.rod(silver, [0, 0, 0], [0.053, 0, 0], 0.039, 0.02)
  s.ring(porcelain, [0, 0, 0], 0.033, 0.008, [0, Math.PI / 2, 0])
  if (tuba) {
    s.curve(gold, 0.022, [0.04, 0, 0], [0.195, 0, 0], [0.206, -0.12, 0], [0.205, -0.29, 0])
    s.curve(
      gold,
      0.067,
      [0.194, -0.217, 0],
      [0.104, -0.628, 0],
      [0.17, -0.786, 0],
      [0.43, -0.786, 0],
      [0.54, -0.58, 0],
      [0.54, -0.145, 0],
    )
    for (const x of [0.196, 0.296])
      s.curve(
        gold,
        0.026,
        [x, -0.21, 0.046],
        [x, -0.58, 0.045],
        [x + 0.048, -0.641, 0.043],
        [x + 0.105, -0.58, 0.042],
        [x + 0.105, -0.225, 0.046],
      )
    s.curve(
      gold,
      0.034,
      [0.157, -0.266, 0],
      [0.185, -0.15, 0.02],
      [0.427, -0.139, 0.05],
      [0.466, -0.506, 0.046],
      [0.429, -0.547, 0.046],
      [0.355, -0.466, 0.046],
    )
    end = [0.59, id === 16 ? 0.424 : 0.275, 0.065]
    bell(s, [0.54, -0.185, 0], end, 0.067, id === 16 ? 0.3 : 0.21)
    valves = [0.289, -0.177, 0.117]
  } else if (horn) {
    s.curve(gold, 0.02, [0.05, 0, 0], [0.237, 0, 0], [0.3, -0.03, 0], [0.32, -0.147, 0])
    for (let i = 0; i < 3; i++) s.ring(gold, [0.367, -0.323, -0.032 * i], 0.316 - 0.044 * i, 0.024, [0, 0, 0])
    for (const x of [0.254, 0.333, 0.412]) {
      s.curve(
        gold,
        0.018,
        [x, -0.241, 0.047],
        [x - 0.03, -0.43, 0.047],
        [x, -0.488, 0.047],
        [x + 0.032, -0.437, 0.047],
        [x + 0.032, -0.217, 0.047],
      )
    }
    end = [0.796, -0.54, 0.169]
    bell(s, [0.397, -0.407, 0.021], end, 0.046, 0.202)
    valves = [0.362, -0.189, 0.079]
  } else if (trombone) {
    // Two nested tubes and a sliding bow, with the musician's hand on the movable brace.
    s.rod(gold, [0.049, 0, 0], [0.25, 0, 0], 0.023)
    s.rod(gold, [0.227, 0, 0], [0.227, -0.142, 0], 0.014)
    lever.curve(
      gold,
      0.029,
      [0.387, 0, 0],
      [0.98, 0, 0],
      [1.046, -0.074, 0],
      [0.98, -0.141, 0],
      [0.387, -0.141, 0],
    )
    lever.rod(gold, [0.431, 0, 0], [0.431, -0.142, 0], 0.014)
    for (const y of [0, -0.141]) s.rod(silver, [0.236, y, 0], [0.685, y, 0], 0.024)
    s.curve(
      gold,
      0.03,
      [0.264, -0.141, 0],
      [-0.146, -0.141, 0],
      [-0.218, -0.046, 0],
      [-0.146, 0.074, 0.059],
      [0.352, 0.074, 0.069],
    )
    end = [0.736, 0.074, 0.069]
    valves = [0.431, -0.057, 0]
    bell(s, [0.352, 0.074, 0.069], end, 0.031, 0.154)
  } else {
    s.curve(
      gold,
      0.024,
      [0.046, 0, 0],
      [0.5, 0, 0],
      [0.555, -0.066, 0],
      [0.5, -0.137, 0],
      [0.155, -0.137, 0],
      [0.101, -0.061, 0.055],
      [0.155, 0.015, 0.069],
      [0.44, 0.015, 0.069],
    )
    end = [0.799, 0.015, 0.069]
    bell(s, [0.431, 0.015, 0.069], end, 0.024, 0.149)
    valves = [0.306, 0.052, 0.082]
    s.ring(gold, [0.199, 0.045, 0.02], 0.04, 0.009, [0, 0, 0])
  }
  if (!trombone)
    for (const offset of [-0.064, 0, 0.064]) {
      const [x, y, z] = valves
      s.rod(gold, [x + offset, y - 0.23, z], [x + offset, y, z], 0.024)
      lever.rod(silver, [x + offset, y, z], [x + offset, y + 0.047, z], 0.011)
      lever.rod(cream, [x + offset, y + 0.047, z], [x + offset, y + 0.057, z], 0.026)
      s.ring(light, [x + offset, y - 0.202, z], 0.024, 0.005)
    }
  return [mouth, valves, end]
}

function percussion(s: Sculpt, id: number, lever = s): Parts {
  function drum(x: number, y: number, z: number, r: number, h: number, body: number, vertical = false) {
    const p = (u: number, v: number, w: number): P =>
      vertical ? [x + u, y + w, z + v] : [x + u, y + v, z + w]
    s.rod(body, p(0, -h, 0), p(0, 0, 0), r)
    for (const t of [-h, 0]) {
      s.rod(cream, p(0, t - 0.004, 0), p(0, t + 0.004, 0), r * 0.98)
      s.ring(gold, p(0, t, 0), r, 0.019, vertical ? [0, 0, 0] : [Math.PI / 2, 0, 0])
    }
    for (let i = 0; i < 10; i++) {
      const u = Math.cos((tau * i) / 10) * r,
        v = Math.sin((tau * i) / 10) * r
      s.rod(silver, p(u, 0, v), p(u, -h, v), 0.011)
      for (const t of [-h, 0]) s.ball(silver, p(u, t, v), 0.017)
      if (body === 0xb62639) {
        const a = (tau * (i + 0.5)) / 10
        s.rod(light, p(u, -h, v), p(Math.cos(a) * r, 0, Math.sin(a) * r), 0.006)
        s.rod(light, p(u, 0, v), p(Math.cos(a) * r, -h, Math.sin(a) * r), 0.006)
      }
    }
  }
  function stand(x: number, y: number, z: number) {
    s.rod(silver, [x, y, z], [x, 0.114, z], 0.017)
    for (let i = 0; i < 3; i++)
      s.rod(
        ink,
        [x, 0.16, z],
        [x + 0.19 * Math.cos((tau * i) / 3), 0.015, z + 0.19 * Math.sin((tau * i) / 3)],
        0.018,
      )
  }
  if (id === 17) {
    s.shape(
      new T.SphereGeometry(1, s.low ? 14 : 32, s.low ? 6 : 12, 0, tau, Math.PI / 2, Math.PI / 2),
      copper,
      [0, 0.584, 0],
      [0.376, 0.35, 0.376],
    )
    s.rod(copper, [0, 0.584, 0], [0, 0.69, 0], 0.375, 0.388)
    s.rod(cream, [0, 0.688, 0], [0, 0.7, 0], 0.387)
    s.ring(gold, [0, 0.693, 0], 0.385, 0.024)
    for (let i = 0; i < 8; i++) {
      const x = Math.cos((i * tau) / 8) * 0.385,
        z = Math.sin((i * tau) / 8) * 0.385
      s.rod(silver, [x, 0.713, z], [x, 0.57, z], 0.017)
      s.ball(ink, [x, 0.715, z], 0.024)
      if (i % 2 === 1) s.rod(ink, [x, 0.585, z], [x, 0.01, z], 0.019)
    }
    return [
      [0, 0.7, 0],
      [0.338, 0.695, 0.18],
      [0, 0.42, 0.33],
    ]
  }
  if (id === 18) {
    drum(0, 0.69, 0, 0.316, 0.25, 0xb62639)
    stand(0, 0.445, 0)
    return [
      [0, 0.69, 0],
      [-0.2, 0.69, 0.24],
      [0, 0.53, 0.317],
    ]
  }
  if (id === 19) {
    drum(0, 0.5, 0.234, 0.444, 0.468, 0x354570, true)
    for (const side of sides) s.rod(ink, [0.416 * side, 0.475, 0], [0.551 * side, 0.012, 0], 0.031)
    return [
      [0, 0.49, 0.234],
      [0.407, 0.656, 0.234],
      [-0.344, 0.77, 0.033],
    ]
  }
  if (id === 20) {
    for (const a of sides) {
      const cymbal = a > 0 ? lever : s
      const x = a * 0.145
      cymbal.rod(gold, [x, 0, 0], [x + a * 0.039, 0, 0], 0.307, 0.09)
      cymbal.ball(gold, [x, 0, 0], [0.097, 0.097, 0.097])
      cymbal.ring(light, [x, 0, 0], 0.306, 0.008, [0, Math.PI / 2, 0])
      cymbal.curve(
        0x782924,
        0.018,
        [x + a * 0.06, 0.047, 0],
        [x + a * 0.151, 0, 0],
        [x + a * 0.063, -0.043, 0],
      )
    }
    return [
      [-0.157, 0.185, 0],
      [-0.293, 0, 0],
      [0.16, -0.138, 0.102],
    ]
  }
  if (id === 21) {
    s.curve(
      silver,
      0.023,
      [-0.214, 0, 0],
      [0.265, 0, 0],
      [0.291, 0.042, 0],
      [0.033, 0.516, 0],
      [-0.031, 0.516, 0],
      [-0.29, 0.041, 0],
    )
    s.ring(ink, [0, 0.594, 0], 0.072, 0.009, [0, Math.PI / 2, 0])
    lever.rod(silver, [0.5, 0.25, 0.057], [0.084, 0.055, 0.057], 0.011)
    lever.rod(ink, [0.5, 0.25, 0.057], [0.368, 0.19, 0.057], 0.023)
    return [
      [0.087, 0.398, 0],
      [-0.266, 0.019, 0],
      [0.319, 0.165, 0.057],
    ]
  }
  if (id === 22) {
    for (const a of sides) {
      s.block(copper, [0, 0.67, 0.164 * a], [1.35, 0.105, 0.05], 0.015)
      for (const b of sides) s.rod(bronze, [b * 0.56, 0.68, a * 0.16], [b * 0.616, 0.023, a * 0.176], 0.024)
    }
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * 0.094
      s.block(
        [0xbb4c38, 0xc9643c, 0x954532, 0xc2753e][i % 4],
        [x, 0.754, 0],
        [0.087, 0.065, 0.63 - i * 0.018],
        0.013,
      )
      s.rod(gold, [x, 0.631, 0], [x, 0.142 + i * 0.021, 0], 0.033)
      for (const z of [-0.16, 0.16]) s.ball(gold, [x, 0.79, z], 0.009)
    }
    return [
      [0.256, 0.786, 0],
      [0, 0.67, 0.193],
      [-0.598, 0.317, 0.173],
    ]
  }
  if (id === 23) {
    s.rod(cream, [0, 0, -0.013], [0, 0, 0.031], 0.292)
    s.rod(copper, [0, 0, -0.068], [0, 0, 0], 0.301)
    s.ring(bronze, [0, 0, 0.022], 0.297, 0.022, [0, 0, 0])
    for (let i = 0; i < 12; i++) {
      const x = 0.319 * Math.cos((i * tau) / 12),
        y = 0.319 * Math.sin((i * tau) / 12)
      for (const t of [-0.046, -0.016]) s.rod(silver, [x, y, t], [x, y, t + 0.015], 0.053)
    }
    return [
      [0, 0, 0.031],
      [0.21, 0.21, 0.03],
      [-0.348, 0, 0],
    ]
  }
  drum(0, 0.311, 0.27, 0.288, 0.34, 0x4c468a, true)
  for (const a of sides) {
    drum(0.208 * a, 0.809, 0.073, 0.178, 0.225, 0xc03b58)
    drum(0.5 * a, 0.57, -0.105, 0.195, 0.213, 0xc03b58)
    stand(0.5 * a, 0.363, -0.105)
    const y = a === 1 ? 0.975 : 1.04
    stand(0.528 * a, y, 0.112)
    s.rod(gold, [0.528 * a, y, 0.112], [0.528 * a, y + 0.043, 0.112], 0.228, 0.045)
    s.ball(ink, [0.528 * a, y + 0.049, 0.112], 0.029)
  }
  s.rod(silver, [0, 0.58, 0.048], [0, 0.733, 0.048], 0.022)
  s.rod(silver, [-0.25, 0.707, 0.048], [0.25, 0.707, 0.048], 0.022)
  return [
    [0, 0.311, 0.27],
    [0.25, 0.694, 0.237],
    [-0.528, 1.065, 0.211],
  ]
}

function keys(s: Sculpt, id: number): Parts {
  const grand = id === 25
  const body = grand ? 0x241e37 : 0x366682
  const d = grand ? 0.837 : 0.383
  const h = grand ? 0.224 : 0.39
  s.block(body, [0, 0.675, d / 2], [1.31, h, d], 0.038)
  s.block(gold, [0, 0.638 - h / 2, d / 2], [1.315, 0.026, d + 0.01], 0.012)
  s.block(body, [0, 0.615, -0.107], [1.313, 0.114, 0.24], 0.021)
  if (grand) {
    s.block(copper, [0, 0.792, d / 2], [1.222, 0.03, d - 0.04], 0.014)
    for (let i = 0; i < 28; i++) {
      const x = i * 0.042 - 0.566
      s.rod(light, [x, 0.811, 0.045], [x, 0.811, 0.775], 0.005)
    }
    s.block(body, [0, 1.012, d / 2], [1.365, 0.04, d + 0.095], 0.018, [0, 0, 0.33])
    s.rod(gold, [0.513, 0.807, d - 0.111], [0.513, 1.193, d - 0.051], 0.014)
  } else {
    s.block(gold, [0, 0.86, d / 2], [1.333, 0.027, d + 0.013], 0.012)
    for (let i = 0; i < 18; i++) s.block(gold, [0.066 * (i - 8.5), 0.71, d], [0.023, 0.172, 0.024], 0.01)
  }
  for (const x of [-0.6, 0.6])
    for (const z of [-0.09, d - 0.087]) {
      s.rod(body, [x, 0.061, z], [x, 0.587, z], 0.028, 0.051)
      s.ball(gold, [x, 0.052, z], 0.05)
      s.block(body, [x, 0.712, -0.102], [0.096, 0.092, 0.225], 0.019)
    }
  for (let i = 0; i < 28; i++) {
    const x = (i - 13.5) * 0.039
    s.block(porcelain, [x, 0.693, -0.104], [0.037, 0.04, 0.214], 0.004)
    if (![2, 6].includes(i % 7)) s.block(ink, [x + 0.019, 0.722, -0.067], [0.023, 0.031, 0.13], 0.004)
  }
  s.rod(body, [0, 0.576, 0.043], [0, 0.101, 0.043], 0.033)
  s.block(body, [0, 0.103, 0.015], [0.296, 0.057, 0.063], 0.012)
  for (const x of [-0.084, 0, 0.084]) s.block(gold, [x, 0.079, -0.067], [0.056, 0.025, 0.202], 0.012)
  return [
    [-0.294, 0.705, -0.193],
    [0.338, 0.66, d],
    [0, 0.079, -0.16],
  ]
}

export function makeInstrument(id: number, low = false, articulate = false) {
  const s = new Sculpt(low, true)
  const lever = articulate && ((id >= 12 && id <= 16) || id === 20 || id === 21) ? new Sculpt(low, true) : s
  const parts =
    id < 4
      ? strings(s, id)
      : id === 4
        ? harp(s)
        : id < 7
          ? flute(s, id)
          : id < 12
            ? reeds(s, id)
            : id < 17
              ? brass(s, id, lever)
              : id < 25
                ? percussion(s, id, lever)
                : keys(s, id)
  const mesh = s.build('instrument-' + id)
  const movable = lever === s ? undefined : lever.build('mechanism')
  if (movable) mesh.add(movable)
  return { mesh, parts: parts.map(vec), movable }
}

export function instrument(id: number): T.Group {
  const { mesh, parts } = makeInstrument(id)
  const group = new T.Group()
  mesh.geometry.computeBoundingBox()
  mesh.geometry.boundingBox!.getCenter(mesh.position).negate()
  group.userData.parts = parts.map((p) => p.add(mesh.position))
  group.add(mesh)
  return group
}
