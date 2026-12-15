import * as T from 'three'
import { Sculpt, type P, copper, gold, light, porcelain } from '../models/sculpt'
import { seeded } from './panorama'

const circle = Math.PI * 2

// Place objects in the same 3D space as the seats, so they cross the distant
// landscape at a different speed as the camera moves. One draw call for props.
export function garden(scene: T.Scene, id: string, glow: T.Texture) {
  const rand = seeded(7281)
  const sculpt = new Sculpt(true)
  const lamps: T.Vector3[] = []
  const winter = id === 'wish' || id === 'bells'
  const night = id === 'night' || id === 'king'
  const candy = id === 'fairy' || id === 'wish'
  const festival = id === 'birthday' || id === 'cancan'
  const leaves = night
    ? [0x282953, 0x1e4580, 0x3173a3]
    : winter
      ? [0x07404b, 0x187577, 0xc0e4fc]
      : [0x004542, 0x1b8261, 0x63ac42]
  const petals =
    id === 'tell'
      ? [porcelain, light, 0x538fee]
      : id === 'joy'
        ? [0xd39aff, 0xffdbad, porcelain]
        : [0xfc74a8, 0xffdfdf, 0xe6a4ff]
  const ribbons = [0xff4c61, 0xf79c16, 0x30cec6, 0xff9ad4]
  const jewels = id === 'king' ? [0x11818c, 0x2ccccc, 0x42ffdb] : [0x355dca, 0x3587ff, 0xd398ff]
  function lamp(x: number, z: number, y: number) {
    const post = 0x39274d
    const base = y - 0.28
    sculpt.rod(post, [x, 0, z], [x, base, z], 0.085, 0.054)
    sculpt.rod(copper, [x, 0, z], [x, 0.22, z], 0.22, 0.13)
    for (const dy of [base - 0.16, base - 0.12, y + 0.29])
      sculpt.rod(gold, [x, dy, z], [x, dy + 0.026, z], 0.093)
    sculpt.rod(post, [x, base - 0.13, z], [x, base, z], 0.08, 0.245)
    sculpt.rod(gold, [x, base, z], [x, base + 0.048, z], 0.24)
    sculpt.rod(0xffedb5, [x, base + 0.048, z], [x, y + 0.24, z], 0.178, 0.257)
    for (let i = 0; i < 6; i++) {
      const dx = Math.cos((i * circle) / 6),
        dz = Math.sin((i * circle) / 6)
      sculpt.rod(
        post,
        [x + 0.182 * dx, base, z + 0.182 * dz],
        [x + 0.26 * dx, y + 0.25, z + 0.26 * dz],
        0.018,
      )
    }
    sculpt.rod(gold, [x, y + 0.24, z], [x, y + 0.27, z], 0.31)
    sculpt.rod(post, [x, y + 0.27, z], [x, y + 0.45, z], 0.31, 0.057)
    sculpt.ball(gold, [x, y + 0.49, z], 0.063)
    lamps.push(new T.Vector3(x, y, z))
  }
  function flower(x: number, z: number, h: number, color: number) {
    const tilt = (rand() - 0.5) * 0.8
    const r = 0.055 + h * 0.065
    const p: P = [x + h * tilt, h, z]
    sculpt.rod(leaves[1], [x, 0, z], p, 0.013)
    for (let j = 0; j < 5; j++) {
      const a = (j * circle) / 5 + tilt
      sculpt.ball(
        color,
        [p[0] - r * Math.sin(a), p[1] + r * Math.cos(a), z],
        [r * 0.64, r * 0.81, r * 0.4],
        a,
      )
    }
    sculpt.ball(light, [p[0], h, z + 0.04], r * 0.55)
  }
  function gift(x: number, z: number, size: number, color: number) {
    sculpt.block(color, [x, size * 0.48, z], [size, size * 0.95, size])
    sculpt.block(gold, [x, size * 0.5, z], [size * 0.18, size * 1.01, size * 1.02])
    sculpt.block(gold, [x, size * 0.5, z], [size * 1.02, size * 1.01, size * 0.18])
    for (const d of [-1, 1])
      sculpt.ball(
        light,
        [x + d * 0.14 * size, size * 1.12, z],
        [0.2 * size, 0.1 * size, 0.075 * size],
        d * 0.56,
      )
  }
  function fir(x: number, z: number, h: number) {
    for (let i = 0; i < 3; i++) {
      const size = h * (0.34 - i * 0.07)
      const y = h * i * 0.25
      sculpt.rod(leaves[i % 2], [x, y, z], [x, y + 0.5 * h, z], size, 0.018)
      sculpt.rod(0xe9f9ff, [x, y + h * 0.09, z], [x, y + 0.54 * h, z], size * 0.94, 0.008)
    }
  }
  const shard = new T.OctahedronGeometry()
  for (const sign of [-1, 1]) {
    lamp(sign * 6.53, 0.12, 1.66)
    lamp(sign * 4.74, 4.52, 0.83)
    for (let k = 0; k < 14; k++) {
      const a = 0.74 + k * 0.12
      const x = sign * 6.95 * Math.sin(a)
      const z = -6.95 * Math.cos(a)
      const size = 0.32 + rand() * 0.45
      const shade = winter ? 0xcbd6f0 : leaves[0]
      sculpt.ball(shade, [x, 0.04, z], [size, 0.18 + rand() * 0.16, size])
      if (night) {
        for (let i = -1; i <= 1; i++) {
          const h = (0.34 + rand() * 0.37) * (i === 0 ? 1.32 : 0.8)
          sculpt.shape(
            shard,
            jewels[(i + k + 1) % 3],
            [x + i * 0.19, h * 0.64, z],
            [0.16, h, 0.16],
            [0, 0, -i * 0.38],
          )
        }
      } else {
        for (let i = 0; i < 5; i++) {
          const b = (rand() - 0.5) * 2.8
          sculpt.ball(
            leaves[i % 3],
            [x + 0.3 * Math.sin(b), 0.14, z + rand() * 0.33],
            [0.107, 0.24 + rand() * 0.27, 0.1],
            -b,
          )
        }
      }
      if (winter && k % 4 === 0) fir(x, z, 0.92 + rand() * 0.66)
      if ((winter || festival) && k % 3 === 0)
        gift(x - 0.34 * sign, z + 0.24, 0.34 + rand() * 0.28, ribbons[k % 4])
      if ((candy || festival) && k % 3 === 1) {
        const y = 0.86 + rand() * 0.62
        const hue = ribbons[k % 4]
        sculpt.rod(light, [x, 0, z], [x, y, z], 0.024)
        sculpt.ball(hue, [x, y, z], [0.235, festival ? 0.292 : 0.237, 0.206])
        if (candy) sculpt.ring(porcelain, [x, y, z + 0.155], 0.138, 0.029, [0, 0, 0])
        else sculpt.rod(hue, [x, y - 0.35, z], [x, y - 0.263, z], 0.065, 0.024)
      }
      if (!winter && !night && !festival && !candy) {
        for (let i = 0; i < 3; i++)
          flower(x + (rand() - 0.5) * 0.63, z + rand() * 0.35, 0.25 + rand() * 0.58, petals[(i + k) % 3])
      }
    }
  }
  const g = sculpt.build('Footlights')
  scene.add(g)
  const flare = new T.Points(
    new T.BufferGeometry().setFromPoints(lamps),
    new T.PointsMaterial({
      map: glow,
      size: 2.5,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      opacity: 0.72,
      depthTest: false,
    }),
  )
  scene.add(flare)
  return flare
}

/** Snow, petals, confetti or floating motes. Time is paused with the music.
 * Each path traverses the clearing in 3D and fades at the edges of its arc. */
export function weather(scene: T.Scene, id: string, quality: number, glow: T.Texture) {
  const rand = seeded(352)
  const snow = id === 'bells' || id === 'wish'
  const petals = id === 'spring' || id === 'fairy'
  const confetti = id === 'birthday' || id === 'cancan'
  const rising = !snow && !petals && !confetti
  const colours = snow
    ? [porcelain, 0xd9efff, porcelain]
    : petals
      ? [0xffbbe3, 0xff83ac, 0xffd5ec]
      : confetti
        ? [0xff605a, 0xffea65, 0x61ffdc]
        : id === 'king'
          ? [0x43fdda, 0x37a9fb, 0xd5ffeb]
          : [light, porcelain, 0xfee1a2]
  const count = [36, 79, 128][quality]
  const shape = petals
    ? new T.SphereGeometry(1, 5, 4)
    : snow
      ? new T.SphereGeometry(0.65, 5, 4)
      : confetti
        ? new T.PlaneGeometry(1, 1)
        : new T.OctahedronGeometry(0.75)
  const particles = new T.InstancedMesh(
    shape,
    new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false }),
    count,
  )
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const lights = new T.Points(
    new T.BufferGeometry().setAttribute('position', positions),
    new T.PointsMaterial({
      map: glow,
      transparent: true,
      size: snow ? 0.69 : 1,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity: rising ? 0.76 : 0.33,
    }),
  )
  particles.frustumCulled = lights.frustumCulled = false
  const paths = Array.from({ length: count }, (_, i) => {
    const foreground = i % 5 === 0
    const x = foreground ? (rand() > 0.5 ? 1 : -1) * (3.6 + rand() * 2.2) : (rand() - 0.5) * 23
    const z = foreground ? 1.9 + rand() * 4 : -2 - rand() * 12
    particles.setColorAt(i, new T.Color(colours[i % 3]))
    return {
      x,
      z,
      phase: rand() * 16,
      size: (0.032 + rand() * 0.046) * (foreground ? 0.8 : 1),
      speed: (0.55 + rand() * 0.48) * (rising ? 0.46 : 1),
    }
  })
  const object = new T.Object3D()
  scene.add(particles, lights)
  return function update(time: number, enabled: boolean, pulse: number) {
    lights.visible = particles.visible = enabled
    if (!enabled) return
    for (let i = 0; i < count; i++) {
      const { x, z, phase, size, speed } = paths[i]
      const v = (phase + time * speed) % 16
      const h = rising ? v : 16 - v
      const drift = Math.sin(phase * 4 + time * speed * 0.92)
      object.position.set(x + drift * 0.75, h, z + 0.37 * Math.sin(phase + time))
      object.rotation.set(i + 0.68 * Math.sin(i + time), drift * 1.83, i + time * 0.96)
      const k = size * Math.min(1, h, 16 - h) * (0.85 + 0.26 * Math.sin(phase + time * 2) + pulse * 0.18)
      object.scale.set(petals ? 0.67 * k : k, confetti ? k * 1.9 : k, petals ? k * 0.27 : k)
      object.updateMatrix()
      particles.setMatrixAt(i, object.matrix)
      positions.setXYZ(i, object.position.x, object.position.y, object.position.z)
    }
    particles.instanceMatrix.needsUpdate = positions.needsUpdate = true
  }
}
