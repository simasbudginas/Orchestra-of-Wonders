import { asset } from './assets.ts'
import { useEffect, useRef, useState } from 'react'
import { Box, Cat, Rotate3d, RotateCcw } from 'lucide-react'
import * as T from 'three'
import { animateMusician, instrument, musician } from './models'
import { instruments } from './instruments'
import { audio } from './music'
import { soloPart } from './music/sampler'

type Props = { id: number; lang: 0 | 1; reduced: boolean; playing: boolean }

// Keep captions on the edges, with short, non-overlapping callouts. Reassign
// slots after a drag so the player can read the labels from behind as well.
function captionSlots(points: T.Vector3[], tall: boolean) {
  const slots = [-0.8, 0.8].flatMap((x) => (tall ? [0.8, 0, -0.8] : [0.8, -0.8]).map((y) => ({ x, y })))
  let best = Infinity
  let result = slots.slice(0, 3)
  for (const a of slots)
    for (const b of slots)
      for (const c of slots) {
        if (a === b || b === c || a === c) continue
        const order = [a, b, c]
        const score = order.reduce(
          (sum, { x, y }, i) => sum + (points[i].x - x) ** 2 + (points[i].y - y) ** 2,
          0,
        )
        if (score < best) {
          best = score
          result = order
        }
      }
  return result
}

function inspect(
  renderer: T.WebGLRenderer,
  viewport: HTMLElement,
  id: number,
  asPlayer: boolean,
  options: { current: Props },
) {
  const canvas = renderer.domElement
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(29, 1, 0.1, 50)
  const key = new T.DirectionalLight(0xffead1, 2.2)
  key.position.set(-3, 5, 4)
  const rim = new T.DirectionalLight(0xb9edff, 2.65)
  rim.position.set(3, 2, -3)
  scene.add(key, rim, new T.HemisphereLight(0xfffaff, 0xe7beff, 1.65))

  const pivot = new T.Group()
  const model = asPlayer ? musician(id) : instrument(id)
  const bounds = new T.Box3().setFromObject(model)
  const size = bounds.getSize(new T.Vector3())
  const tall = size.y > size.x * 1.65
  pivot.scale.setScalar(2 / Math.max(size.x, size.y, size.z))
  const center = bounds.getCenter(new T.Vector3())
  const origin = new T.Group()
  origin.position.copy(center).negate()
  origin.add(model)
  pivot.add(origin)
  scene.add(pivot)

  const anchors: T.Vector3[] = asPlayer ? [] : model.userData.parts
  const points = anchors.map(() => new T.Vector3())
  const labels = viewport.querySelectorAll<HTMLElement>('.ow-pin')
  const lines = viewport.querySelectorAll('line')
  const dots = viewport.querySelectorAll('circle')
  let placeLabels = true,
    dirty = true
  const percent = (v: number) => (1 + v) * 50 + '%'
  function placePins() {
    points.forEach((v, i) => v.copy(anchors[i]).applyMatrix4(model.matrixWorld).project(camera))
    if (placeLabels) {
      captionSlots(points, tall).forEach(({ x, y }, i) => {
        labels[i].style.left = x < 0 ? '3%' : 'auto'
        labels[i].style.right = x > 0 ? '3%' : 'auto'
        labels[i].style.top = percent(-y)
        lines[i].setAttribute('x1', percent(x))
        lines[i].setAttribute('y1', percent(-y))
      })
      placeLabels = false
    }
    points.forEach(({ x, y }, i) => {
      lines[i].setAttribute('x2', percent(x))
      lines[i].setAttribute('y2', percent(-y))
      dots[i].setAttribute('cx', percent(x))
      dots[i].setAttribute('cy', percent(-y))
    })
  }
  function resizeViewport() {
    const { clientWidth: w, clientHeight: h } = viewport
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Leave room for annotations on wide models and for moving arms on players.
    const fit = asPlayer ? 0.85 : tall ? 0.89 : size.x > size.y * 1.7 ? 0.8 : 0.68
    camera.position.z = 1 / (fit * Math.tan((camera.fov * Math.PI) / 360) * Math.min(camera.aspect, 1))
    camera.updateProjectionMatrix()
    placeLabels = dirty = true
  }
  const resize = new ResizeObserver(resizeViewport)
  resizeViewport()
  resize.observe(viewport)

  const startYaw = asPlayer ? 0 : id >= 25 ? -2.78 : id === 20 ? -0.68 : -0.29
  const startPitch = asPlayer ? 0.06 : id >= 25 ? 0.53 : 0.32
  let yaw = startYaw,
    pitch = startPitch,
    auto = true
  let drag: { pointer: number; x: number; y: number } | undefined
  function rotate(dx: number, dy: number) {
    if (auto) yaw = pivot.rotation.y
    auto = false
    yaw += dx
    pitch = T.MathUtils.clamp(pitch + dy, -1.45, 1.45)
    dirty = true
  }
  function reset() {
    yaw = startYaw
    pitch = startPitch
    auto = placeLabels = dirty = true
  }
  canvas.onpointerdown = (e) => {
    if (drag || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { pointer: e.pointerId, x: e.clientX, y: e.clientY }
    canvas.focus({ preventScroll: true })
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.pointer) return
    rotate((e.clientX - drag.x) * 0.016, (e.clientY - drag.y) * 0.012)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onlostpointercapture = () => {
    drag = undefined
    placeLabels = dirty = true
  }
  canvas.onkeydown = (e) => {
    switch (e.key) {
      case 'ArrowLeft':
        rotate(-0.2, 0)
        break
      case 'ArrowRight':
        rotate(0.2, 0)
        break
      case 'ArrowUp':
        rotate(0, -0.15)
        break
      case 'ArrowDown':
        rotate(0, 0.15)
        break
      case 'Home':
        reset()
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    placeLabels = true
  }

  let raf = 0
  const solo = asPlayer ? soloPart(id).notes : []
  const since = performance.now()
  function draw(now: number) {
    raf = requestAnimationFrame(draw)
    const { reduced, playing } = options.current
    if (!dirty && (reduced || (!auto && !asPlayer))) return
    const t = (now - since) / 1000
    const sway = auto && !reduced ? Math.sin(t * 0.7) * 0.17 : 0
    pivot.rotation.set(pitch, yaw + sway, 0)
    if (asPlayer) {
      const time = playing && !reduced ? audio.demoTime() : -1
      const note = solo.find((n) => time >= n.time && time < n.time + n.duration)
      const strike = note ? 1 - (time - note.time) / note.duration : 0
      animateMusician(model, reduced ? 0 : time < 0 ? t : time, strike, time >= 0 ? 'play' : 'idle', {
        bpm: 60 / 0.355,
        notes: solo,
        reduced,
        bodyTime: reduced ? 0 : t,
      })
    }
    renderer.render(scene, camera)
    if (!asPlayer) placePins()
    dirty = false
  }
  raf = requestAnimationFrame(draw)
  return {
    reset,
    dispose() {
      cancelAnimationFrame(raf)
      resize.disconnect()
      canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = canvas.onkeydown = null
      model.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          const materials = Array.isArray(o.material) ? o.material : [o.material]
          materials.forEach((m) => m.dispose())
        }
      })
    },
  }
}

export default function Viewer(props: Props) {
  const { id, lang, playing } = props
  const data = instruments[id]
  const viewport = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<T.WebGLRenderer | null>(null)
  const controller = useRef<ReturnType<typeof inspect> | null>(null)
  const options = useRef(props)
  const [asPlayer, setPlayer] = useState(playing)
  const [failed, setFailed] = useState(false)
  const parts = lang ? 'Parts' : 'Dalys'
  const hint = lang ? 'Drag to rotate' : 'Suk vilkdamas pele'
  const reset = lang ? 'Reset view' : 'Pradinis vaizdas'

  useEffect(() => {
    options.current = props
  })
  useEffect(() => {
    if (playing) setPlayer(true)
  }, [playing])
  useEffect(() => {
    if (failed || !canvas.current) return
    const el = canvas.current
    const lost = () => setFailed(true)
    try {
      const r = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true })
      r.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.current = r
      el.addEventListener('webglcontextlost', lost)
      return () => {
        renderer.current = null
        el.removeEventListener('webglcontextlost', lost)
        r.dispose()
        if (!el.isConnected && !r.getContext().isContextLost()) r.forceContextLoss()
      }
    } catch {
      lost()
    }
  }, [failed])

  useEffect(() => {
    if (!renderer.current || !viewport.current) return
    const view = inspect(renderer.current, viewport.current, id, asPlayer, options)
    controller.current = view
    return () => {
      view.dispose()
      controller.current = null
    }
  }, [id, asPlayer, failed])

  return (
    <div className="ow-viewer">
      <style>{`
      .ow-viewer {width:100%;height:100%;display:flex;flex-direction:column;align-items:center;
        justify-content:center;padding:12px 0;gap:6px;box-sizing:border-box;user-select:none;
        background:radial-gradient(ellipse at center,#7667ea44,transparent 72%)}
      .ow-viewer button,.ow-viewer footer,.ow-viewer nav {display:flex;align-items:center;justify-content:center;gap:6px}
      .ow-viewer button {min-height:32px;cursor:pointer;background:transparent;color:#ffe4a0;border:none;
        border-radius:20px;font:inherit;font-weight:800;font-size:14px;padding:5px 12px}
      .ow-viewer nav,.ow-viewer .ow-retry {background:#0d1334dd;border:1px solid #fff3;border-radius:24px;padding:3px}
      .ow-viewer .ow-retry {padding:6px 12px}
      .ow-viewer button:hover {background:#594794}
      .ow-viewer button[aria-pressed=true] {color:#35204c;background:linear-gradient(#fff0a1,#ffbe55)}
      .ow-viewer .ow-frame {position:relative;width:100%;flex:1;min-height:0;container-type:inline-size}
      .ow-frame canvas,.ow-frame svg {position:absolute;inset:0;width:100%;height:100%}
      .ow-frame canvas {cursor:grab;touch-action:none;border-radius:10px;outline-offset:-3px}
      .ow-frame canvas:active {cursor:grabbing}
      .ow-frame svg {pointer-events:none;filter:drop-shadow(0 1px 2px #0e133b)}
      .ow-frame .ow-pin {position:absolute;pointer-events:none;transform:translateY(-50%);
        width:fit-content;max-width:38%;min-width:17%;box-sizing:border-box;text-align:center;padding:5px 8px;
        background:#151942;border:1px solid #ffd47299;border-radius:15px;color:#fff4d6;font-size:13px;
        font-weight:800;line-height:1.15;overflow-wrap:anywhere;box-shadow:0 3px 8px #08103666}
      .ow-viewer footer {color:#dfddff;font-size:13px;font-weight:700}
      .ow-viewer footer button {padding:5px 8px}
      @container (max-width: 325px) { .ow-frame .ow-pin {font-size:12px;padding:4px 5px} }
    `}</style>
      {failed ? (
        <>
          <img
            src={asset('/thumbs/' + id + '.webp')}
            alt={data.name[lang]}
            style={{ height: '30%', objectFit: 'contain' }}
          />
          <strong>{parts}</strong>
          {data.parts.map((pair) => (
            <span key={pair[0]}>{pair[lang]}</span>
          ))}
          <p role="status">{lang ? '3D preview unavailable' : '3D apžiūra nepasiekiama'}</p>
          <button className="ow-retry" type="button" onClick={() => setFailed(false)}>
            <RotateCcw size={16} />
            {lang ? 'Retry' : 'Bandyti dar kartą'}
          </button>
        </>
      ) : (
        <>
          <nav>
            <button type="button" aria-pressed={!asPlayer} onClick={() => setPlayer(false)}>
              <Box size={17} />
              {parts}
            </button>
            <button type="button" aria-pressed={asPlayer} onClick={() => setPlayer(true)}>
              <Cat size={17} />
              {lang ? 'Musician' : 'Muzikantas'}
            </button>
          </nav>
          <div className="ow-frame" ref={viewport}>
            <canvas
              ref={canvas}
              tabIndex={0}
              role="img"
              aria-label={data.name[lang] + '. ' + hint}
              aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
            />
            {!asPlayer && (
              <>
                <svg aria-hidden="true">
                  {data.parts.map((_, i) => (
                    <line key={i} stroke="#ffe697" strokeWidth="1.5" />
                  ))}
                  {data.parts.map((_, i) => (
                    <circle key={i} r="4" fill="#ffb331" stroke="white" strokeWidth="2" />
                  ))}
                </svg>
                {data.parts.map((pair, i) => (
                  <span key={i} className="ow-pin">
                    {pair[lang]}
                  </span>
                ))}
              </>
            )}
          </div>
          <footer>
            <Rotate3d size={18} />
            {hint}
            <button
              type="button"
              title={reset}
              aria-label={reset}
              onClick={() => controller.current?.reset()}
            >
              <RotateCcw size={16} />
            </button>
          </footer>
        </>
      )}
    </div>
  )
}
