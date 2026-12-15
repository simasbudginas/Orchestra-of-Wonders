import * as T from 'three'
import { audio, type Song } from '../music'
import { musician, animateMusician } from '../models'
import { makePodium, radial, scenery, texture, disposeScene } from './scenery'
import { paint } from './panorama'

export interface StageProps {
  song: Song
  muted: number[]
  onPick: (id: number) => void
  camera: 'front' | 'eyes' | 'top' | 'orbit' | 'cinema'
  onOrbit: () => void
  phase: 'intro' | 'idle' | 'play' | 'pause' | 'end'
  reduced: boolean
  effects: boolean
  quality: 0 | 1 | 2
  lang: 0 | 1
  overlay?: boolean
}

// Increments on attacks, falls away across the note and relaxes in rests.
function articulation(notes: Song['parts'][number]['notes'], time: number) {
  let lo = 0,
    hi = notes.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (notes[mid].time > time) hi = mid
    else lo = mid + 1
  }
  const note = notes[lo - 1]
  if (!note || time > note.time + note.duration + 0.08) return 0
  return 1 - (0.9 * (time - note.time)) / (note.duration + 0.08)
}

const TAU = Math.PI * 2
const clamp = T.MathUtils.clamp
const ease = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3)

function createPerformers(scene: T.Scene, song: Song, quality: StageProps['quality']) {
  const brass = new T.MeshPhongMaterial({ color: '#e4a44b', specular: '#ffea7c' })
  const rim = new T.MeshPhongMaterial({ color: '#4d1d39', specular: '#a15e40', shininess: 28 })
  const top = new T.MeshPhongMaterial({ map: makePodium(song.id), specular: '#584633', shininess: 42 })
  const softShadow = radial('#1c0925', [
    [0, 0.96],
    [0.49, 0.86],
    [0.69, 0.45],
    [1, 0],
  ])
  const spot = radial('#ffde81', [
    [0, 0.64],
    [0.55, 0.3],
    [1, 0],
  ])
  const noteImage = texture(
    paint(96, (c) => {
      c.fillStyle = '#ffec81'
      c.shadowColor = '#ff9217'
      c.shadowBlur = 10
      c.font = 'bold 76px serif'
      c.textAlign = 'center'
      c.fillText('♪', 48, 75)
    }),
  )
  const plane = new T.PlaneGeometry(1, 1)
  // A beveled, open riser catches a thin glint under its brass lip.
  const pad = new T.LatheGeometry(
    [
      [1.035, -0.5],
      [1.035, -0.41],
      [0.984, -0.29],
      [0.984, 0.28],
      [1, 0.34],
      [1, 0.5],
    ].map(([r, y]) => new T.Vector2(r, y)),
    64,
  )
  const lip = new T.LatheGeometry(
    [
      [0.984, -0.5],
      [1.003, -0.36],
      [1.009, -0.13],
      [1.009, 0.3],
      [1.003, 0.5],
      [0.99, 0.55],
    ].map(([r, y]) => new T.Vector2(r, y)),
    64,
  )
  const disk = new T.CircleGeometry(1, 48)
  const frontCount = Math.max(1, Math.floor(song.parts.length / 3))
  const all = [...song.parts.map((p) => p.id), -1]
  return all.map((id, i) => {
    const upstage = i >= frontCount
    const conductor = id < 0
    const x = conductor
      ? 0
      : upstage
        ? (i - frontCount - (all.length - frontCount - 2) / 2) * 3.02
        : (i - (frontCount - 1) / 2) * 4.84
    const z = conductor ? 2.32 : upstage ? -1.79 + 0.02 * x * x : 0.87
    const radius = conductor ? 1 : 1.13
    const height = conductor ? 0.145 : upstage ? 0.285 : 0.085
    const seat = new T.Group()
    seat.position.set(x, 0, z)
    scene.add(seat)
    const drop = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({ map: softShadow, transparent: true, depthWrite: false }),
    )
    drop.scale.setScalar(radius * 3.56)
    drop.rotation.x = -Math.PI * 0.5
    drop.position.y = 0.008
    seat.add(drop)
    for (const [h, y, m] of [
      [height, height * 0.5, rim],
      [0.04, height - 0.024, brass],
    ] as const) {
      const side = new T.Mesh(m === brass ? lip : pad, m)
      const r = radius
      side.scale.set(r, h, r)
      side.position.y = y
      seat.add(side)
    }
    const mat = new T.Mesh(disk, top)
    mat.receiveShadow = true
    mat.rotation.x = -Math.PI * 0.5
    mat.scale.setScalar(radius)
    mat.position.y = height + 0.002
    seat.add(mat)
    const pool = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false }),
    )
    pool.rotation.x = -Math.PI * 0.5
    pool.scale.setScalar(radius * 2)
    pool.position.y = height + 0.009
    seat.add(pool)
    const model = musician(id, quality === 0 || (quality === 1 && upstage && !conductor))
    const performer = new T.Group()
    performer.add(model)
    const scale = conductor ? 0.94 : upstage ? 1.23 : 1.145
    model.scale.setScalar(scale)
    const contact = drop.clone()
    contact.scale.set(1.42 * scale, 0.91 * scale, 1)
    contact.position.z = 0.055
    contact.position.y = 0.014
    performer.add(contact)
    seat.add(performer)
    const note = new T.Sprite(new T.SpriteMaterial({ map: noteImage, depthWrite: false }))
    note.scale.setScalar(0.52)
    seat.add(note)
    const glow = new T.Mesh(
      new T.TorusGeometry(radius * 0.95, 0.032, 5, 50),
      new T.MeshBasicMaterial({ color: '#fff383' }),
    )
    glow.rotation.x = -Math.PI * 0.5
    glow.position.y = height + 0.01
    seat.add(glow)
    return {
      i,
      id,
      seat,
      performer,
      model,
      mat,
      glow,
      pool,
      note,
      height,
      scale,
      destination: seat.position.clone(),
    }
  })
}

/** Create a stage for one score. The draw loop reads the latest controls from React. */
export function concert(canvas: HTMLCanvasElement, labels: HTMLDivElement, current: () => StageProps) {
  const { song, quality } = current()
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(36, 1, 0.05, 60)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: quality !== 0,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = quality > 0
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const { lamps, rim, compose, updateWeather } = scenery(scene, song.id, quality)
  const performers = createPerformers(scene, song, quality)
  const targets = performers.slice(0, -1)
  const tags = Array.from(labels.querySelectorAll('button'))
  let width = 0,
    height = 0
  const resize = () => {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio * [0.8, 1, 1][quality], [1, 1.35, 2][quality])
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  let yaw = 0,
    pitch = 0.177,
    zoom = 1
  let drag: { x: number; y: number; yaw: number; pitch: number; active: boolean } | null = null
  let manual = false,
    hover = -1
  const pointer = new T.Vector2()
  const ray = new T.Raycaster()
  function pick(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - bounds.left) / width) * 2 - 1, (-(e.clientY - bounds.top) / height) * 2 + 1)
    ray.setFromCamera(pointer, camera)
    let closest = Infinity
    let choice = -1
    targets.forEach(({ model, mat }, i) => {
      const hit = ray.intersectObjects([model, mat], true)[0]
      if (hit && hit.distance < closest) {
        closest = hit.distance
        choice = i
      }
    })
    return choice
  }
  const handlers = new AbortController()
  const options = { signal: handlers.signal }
  function orbit() {
    if (!manual && current().camera !== 'orbit') {
      manual = true
      current().onOrbit()
    }
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return
      canvas.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY, yaw, pitch, active: false }
    },
    options,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (drag) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y
        if (drag.active || Math.abs(dx) + Math.abs(dy) > 4) {
          drag.active = true
          hover = -1
          orbit()
          yaw = drag.yaw - dx * 0.006
          pitch = clamp(drag.pitch + dy * 0.005, 0.09, 1.4)
        }
      } else hover = pick(e)
    },
    options,
  )
  canvas.addEventListener(
    'pointerleave',
    () => {
      hover = -1
    },
    options,
  )
  canvas.addEventListener(
    'pointercancel',
    () => {
      drag = null
    },
    options,
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (drag && !drag.active) {
        hover = pick(e)
        if (hover !== -1) current().onPick(performers[hover].id)
      }
      drag = null
    },
    options,
  )
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      orbit()
      zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.53, 1.46)
    },
    { ...options, passive: false },
  )

  // Keep the stage clear of the transport bar across common aspect ratios.
  const target = new T.Vector3(0, 1.09, 0)
  function moveCamera(time: number, dt: number) {
    const { camera: mode, reduced, phase } = current()
    const intro =
      phase === 'intro' && mode === 'front' && !reduced ? 1 - T.MathUtils.smootherstep(time, 0, 3.8) : 0
    const eyes = mode === 'eyes' && !manual
    const fov = eyes ? Math.max(76, (2 * Math.atan(1.7 / camera.aspect) * 180) / Math.PI) : 36
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    performers[performers.length - 1].seat.visible = !eyes

    if (eyes) {
      compose(camera.aspect, 0, 0.24, 0.8, 0)
      camera.position.set(0, 1.86, 3.78)
      camera.lookAt(0, 1.25, -1)
      camera.updateMatrixWorld()
      return
    }
    if (mode === 'orbit') manual = false
    if (!manual && mode !== 'orbit') {
      const cinema = mode === 'cinema' && !reduced
      const follow = dt === 0 || reduced ? 1 : 1 - Math.exp(-7 * dt)
      const delta = (cinema ? 0.43 * Math.sin(time * 0.23) : 0) - yaw
      yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * follow
      pitch +=
        ((mode === 'top' ? 1.04 : cinema ? 0.24 + 0.13 * Math.sin(time * 0.31) : 0.177) - pitch) * follow
      zoom += ((cinema ? 0.95 + 0.082 * Math.cos(time * 0.32) : 1) - zoom) * follow
    }
    const high = T.MathUtils.smoothstep(pitch, 0.15, 0.97)
    const fit = Math.max(11.65, 18.4 / camera.aspect)
    const r = Math.min(fit * zoom, 44) + 6.8 * intro
    target.y = 1.77 - 0.89 * high + 8.44 * intro
    camera.position.setFromSphericalCoords(r, Math.PI * 0.5 - pitch, yaw + intro * 0.1).add(target)
    compose(camera.aspect, yaw, pitch, zoom, intro)
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }

  const startedAt = performance.now()
  let raf = 0,
    last = 0,
    elapsed = 0,
    endTime = 0
  const marker = new T.Vector3()
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (last && (current().overlay || now - last < (quality === 0 ? 31 : 15))) return
    const dt = last ? Math.min(0.18, (now - last) / 1000) : 0
    last = now
    const { phase, reduced, muted, effects } = current()
    const active = phase === 'play' || phase === 'pause'
    const time = audio.time(),
      beat = (time * song.bpm) / 60
    const pulse = 0.5 + 0.5 * Math.cos(TAU * beat)
    if (phase === 'intro') elapsed = (now - startedAt) / 1000
    else if (phase !== 'pause') elapsed += dt
    endTime = phase === 'end' && !reduced ? endTime + dt : 0
    moveCamera(elapsed, dt)
    canvas.style.cursor = drag?.active ? 'grabbing' : hover !== -1 ? 'pointer' : 'grab'
    for (const {
      i,
      id,
      model,
      performer,
      seat,
      glow,
      pool,
      note,
      height: h,
      scale,
      destination,
    } of performers) {
      const conductor = id < 0
      const selected = i === hover || document.activeElement === tags[i]
      const mutedPart = muted.includes(id)
      const enter =
        phase === 'intro' && !reduced ? T.MathUtils.smoothstep(elapsed - i * 0.105, 1.04, 2.91) : 1
      // A flying podium carries the musician and anything too heavy to
      // walk in with (the piano, harp, drum kit) as one grounded group.
      seat.position.copy(destination)
      if (enter < 1) {
        const lift = 1 - enter
        if (conductor) seat.position.z += 5 * lift
        else seat.position.x += 8 * Math.sign(destination.x) * lift
        seat.position.y = lift * (0.54 + 0.23 * Math.sin(elapsed * 3 + i))
      }
      const x = seat.position.x
      performer.position.y = h
      performer.rotation.y = conductor ? Math.PI + Math.PI * ease(endTime) : -0.089 * destination.x
      const movementTime = active ? time : phase === 'end' ? endTime : elapsed
      const tune = phase === 'intro' && enter === 1
      const activity = conductor
        ? 0.37 + 0.63 * pulse
        : mutedPart
          ? 0
          : tune
            ? 0.6 * Math.sin(elapsed * 8 + i) ** 2
            : articulation(song.parts[i].notes, time)
      const pose = phase === 'end' ? 'bow' : enter < 1 ? 'enter' : active || tune ? 'play' : 'idle'
      animateMusician(model, reduced ? 0 : movementTime, reduced ? 0 : activity, pose, {
        bpm: song.bpm,
        bodyTime: reduced ? 0 : elapsed,
        notes: active && !conductor && !mutedPart ? song.parts[i].notes : undefined,
        bowTime: endTime,
        entrance: enter,
        reduced,
        muted: mutedPart,
      })
      if (model.userData.dimmed !== mutedPart) {
        model.userData.dimmed = mutedPart
        model.traverse((o) => {
          if (!(o instanceof T.Mesh && o.material instanceof T.MeshPhongMaterial)) return
          const m = o.material
          m.userData.originalTint ??= m.color.getHex()
          m.color.setHex(m.userData.originalTint)
          if (mutedPart) m.color.multiplyScalar(0.31)
        })
      }
      glow.visible = selected || (effects && enter < 0.97)
      pool.material.opacity = mutedPart
        ? 0.04
        : selected
          ? 1
          : active && effects
            ? 0.4 + 0.6 * activity
            : 0.55
      const p = (Math.max(0, beat * 0.5) + i * 0.44) % 1
      note.visible = !conductor && effects && !reduced && active && !mutedPart && activity > 0.01
      if (note.visible) {
        note.position.set((x > 0 ? 0.89 : -0.89) + Math.sin(p * 4) * 0.26, h + 1.68 + p * 1.38, 0)
        note.material.opacity = Math.sin(p * Math.PI)
      }
      if (conductor) continue
      marker.set(x, seat.position.y + h + scale * 2.15 + 0.09, seat.position.z).project(camera)
      const tag = tags[i]
      const px = clamp((marker.x + 1) * width * 0.5, 64, width - 64)
      const py = clamp((1 - marker.y) * height * 0.5, 68, height - 88)
      tag.style.transform =
        'translate(' + Math.round(px) + 'px,' + Math.round(py) + 'px) translate(-50%,-100%)'
      if (tag.dataset.show !== String(selected)) tag.dataset.show = String(selected)
    }
    rim.intensity = 3.55 + (active && effects && !reduced ? 0.36 * pulse : 0)
    lamps.visible = effects
    updateWeather(reduced ? 0 : elapsed, effects, active && !reduced ? pulse : 0)
    renderer.render(scene, camera)
  }
  frame(performance.now())
  return () => {
    cancelAnimationFrame(raf)
    handlers.abort()
    observer.disconnect()
    disposeScene(scene)
    renderer.dispose()
    if (!canvas.isConnected && !renderer.getContext().isContextLost()) renderer.forceContextLoss()
  }
}
