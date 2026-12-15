import * as T from 'three'
import { musician, animateMusician } from '../models'
import { disposeScene, radial } from '../stage/scenery'
import { pose, type Step } from './motion'
import { drawMouse } from './canvas'
import { mouse } from './mouse'
import { cue, fairy, phraseDuration } from './score'
import { asset } from '../assets.ts'

export type Frame = { lesson?: Step; phase: number; time: number; angle: number; ready: boolean }
const { sin, PI, min } = Math

function dancers(f: Frame, spread: number) {
  const { step, index, progress } = cue(f.time)
  if (f.lesson) return [{ p: pose(f.lesson, f.phase), angle: f.angle, x: 0.5, y: 0.796, scale: 1.04 }]
  // Paired dancers answer the soloist in canon. All three settle at each phrase boundary.
  const reply: Partial<Record<Step, Step>> = {
    pirouette: 'releve',
    arabesque: 'port',
    passe: 'plie',
    saute: 'tendu',
  }
  return [0, -1, 1].map((side, i) => {
    const mirrored = side > 0 || (!i && index % 2 === 1)
    const delay = !i || index === 15 ? 0 : 0.1 * side * sin(PI * progress) ** 2
    const action = i && index < 8 ? (reply[step] ?? step) : step
    const p = f.ready ? pose(i ? 'tendu' : 'passe', 0.46, mirrored) : pose(action, progress + delay, mirrored)
    return { p, angle: -side * 0.22, x: 0.5 + side * spread, y: i ? 0.741 : 0.812, scale: i ? 0.78 : 1 }
  })
}
export function illuminate(scene: T.Scene) {
  scene.add(new T.HemisphereLight(0xfff0fc, 0xffc7cf, 1.56))
  const key = new T.DirectionalLight(0xfff3d9, 2.13)
  key.position.set(-4, 6, 6)
  const edge = new T.DirectionalLight(0xffd785, 2.66)
  edge.position.set(1, 4, -3)
  const blue = new T.DirectionalLight(0xbdceff, 1.1)
  blue.position.set(6, 1, 1)
  scene.add(key, edge, blue)
}
const instruments = [4, 2, 7, 1, 21, 26]
const seats = [0.083, 0.177, 0.379, 0.621, 0.823, 0.917]
function metrics(w: number, h: number, solo: boolean) {
  // Increase the spacing and the soloist's size in a narrow portrait view.
  const narrow = T.MathUtils.smoothstep(w / h, 0.83, 1.48)
  const portrait = T.MathUtils.smoothstep(w / h, 0.6, 1)
  return {
    unit: min(h * 0.216, w * (solo ? 0.417 : 0.197 - 0.057 * narrow)),
    player: min(h * 0.079, w * (0.058 - 0.012 * narrow)),
    spread: 0.32 - 0.073 * narrow,
    row: 0.54 + 0.11 * portrait,
  }
}
function size(canvas: HTMLCanvasElement) {
  return [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)]
}
function playerPose(m: T.Group, id: number, time: number, ready: boolean) {
  const part = fairy.parts.find((part) => part.id === id)!
  animateMusician(m, time, 1, ready ? 'idle' : 'play', { bpm: fairy.bpm, notes: part.notes, bodyTime: time })
}
export function theatre(canvas: HTMLCanvasElement, quality: number, invalidate: () => void) {
  const ctx = canvas.getContext('webgl2', { alpha: true, antialias: quality > 0, premultipliedAlpha: true })
  if (!ctx) return flat(canvas, invalidate)
  const renderer = new T.WebGLRenderer({ canvas, context: ctx, alpha: true, antialias: quality > 0 })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(min(devicePixelRatio, [1, 1.4, 2][quality]))
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  camera.position.z = 30
  illuminate(scene)
  // Soft pools of stage light, then the small contact shadows of the shoes.
  const shade = radial('#2b0d34', [
    [0, 0.91],
    [0.48, 0.55],
    [0.75, 0.19],
    [1, 0],
  ])
  const light = radial('#fff4ab', [
    [0, 0.59],
    [0.5, 0.3],
    [0.85, 0.13],
    [1, 0],
  ])
  const plane = new T.PlaneGeometry(1, 1)
  function spot(lit = false) {
    const mesh = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({ map: lit ? light : shade, transparent: true, depthWrite: false }),
    )
    scene.add(mesh)
    mesh.position.z = lit ? -10 : -9
    return mesh
  }
  const band = instruments.map((id, i) => {
    const model = musician(id, true)
    model.rotation.y = i < 3 ? 0.25 : -0.25
    scene.add(model)
    return { model, id, shade: spot() }
  })
  const cast = [0, 1, 2].map((i) => {
    const actor = mouse(i)
    scene.add(actor.root)
    return { ...actor, pool: spot(true), drop: spot(), feet: [spot(), spot()] }
  })
  let lastW = 0,
    lastH = 0
  function draw(f: Frame) {
    const [w, h] = size(canvas)
    if (w !== lastW || h !== lastH) {
      lastW = w
      lastH = h
      renderer.setSize(w, h, false)
      camera.left = 0
      camera.right = w / h
      camera.top = 1
      camera.bottom = 0
      camera.updateProjectionMatrix()
    }
    const ratio = w / h
    const { unit, player, spread, row } = metrics(ratio, 1, !!f.lesson)
    for (const [i, { model, id, shade }] of band.entries()) {
      model.visible = shade.visible = !f.lesson
      if (f.lesson) continue
      const x = seats[i] * ratio,
        y = 1 - row + 0.014 * (i % 3)
      model.scale.setScalar(player)
      model.position.set(x, y, -4)
      shade.position.set(x, y, -7)
      shade.scale.set(2.4 * player, 0.54 * player, 1)
      playerPose(model, id, f.time, f.ready)
    }
    const states = dancers(f, spread)
    cast.forEach(({ root, pool, drop, feet, update }, i) => {
      const state = states[i]
      root.visible = pool.visible = drop.visible = feet[0].visible = feet[1].visible = !!state
      if (!state) return
      const { p, scale, angle } = state
      const u = unit * scale,
        x = state.x * ratio,
        y = 1 - state.y
      root.position.set(x, y, i ? 0 : 3)
      root.scale.setScalar(u)
      update(p, angle, f.lesson ? f.phase * phraseDuration : f.time)
      const altitude = Math.max(0, min(...p.legs.map((l) => l.toe.y)) - 0.05)
      pool.position.set(x, y, -10)
      pool.scale.set(u * 3.4, u * 0.73, 1)
      drop.position.set(x, y - 0.006, -8)
      drop.scale.set(u * (1.97 + altitude), 0.33 * u, 1)
      drop.material.opacity = 0.61 - altitude
      feet.forEach((pad, i) => {
        const toe = p.legs[i].toe
        const local = toe.clone().applyAxisAngle(new T.Vector3(0, 1, 0), p.turn + angle)
        pad.position.set(x + local.x * u, y, -7)
        pad.scale.set(u * 0.58, u * 0.09, 1)
        pad.material.opacity = Math.max(0, 1.1 - toe.y * 3)
      })
    })
    renderer.render(scene, camera)
  }
  return {
    draw,
    dispose() {
      disposeScene(scene)
      renderer.dispose()
    },
  }
}

function flat(canvas: HTMLCanvasElement, invalidate: () => void) {
  const c = canvas.getContext('2d')!
  const band = instruments.map((id) => {
    const img = new Image()
    img.onload = invalidate
    img.src = asset('/ballet/m' + id + '.webp')
    return img
  })
  function draw(f: Frame) {
    const [w, h] = size(canvas),
      dpr = min(2, devicePixelRatio)
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, w, h)
    const { unit, player, spread, row } = metrics(w, h, !!f.lesson)
    if (!f.lesson)
      band.forEach((img, i) => {
        const x = seats[i] * w,
          y = row * h,
          sz = player * 2.85
        if (img.naturalWidth)
          c.drawImage(img, x - sz / 2, y - sz + player * (0.16 + 0.044 * sin(i + f.time * 10)), sz, sz)
      })
    const cast = dancers(f, spread)
    for (let i = cast.length - 1; i >= 0; i--) {
      const { p, x, y, scale, angle } = cast[i]
      const u = unit * scale
      c.save()
      c.translate(x * w, y * h)
      c.scale(u, -u)
      c.beginPath()
      c.ellipse(0, 0, 0.81, 0.098, 0, 0, 2 * PI)
      c.fillStyle = '#40123860'
      c.fill()
      drawMouse(c, p, i, angle, f.lesson ? f.phase * phraseDuration : f.time)
      c.restore()
    }
  }
  return {
    draw,
    dispose() {
      band.forEach((img) => (img.onload = null))
    },
  }
}
