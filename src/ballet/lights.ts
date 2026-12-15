import * as T from 'three'
import { seeded } from '../stage/panorama'
import { texture } from '../stage/scenery'

// A pair of narrow, diffused shafts behind the players. Pre-paint the
// scattering profile once, avoiding a full-screen bloom pass every frame.
function haze() {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  for (let y = 0; y < canvas.height; y++) {
    const t = y / canvas.height,
      x = 58 + t * 184,
      width = 53 + 86 * t
    const light = ctx.createLinearGradient(x - width, 0, x + width, 0)
    light.addColorStop(0, '#efcbff00')
    light.addColorStop(0.24, '#ffd3e458')
    light.addColorStop(0.41, '#ffe7c0e0')
    light.addColorStop(0.67, '#ebd6ff98')
    light.addColorStop(1, '#eed0ff00')
    ctx.globalAlpha =
      0.22 * (1 - 0.63 * t) * T.MathUtils.smoothstep(t, 0, 0.19) * (1 - T.MathUtils.smoothstep(t, 0.7, 1))
    ctx.fillStyle = light
    ctx.fillRect(0, y, canvas.width, 1)
  }
  return texture(canvas)
}

function sparkle() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const halo = ctx.createRadialGradient(32, 32, 1, 32, 32, 32)
  halo.addColorStop(0, '#fffffe')
  halo.addColorStop(0.15, '#fff2a1')
  halo.addColorStop(0.36, '#ffa54866')
  halo.addColorStop(1, '#ffb88800')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, 64, 64)
  ctx.translate(32, 32)
  ctx.fillStyle = '#fffecced'
  ctx.beginPath()
  ctx.moveTo(2, 2)
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(3, 4, 0, 31)
    ctx.quadraticCurveTo(-3, 4, -2, 2)
    ctx.rotate(Math.PI / 2)
  }
  ctx.fill()
  return texture(canvas)
}

export function lights(scene: T.Scene, crowns: T.Object3D[]) {
  const group = new T.Group()
  scene.add(group)
  const ray = new T.Mesh(
    new T.PlaneGeometry(0.61, 0.86),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: haze(),
    }),
  )
  ray.position.set(0.366, 0.572, -6)
  const mirror = ray.clone()
  mirror.position.x = 1 - ray.position.x
  mirror.scale.x = -1
  group.add(ray, mirror)
  const rand = seeded(709)
  const glint = sparkle()
  const stars = crowns.map((head) => {
    const star = new T.Sprite(new T.SpriteMaterial({ map: glint, depthWrite: false, transparent: true }))
    star.position.set(-0.017, 0.449, 0.201)
    star.scale.setScalar(0.23)
    head.add(star)
    return star
  })
  const specks = [6, 14, 23].map((size, i) => {
    const origins = Array.from({ length: [82, 32, 11][i] }, () => [
      0.12 + 0.76 * rand(),
      0.274 + 0.49 * rand(),
      6.28 * rand(),
    ])
    const geometry = new T.BufferGeometry()
    const pos = new T.Float32BufferAttribute(new Float32Array(origins.length * 3), 3)
    geometry.setAttribute('position', pos)
    const material = new T.PointsMaterial({
      map: glint,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: false,
      opacity: 0.88,
    })
    const cloud = new T.Points(geometry, material)
    cloud.frustumCulled = false
    group.add(cloud)
    return (time: number, height: number) => {
      material.size = (size * height) / 960
      for (const [j, [x, y, phase]] of origins.entries()) {
        const t = time * 0.36 + phase
        pos.setXYZ(j, x + 0.013 * Math.cos(t), y + 0.066 * Math.sin(t * 0.72 + phase), -5)
      }
      pos.needsUpdate = true
    }
  })
  return (time: number, ratio: number, height: number, lesson: boolean) => {
    group.scale.x = ratio
    // Keep the demonstration clear of moving particles.
    group.visible = !lesson
    for (const [i, star] of stars.entries()) {
      star.visible = !lesson
      star.material.opacity = 0.52 + 0.43 * Math.cos(time * 2.08 + 1.6 * i)
    }
    if (!lesson) for (const update of specks) update(time, height)
  }
}
