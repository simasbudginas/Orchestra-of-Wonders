import { cheeks, smallCheeks, iris, tuft, earCup, velvet } from './velvet'
import { Sculpt, ink, cream, gold, light, porcelain, sides, tau, type P } from './sculpt'

const animals = [
  'rabbit',
  'squirrel',
  'panda',
  'moose',
  'swan',
  'owl',
  'chipmunk',
  'fox',
  'badger',
  'penguin',
  'walrus',
  'tiger',
  'lion',
  'elephant',
  'mouse',
  'koala',
  'bear',
  'hippo',
  'red panda',
  'leopard',
  'pug',
  'bunny',
  'raccoon',
  'otter',
  'dog',
  'cat',
  'sheep',
]
type Palette = [fur: number, muzzle: number, ear: number, jacket: number]
const palettes: Palette[] = [
  [0xfff7f0, 0xfffcf6, 0xe68c9e, 0x325bb1],
  [0xd66530, cream, 0x863e26, 0x578929],
  [porcelain, cream, ink, 0x6a4388],
  [0xa6653b, 0xefaf73, 0x583036, 0x185962],
  [porcelain, cream, ink, 0x6c4faf],
  [0xb36638, cream, 0x613a31, 0x24767b],
  [0xe89747, cream, 0x985446, 0x8e355c],
  [0xff7224, 0xffebce, 0x4d2530, 0x1b5b65],
  [0x5c5361, cream, ink, 0xb03041],
  [0x242b3d, porcelain, ink, 0x6d478c],
  [0x884530, 0xf2bd8c, 0x461e2b, 0x316995],
  [0xef8c2c, cream, ink, 0x483682],
  [0xffb450, cream, 0xab4d2d, 0x852544],
  [0x83a1da, 0xb5c9e8, 0xda95ad, 0x1f5957],
  [0xb2a1c6, cream, 0xf69fae, 0xb52d42],
  [0x95abbd, cream, 0x495680, 0x513f86],
  [0x995435, 0xffce8a, 0x56282a, 0xa1273f],
  [0x9680b0, 0xe8aebd, 0x6e4a68, 0x1e5166],
  [0xc94720, cream, 0x682b1c, 0x423484],
  [0xf8a148, cream, 0x402835, 0x31645b],
  [0xe7be82, 0x593834, 0x532c27, 0x334373],
  [0xffceb7, cream, 0xe77485, 0x375c86],
  [0x766573, cream, ink, 0x0c6279],
  [0xb57148, cream, 0x804332, 0x7d3853],
  [0xffde9d, cream, 0x885442, 0x3064ac],
  [0x362b4c, cream, 0xdd8c91, 0x752346],
  [0xf1dfd4, 0xffdcc7, 0xf18290, 0x426ab1],
]
const maestro: Palette = [0x302440, cream, 0xdd8c91, 0x241d37]
export function colors(id: number) {
  return id < 0 ? maestro : palettes[id]
}

function triangleEar(s: Sculpt, x: number, fur: number, pink: number) {
  // Pointed ears, shaded tip and a recessed warm inner ear.
  const tilt: P = [0, 0, -0.307 * x]
  s.shape(earCup, fur, [0.328 * x, 0.409, -0.01], [0.15, 0.249, 0.165], tilt)
  s.shape(earCup, pink, [0.341 * x, 0.439, 0.055], [0.093, 0.161, 0.082], tilt)
}

export function head(id: number, low: boolean) {
  const s = new Sculpt(low)
  const kind = animals[id] ?? 'cat',
    [fur, muzzle, ear] = colors(id)
  const is = (...names: string[]) => names.includes(kind)
  const eyeShapes = new Sculpt(low)
  const ears = []
  const bird = is('owl', 'swan', 'penguin')
  const cat = is('tiger', 'cat', 'fox', 'red panda')
  if (is('lion', 'sheep')) {
    for (let i = 0; i < 16; i++) {
      const t = (i * tau) / 16
      const color = kind === 'lion' ? (i % 2 === 0 ? 0xaa3e20 : 0xc9511e) : porcelain
      s.ball(color, [0.452 * Math.cos(t), 0.4 * Math.sin(t), 0.009], [0.179, 0.185, 0.236])
    }
  }
  for (const x of sides) {
    const animated = is(
      'rabbit',
      'bunny',
      'elephant',
      'dog',
      'pug',
      'fox',
      'mouse',
      'cat',
      'red panda',
      'squirrel',
      'sheep',
    )
    const earShapes = animated ? new Sculpt(low) : s
    if (is('rabbit', 'bunny')) {
      const angle = -x * (is('rabbit') ? 0.24 : 0.42)
      const reach = is('rabbit') ? 0.393 : 0.451
      earShapes.ball(fur, [reach * 0.67 * x, 0.487, 0], [0.128, 0.391, 0.114], angle)
      earShapes.ball(ear, [reach * 0.706 * x, 0.526, 0.072], [0.077, 0.292, 0.057], angle)
    } else if (is('elephant', 'koala', 'mouse')) {
      const radius = is('elephant') ? 0.323 : is('koala') ? 0.237 : 0.21
      const y = is('elephant') ? 0.001 : 0.273
      earShapes.ball(fur, [0.452 * x, y, -0.076], [radius, radius * 1.1, 0.137], x * 0.39)
      earShapes.ball(
        is('koala') ? cream : ear,
        [0.472 * x, y, 0.002],
        [radius * 0.73, radius * 0.803, 0.076],
        x * 0.39,
      )
    } else if (cat || is('squirrel')) {
      triangleEar(earShapes, x, fur, ear)
    } else if (is('dog', 'pug', 'sheep')) {
      earShapes.ball(
        is('sheep') ? muzzle : ear,
        [0.453 * x, is('pug') ? 0.143 : 0.04, 0.007],
        [0.137, 0.25, 0.109],
        x * 0.254,
      )
    } else if (is('owl')) {
      earShapes.rod(fur, [0.215 * x, 0.21, -0.022], [0.428 * x, 0.41, -0.009], 0.177, 0.019)
    } else if (!bird && !is('walrus')) {
      const r = is('otter', 'hippo') ? 0.082 : 0.15
      earShapes.ball(is('panda', 'leopard') ? ink : fur, [0.356 * x, 0.312, -0.026], [r, r, 0.099])
      earShapes.ball(is('panda') ? 0x493953 : ear, [0.356 * x, 0.318, 0.041], [r * 0.64, r * 0.64, 0.049])
    }

    if (animated) {
      const pin = velvet(earShapes.build('ear' + x), 'fur')
      pin.position.set(x * 0.31, is('dog', 'pug', 'sheep', 'elephant') ? 0.16 : 0.245, 0)
      pin.geometry.translate(-pin.position.x, -pin.position.y, 0)
      ears.push(pin)
    }
    if (is('moose')) {
      const antler = 0xde9f62
      s.curve(
        antler,
        0.041,
        [0.205 * x, 0.3, -0.017],
        [0.227 * x, 0.504, -0.057],
        [0.426 * x, 0.552, -0.047],
        [0.533 * x, 0.668, -0.026],
      )
      s.rod(antler, [0.311 * x, 0.535, -0.046], [0.314 * x, 0.689, -0.041], 0.039, 0.028)
      s.ball(antler, [0.314 * x, 0.689, -0.041], 0.028)
      s.ball(antler, [0.533 * x, 0.668, -0.026], 0.041)
    }
  }
  s.shape(low ? smallCheeks : cheeks, fur, [0, 0.021, 0], [0.5, 0.448, 0.419])
  if (is('sheep', 'swan')) {
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.1
      s.ball(porcelain, [x, 0.37 - x * x, 0.16], [0.125, 0.132, 0.155])
    }
  } else if (id !== -1) {
    s.shape(tuft, fur, [-0.038, 0.418, 0.069], [0.084, 0.15, 0.079], [0.28, 0, 0.1])
    s.shape(tuft, fur, [0.069, 0.416, 0.092], [0.063, 0.113, 0.068], [0.55, 0, -0.22])
    if (is('fox', 'cat', 'red panda', 'squirrel', 'owl', 'tiger', 'raccoon')) {
      for (const x of sides) {
        for (const i of [0, 1]) {
          s.shape(tuft, fur, [0.43 * x, -0.023 - 0.098 * i, 0.044],
            [0.071, 0.154 - 0.024 * i, 0.091], [0, x < 0 ? Math.PI : 0, -1.27 + 0.29 * i])
        }
      }
    }
  }

  for (const x of sides) {
    if (is('owl', 'penguin', 'badger', 'fox', 'red panda', 'swan', 'raccoon', 'chipmunk')) {
      const y = is('fox') ? -0.159 : is('raccoon') ? -0.109 : -0.024
      s.ball(muzzle, [0.168 * x, y, 0.265], [0.253, 0.269, 0.136], -0.405 * x)
    }
    if (is('tiger', 'chipmunk', 'leopard')) {
      for (let i = 0; i < 2; i++) {
        const a = 0.069 * x * (i + 1),
          y = 0.29 - 0.022 * i
        s.ball(ear, [a, y, 0.309], [0.024, is('leopard') ? 0.041 : 0.108, 0.026], -0.261 * x)
        s.ball(ear, [0.36 * x, -0.046 - 0.068 * i, 0.27], [0.066, 0.021, 0.029], -0.361 * x)
      }
    }
    if (is('panda', 'raccoon', 'badger', 'dog', 'red panda')) {
      if (!(is('dog') && x === -1))
        s.ball(
          is('dog') ? ear : is('red panda') ? 0x702c1c : ink,
          [0.207 * x, 0.041, 0.33],
          [0.15, 0.188, 0.064],
          x * 0.566,
        )
    }
    if (is('red panda', 'fox', 'raccoon', 'pug', 'dog')) {
      s.ball(is('pug', 'dog') ? 0x9b6946 : cream, [0.192 * x, 0.202, 0.328], [0.069, 0.037, 0.041], x * 0.31)
    }
    const owleyes = is('owl')
    const cx = 0.194 * x,
      cy = 0.043,
      cz = owleyes ? 0.39 : 0.374
    const radius = owleyes ? 0.136 : 0.101
    if (owleyes) {
      s.ball(0x543021, [cx, cy, cz - 0.024], [0.178, 0.19, 0.066])
      s.ball(0xffbf4b, [cx, cy, cz + 0.012], [0.161, 0.18, 0.055])
    } else if (!is('red panda', 'fox', 'raccoon', 'pug', 'dog')) {
      const brow = is('cat', 'penguin', 'badger') ? cream : is('rabbit', 'bunny', 'sheep', 'swan') ? 0xa66457 : 0x582e2c
      s.curve(brow, 0.011, [x * 0.132, 0.201, 0.372], [x * 0.177, 0.227, 0.348], [x * 0.233, 0.219, 0.322])
    }
    const shade = is('rabbit','bunny','swan','dog','tiger','bear') ? 0x448ecc :
      is('cat','elephant','mouse','red panda','fox') ? 0x2abaa7 : 0xc36a27
    iris(eyeShapes, cx, cy, owleyes ? 0.435 : 0.368, radius, shade)
    if (is('mouse', 'cat', 'tiger', 'otter', 'raccoon', 'fox', 'rabbit', 'bunny')) {
      for (const i of [0, 1])
        s.rod(
          is('cat') ? cream : 0x684039,
          [0.16 * x, -0.165 + i * 0.042, 0.42],
          [0.46 * x, -0.204 + i * 0.111, 0.337],
          0.006,
          0.002,
        )
    }
  }
  if (bird) {
    s.rod(0xffac20, [0, -0.077, 0.444], [0, -0.205, 0.481], 0.076, 0.007)
    s.ball(gold, [0, -0.076, 0.458], [0.099, 0.048, 0.095])
  } else if (is('elephant')) {
    s.curve(
      fur,
      0.076,
      [0, -0.084, 0.358],
      [0, -0.175, 0.464],
      [0, -0.317, 0.505],
      [0.028, -0.389, 0.566],
      [0.103, -0.383, 0.613],
    )
    for (const y of [-0.149, -0.213, -0.263])
      s.ball(0x7288bd, [0, y, 0.548 - 0.3 * (y + 0.17)], [0.044, 0.009, 0.009])
    for (const x of sides) s.rod(cream, [x * 0.1, -0.156, 0.41], [x * 0.147, -0.252, 0.531], 0.034, 0.005)
  } else if (is('hippo', 'moose')) {
    s.ball(muzzle, [0, -0.172, 0.384], [0.311, 0.17, 0.176])
    for (const x of sides) s.ball(ear, [x * 0.1, -0.111, 0.551], [0.028, 0.045, 0.009], x * 0.3)
    s.curve(ink, 0.009, [-0.08, -0.233, 0.549], [0, -0.257, 0.54], [0.08, -0.233, 0.549])
  } else {
    const nose = is('rabbit', 'bunny', 'cat', 'mouse', 'sheep', 'tiger') ? 0xc2525d : ink
    s.ball(muzzle, [0, -0.204, 0.308], [0.218, 0.156, 0.121])
    if (is('rabbit', 'bunny', 'chipmunk'))
      s.block(porcelain, [0, -0.234, 0.438], [0.069, 0.074, 0.042], 0.012)
    for (const x of sides) {
      s.ball(muzzle, [x * 0.078, -0.149, 0.39], [0.118, 0.096, 0.091])
      s.curve(ink, 0.008, [0, -0.16, 0.481], [0.048 * x, -0.189, 0.476], [0.097 * x, -0.174, 0.481])
      if (is('walrus')) s.rod(cream, [0.129 * x, -0.209, 0.447], [0.086 * x, -0.367, 0.454], 0.041, 0.006)
      for (const i of [0, 1, 2])
        s.ball(0xa5664d, [x * (0.091 + 0.023 * i), -0.129 + (i % 2) * 0.027, 0.477 - i * 0.006], 0.008)
    }
    s.ball(nose, [0, -0.078, 0.466], is('koala') ? [0.087, 0.123, 0.062] : [0.073, 0.052, 0.045])
    s.ball(0xffdac9, [-0.021, -0.063, is('koala') ? 0.529 : 0.508], [0.018, 0.009, 0.006])
    s.rod(ink, [0, -0.106, 0.478], [0, -0.166, 0.481], 0.007)
  }
  if (id === -1) {
    s.rod(ink, [0, 0.388, 0], [0, 0.433, 0], 0.429)
    s.rod(ink, [0, 0.413, 0], [0, 0.795, 0], 0.287, 0.346)
    s.rod(0xa91d43, [0, 0.423, 0], [0, 0.527, 0], 0.304, 0.312)
    s.ring(gold, [0, 0.527, 0], 0.312, 0.011)
    s.ring(gold, [0, 0.798, 0], 0.351, 0.014)
    s.ball(gold, [0.136, 0.473, 0.278], 0.043)
    s.ring(gold, [0, 0.418, 0], 0.31, 0.009)
    // A diamond clasp is visible from the audience as the conductor turns.
    s.block(gold, [0, 0.476, -0.318], [0.083, 0.083, 0.026], 0.009, [0, 0, 0.785])
    s.block(0x10adba, [0, 0.476, -0.335], [0.045, 0.045, 0.013], 0.005, [0, 0, 0.785])
  }
  const mesh = velvet(s.build('head-' + kind), 'face')
  const eyes = eyeShapes.build('eyes')
  eyes.material.shininess = 60
  eyes.material.specular.setHex(0x463952)
  eyes.geometry.translate(0, -0.043, 0)
  eyes.position.y = 0.043
  mesh.add(eyes, ...ears)
  return { mesh, eyes, ears }
}

export function body(id: number, low: boolean) {
  const s = new Sculpt(low),
    jacket = colors(id)[3]
  for (const x of sides) {
    if (id === -1) {
      s.ball(jacket, [x * 0.114, 0.44, -0.253], [0.163, 0.375, 0.047], x * 0.29)
      s.curve(gold, 0.009, [x * 0.048, 0.59, -0.3], [x * 0.067, 0.342, -0.292], [x * 0.163, 0.119, -0.274])
      s.ball(gold, [x * 0.057, 0.55, -0.301], 0.028)
      s.curve(
        gold,
        0.014,
        [x * 0.129, 0.98, -0.162],
        [x * 0.188, 0.898, -0.208],
        [x * 0.232, 0.888, -0.171],
        [x * 0.33, 0.952, -0.108],
      )
      s.curve(
        gold,
        0.009,
        [x * 0.129, 0.98, -0.162],
        [x * 0.184, 0.837, -0.217],
        [x * 0.247, 0.848, -0.181],
        [x * 0.33, 0.925, -0.108],
      )
    }
  }
  s.ball(jacket, [0, 0.712, 0], [0.36, 0.428, 0.284])
  s.ball(porcelain, [0, 0.912, 0.202], [0.151, 0.243, 0.104])
  for (const i of [0, 1, 2]) s.ball(gold, [0, 0.492 + 0.093 * i, 0.257 + 0.015 * i], 0.026)
  for (const x of sides) {
    s.ball(ink, [0.163 * x, 0.868, 0.198], [0.074, 0.227, 0.062], -0.52 * x)
    s.rod(gold, [0.225 * x, 0.996, 0.227], [0.041 * x, 0.699, 0.291], 0.009)
    s.ball(id === -1 ? 0xbf133b : 0xc3223e, [x * 0.089, 0.987, 0.315], [0.114, 0.088, 0.063], x * 0.169)
    s.ball(jacket, [x * 0.309, 0.915, 0], [0.123, 0.133, 0.122])
    s.ball(gold, [x * 0.316, 0.963, -0.004], [0.149, 0.069, 0.156])
    for (const z of [-0.076, 0, 0.076]) s.rod(light, [0.439 * x, 0.949, z], [0.428 * x, 0.866, z], 0.011)
  }
  s.ball(0xdd2d40, [0, 0.987, 0.346], 0.063)
  if (id === -1) {
    // Gold G-clef embroidered into the back of the tailcoat.
    s.curve(
      gold,
      0.012,
      [0.018, 0.686, -0.306],
      [0.036, 0.719, -0.303],
      [0, 0.747, -0.304],
      [-0.045, 0.731, -0.303],
      [-0.056, 0.689, -0.299],
      [-0.016, 0.656, -0.306],
      [0.044, 0.668, -0.298],
      [0.079, 0.716, -0.294],
      [0.057, 0.766, -0.297],
      [-0.022, 0.835, -0.281],
      [-0.029, 0.891, -0.264],
      [-0.008, 0.922, -0.252],
      [0.014, 0.875, -0.262],
      [0, 0.788, -0.298],
      [-0.012, 0.629, -0.316],
      [0.013, 0.598, -0.308],
      [0.043, 0.613, -0.308],
    )
    s.ball(light, [0.043, 0.615, -0.31], 0.021)
  }
  return velvet(s.build('costume'), 'cloth')
}

export function shoes(low: boolean) {
  return sides.map((x) => {
    const s = new Sculpt(low)
    s.ball(0x291e34, [0.165 * x, 0.306, 0], [0.133, 0.235, 0.133])
    s.ball(ink, [0.166 * x, 0.106, 0.049], [0.158, 0.113, 0.215])
    s.ball(0x483749, [0.166 * x, 0.047, 0.046], [0.162, 0.045, 0.217])
    s.ring(gold, [0.166 * x, 0.166, 0.007], 0.138, 0.009)
    const mesh = s.build('leg' + x)
    mesh.geometry.translate(-0.166 * x, -0.39, 0)
    mesh.position.set(0.166 * x, 0.39, 0)
    return mesh
  })
}

export function tail(id: number, low: boolean) {
  const [fur, muzzle, ear] = colors(id)
  const s = new Sculpt(low)
  if ([1, 6, 7, 18, 22].includes(id)) {
    const x = -1
    s.ball(fur, [0.387 * x, 0.528, -0.266], [0.226, 0.46, 0.194], 0.547)
    s.ball(muzzle, [0.54 * x, 0.814, -0.268], [0.157, 0.177, 0.152], 0.547)
    if (id === 22)
      for (const j of [0, 1])
        s.ball(ear, [-0.415 - 0.084 * j, 0.558 + 0.132 * j, -0.267], [0.228, 0.065, 0.201], 0.547)
  } else if ([0, 21, 26].includes(id)) s.ball(muzzle, [0, 0.453, -0.28], 0.133)
  else if ([11, 12, 25, -1].includes(id)) {
    s.curve(
      fur,
      0.042,
      [0, 0.488, -0.176],
      [-0.317, 0.329, -0.328],
      [-0.611, 0.561, -0.251],
      [-0.562, 0.732, -0.289],
    )
    s.ball(id === 12 ? ear : cream, [-0.561, 0.727, -0.289], 0.069)
  } else return undefined
  const mesh = velvet(s.build('tail'), 'fur')
  mesh.geometry.translate(0, -0.46, 0.22)
  mesh.position.set(0, 0.46, -0.22)
  return mesh
}
