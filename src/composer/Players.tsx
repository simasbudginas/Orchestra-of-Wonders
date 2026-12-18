import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { musician, animateMusician } from '../models'
import { disposeScene, radial } from '../stage/scenery'
import { asset } from '../assets'
import { useGame } from '../ui'
import type { Event } from './theory'

type Props = {
  ids: number[]
  events: Event[]
  tempo: number
  time: number
  playing: boolean
  preview?: number
}
function create(canvas: HTMLCanvasElement, get: () => Props, quality: number, reduced: boolean) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw Error('No WebGL')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-2, 2, 1.4, -1.4, 0.1, 30)
  camera.position.set(0, 2.7, 10)
  camera.lookAt(0, 1.13, 0)
  const light = new T.DirectionalLight(0xffdfb8, 2.4)
  light.position.set(-4, 7, 5)
  const rim = new T.DirectionalLight(0xa6c5ff, 2.4)
  rim.position.set(3, 3, -2)
  scene.add(light, rim, new T.HemisphereLight(0xfff0ec, 0xd4adf2, 1.66))
  const { ids } = get()
  const cast = ids.map((id, i) => {
    const model = musician(id, quality === 0)
    const x = (i - (ids.length - 1) / 2) * 1.58
    model.position.set(x, 0, -Math.abs(x) * 0.15)
    model.rotation.y = -0.09 * x
    const shadow = new T.Mesh(
      new T.PlaneGeometry(2.3, 1.9),
      new T.MeshBasicMaterial({
        map: radial('#1e0a2b', [
          [0, 0.95],
          [0.42, 0.51],
          [1, 0],
        ]),
        transparent: true,
      }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(x, 0, model.position.z + 0.35)
    scene.add(model, shadow)
    return model
  })
  let previous = 0
  let frame = 0
  let changed = true
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const aspect = w / h
    const half = Math.max(1.38, (ids.length * 1.58 + 0.32) / (2 * aspect))
    camera.left = -half * aspect
    camera.right = half * aspect
    camera.top = half
    camera.bottom = -half
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(quality === 0 ? 1 : quality === 1 ? 1.5 : 2)
    renderer.setSize(w, h, false)
    changed = true
  })
  resize.observe(canvas)
  function draw(now: number) {
    const { playing, time, preview, tempo, events } = get()
    if (changed || (!reduced && (playing || preview !== undefined) && now - previous >= 1000 / 30)) {
      const elapsed = now / 1000
      previous = now
      changed = false
      cast.forEach((model, i) => {
        const id = ids[i]
        const notes = playing ? events.filter((e) => e.instrument === id) : undefined
        const active = playing ? !!notes?.length : id === preview
        animateMusician(model, playing ? time : elapsed, active ? 0.85 : 0, active ? 'play' : 'idle', {
          bpm: tempo,
          notes,
          reduced,
          bodyTime: reduced ? 0 : elapsed,
        })
      })
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return {
    refresh() {
      changed = true
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      disposeScene(scene)
      renderer.dispose()
    },
  }
}

export default function Players(props: Props) {
  const { s } = useGame()
  const canvas = useRef<HTMLCanvasElement>(null)
  const current = useRef(props)
  const view = useRef<ReturnType<typeof create> | null>(null)
  const [flat, fail] = useState(false)
  current.current = props
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const lost = () => fail(true)
    el.addEventListener('webglcontextlost', lost)
    try {
      view.current = create(el, () => current.current, s.quality, s.reduced)
    } catch {
      lost()
    }
    return () => {
      el.removeEventListener('webglcontextlost', lost)
      view.current?.dispose()
      view.current = null
    }
  }, [props.ids.join(','), s.quality, s.reduced, flat])
  useEffect(() => view.current?.refresh(), [props.playing, props.preview])
  return (
    <div aria-hidden className="cp-troupe" style={{ backgroundImage: 'url(' + asset('/theatre.webp') + ')' }}>
      {flat ? (
        props.ids.map((id) => (
          <img
            key={id}
            src={asset('/thumbs/' + id + '.webp')}
            style={{ width: Math.min(46, 90 / props.ids.length) + '%' }}
            alt=""
            className={
              props.preview === id ||
              props.events.some(
                (event) =>
                  props.playing &&
                  event.instrument === id &&
                  event.time <= props.time &&
                  event.time + event.duration > props.time,
              )
                ? 'cp-glow'
                : ''
            }
          />
        ))
      ) : (
        <canvas ref={canvas} />
      )}
    </div>
  )
}
