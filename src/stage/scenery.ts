import { garden, weather } from './garden'
import { landscape } from './landscape'
import * as T from 'three'
import { paint, seeded, palette } from './panorama'

const circle = Math.PI * 2

export function texture(canvas: HTMLCanvasElement) {
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Marquetry, plank grain, brass borders, and a radial stage light. */
function floor(id: string) {
  return texture(
    paint(1536, (c) => {
      c.scale(1.5, 1.5)
      const rand = seeded(1327)
      for (let i = 0; i < 32; i++) {
        const y = i * 32
        c.fillStyle = ['#a55942', '#b06347', '#a45345', '#c5734e'][Math.floor(rand() * 4)]
        c.fillRect(0, y, 1024, 32)
        c.fillStyle = '#451329aa'
        c.fillRect(0, y, 1024, 1.5)
        c.fillStyle = '#ffcb8399'
        c.fillRect(0, y + 1.5, 1024, 1)
        for (let x = rand() * 280; x < 1024; x += 300) {
          c.fillStyle = '#4b14367b'
          c.fillRect(x, y, 1, 32)
        }
        for (let j = 0; j < 21; j++) {
          const x = rand() * 1024 - 217,
            h = y + rand() * 30
          c.beginPath()
          c.moveTo(x, h)
          c.quadraticCurveTo(x + 200, h + rand() * 6 - 3, x + 402, h + 0.5)
          c.strokeStyle = rand() > 0.5 ? '#65223149' : '#ffce7540'
          c.lineWidth = 0.5
          c.stroke()
        }
      }
      const g = c.createRadialGradient(512, 512, 50, 512, 512, 540)
      g.addColorStop(0, '#ffb34833')
      g.addColorStop(0.57, '#5e10362e')
      g.addColorStop(1, '#1a0d3080')
      c.fillStyle = g
      c.fillRect(0, 0, 1024, 1024)
      c.translate(512, 512)
      function ring(r: number, w: number, color: string) {
        c.beginPath()
        c.arc(0, 0, r, 0, circle)
        c.lineWidth = w
        c.strokeStyle = color
        c.stroke()
      }
      ring(476, 64, '#471c29')
      ring(472, 43, palette(id)[3])
      for (const r of [180, 195, 322, 425, 443, 452, 493, 503]) ring(r, r === 443 ? 5 : 1.75, '#ffc876bb')
      c.fillStyle = '#ffd786'
      for (let i = 0; i < 96; i++) {
        c.rotate(circle / 96)
        c.beginPath()
        c.moveTo(473, -10)
        c.lineTo(481, 0)
        c.lineTo(473, 10)
        c.lineTo(465, 0)
        c.fill()
        c.fillRect(471, 14, 4, 4)
        c.fillRect(432, 13, 3, 3)
        if (i % 3 === 0) ringPetal()
      }
      function ringPetal() {
        c.beginPath()
        c.moveTo(177, 0)
        c.quadraticCurveTo(255, 1, 309, 29)
        c.quadraticCurveTo(267, 41, 176, 35)
        c.strokeStyle = '#ffcf8066'
        c.lineWidth = 1.6
        c.stroke()
      }
    }),
  )
}

export function radial(color: string, stops: [number, number][]) {
  return texture(
    paint(128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      stops.forEach(([r, opacity]) =>
        g.addColorStop(
          r,
          color +
            Math.round(opacity * 255)
              .toString(16)
              .padStart(2, '0'),
        ),
      )
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  )
}

export function makePodium(id: string) {
  return texture(
    paint(512, (c) => {
      c.translate(256, 256)
      const g = c.createRadialGradient(0, -88, 0, 0, 0, 256)
      g.addColorStop(0, palette(id)[3])
      g.addColorStop(1, '#2b1533')
      c.fillStyle = g
      c.fillRect(-256, -256, 512, 512)
      c.strokeStyle = '#ffd886'
      for (const r of [181, 208, 238, 247]) {
        c.beginPath()
        c.arc(0, 0, r, 0, circle)
        c.lineWidth = r === 238 || r === 208 ? 5 : 2
        c.stroke()
      }
      c.fillStyle = '#ffd886'
      for (let i = 0; i < 52; i++) {
        c.rotate(circle / 52)
        c.beginPath()
        c.moveTo(215, 0)
        c.lineTo(223, -7)
        c.lineTo(231, 0)
        c.lineTo(223, 7)
        c.fill()
        c.fillRect(193, -2, 4, 4)
      }
    }),
  )
}

export function scenery(scene: T.Scene, id: string, quality: number) {
  const [sky, hill, dark, accent] = palette(id)
  scene.background = new T.Color(dark)
  const compose = landscape(scene, id)
  const stage = new T.Mesh(
    new T.CircleGeometry(7.1, 100),
    new T.MeshPhongMaterial({ map: floor(id), specular: 0x604134, shininess: 36 }),
  )
  stage.receiveShadow = true
  stage.rotation.x = -Math.PI * 0.5
  scene.add(stage)
  const base = new T.Mesh(
    new T.CylinderGeometry(7.1, 7.23, 1.5, 96, 1, true),
    new T.MeshPhongMaterial({ color: '#56233d' }),
  )
  base.position.y = -0.75
  scene.add(base)
  const audienceFloor = new T.Mesh(
    new T.PlaneGeometry(34, 34),
    new T.MeshBasicMaterial({
      map: radial(dark, [
        [0, 1],
        [0.56, 1],
        [0.93, 0],
      ]),
      transparent: true,
      depthWrite: false,
    }),
  )
  audienceFloor.rotation.x = -Math.PI * 0.5
  audienceFloor.position.y = -2.3
  scene.add(audienceFloor)
  const moonlight = ['bells', 'night', 'king', 'fairy'].includes(id)
  const hemi = new T.HemisphereLight('#ffedff', '#ffccac', 1.02)
  const front = new T.DirectionalLight('#ffeacc', 2.67)
  front.position.set(-5, 9, 6)
  // Keep the key tightly fitted around the musicians even in orbit mode.
  if (quality) {
    front.castShadow = true
    const resolution = quality === 2 ? 2048 : 1024
    front.shadow.mapSize.set(resolution, resolution)
    Object.assign(front.shadow.camera, { left: -7.5, right: 7.5, bottom: -7, top: 8, near: 1, far: 23 })
    front.shadow.camera.updateProjectionMatrix()
    front.shadow.bias = -0.00042
    front.shadow.normalBias = 0.013
    front.shadow.intensity = 0.69
  }
  const rim = new T.DirectionalLight(moonlight ? '#b9dbff' : '#ffe0a9', 3.55)
  rim.position.set(2, 2.65, -7)
  const fill = new T.DirectionalLight(moonlight ? '#a2adff' : '#adcbff', 1.3)
  fill.position.set(6, 1.5, 3)
  scene.add(hemi, front, fill, rim)
  const glow = radial('#ffcc67', [
    [0, 1],
    [0.12, 0.7],
    [0.49, 0.22],
    [1, 0],
  ])
  // Instanced audience silhouettes encircle the stage below the footlights.
  const bodyPalette = [dark, hill, sky, accent]
  const seats = quality === 0 ? 44 : 80
  const spectators = new T.InstancedMesh(new T.SphereGeometry(1, 8, 5), new T.MeshBasicMaterial(), seats * 4)
  const rand = seeded(83)
  const matrix = new T.Matrix4()
  for (let i = 0; i < seats; i++) {
    const a = ((i * circle) / seats) * 2 + (i < seats / 2 ? 0 : 0.07)
    const r = (i < seats / 2 ? 8.2 : 9.6) + rand() * 0.16
    const x = r * Math.sin(a),
      z = r * Math.cos(a),
      y = rand() * 0.2 - 1.11
    const shade = new T.Color(bodyPalette[i % 4]).multiplyScalar(0.34)
    for (let j = 0; j < 4; j++) {
      if (j === 0) matrix.makeScale(0.52, 0.56, 0.52).setPosition(x, y, z)
      else if (j === 3) matrix.makeScale(0.46, 0.79, 0.43).setPosition(x, y - 0.8, z)
      else {
        const d = j === 1 ? 0.37 : -0.37
        matrix.makeScale(0.185, 0.2, 0.185).setPosition(x + Math.cos(a) * d, y + 0.39, z - Math.sin(a) * d)
      }
      spectators.setMatrixAt(i * 4 + j, matrix)
      spectators.setColorAt(i * 4 + j, shade)
    }
  }
  scene.add(spectators)
  const lamps = garden(scene, id, glow)
  const updateWeather = weather(scene, id, quality, glow)
  return { lamps, rim, compose, updateWeather }
}

export function disposeScene(scene: T.Scene) {
  const resources = new Set<{ dispose: () => void }>()
  scene.traverse((o) => {
    if (o instanceof T.InstancedMesh || o instanceof T.DirectionalLight) resources.add(o)
    if (o instanceof T.Mesh || o instanceof T.Sprite || o instanceof T.Points || o instanceof T.Line) {
      resources.add(o.geometry)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        resources.add(m)
        for (const v of Object.values(m)) if (v instanceof T.Texture) resources.add(v)
        if (m instanceof T.ShaderMaterial)
          for (const { value } of Object.values(m.uniforms))
            if (value instanceof T.Texture) resources.add(value)
      }
    }
  })
  for (const r of resources) r.dispose()
}
