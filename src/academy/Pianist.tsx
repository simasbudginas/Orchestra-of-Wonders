import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { mouse } from '../ballet/mouse'
import { Sculpt, gold } from '../models/sculpt'
import { radial, disposeScene } from '../stage/scenery'
import { grand } from './grand'

type Props = { pitch?: number; costume?: number; reduced?: boolean; quality?: number }
const { PI, sin } = Math
const Vec = T.Vector3
const dresses = [0xe73c83, 0x9664fc, 0x10c2ba, 0xffac20]
function dress(costume: number) {
  const actor = mouse(costume % 3)
  actor.root.getObjectByName('tail')?.scale.set(0.91, 1, 1.19)
  if (costume === 3) {
    // Shift the rose velvet and lace to amber, preserving the baked shading.
    actor.root.traverse((node) => {
      if (!(node instanceof T.Mesh) || !['bodice', 'shoe', ''].includes(node.name)) return
      const color = node.geometry.attributes.color
      for (let i = 0; i < color.count; i++) {
        const r = color.getX(i),
          g = color.getY(i),
          b = color.getZ(i)
        if (r > b && b > g) color.setXYZ(i, r, g + 0.45 * (r - g), g * 0.74)
      }
    })
  }
  if (costume) {
    const jewels = new Sculpt()
    for (let i = -costume; i <= costume; i++) {
      const a = i * 0.45
      const x = 0.175 * sin(a),
        z = 0.041 + 0.175 * Math.cos(a)
      const y = 0.43 + 0.045 * costume - 0.052 * Math.abs(i)
      jewels.rod(gold, [x, 0.285, z], [x, y, z], 0.011)
      jewels.shape(new T.OctahedronGeometry(), dresses[costume], [x, y - 0.032, z], [0.033, 0.061, 0.033])
      jewels.ball(0xffefd4, [x, y + 0.025, z], 0.017)
    }
    actor.head.add(jewels.build('Royal tiara'))
  }
  return actor
}

function pianist(scene: T.Scene, costume: number) {
  let actor = dress(costume)
  const play = grand(scene)
  scene.add(actor.root)
  scene.add(new T.HemisphereLight(0xffedff, 0xfdacc6, 1.52))
  for (const [color, power, x, y, z] of [
    [0xffefd1, 2.38, -5, 6, 3],
    [0xffcc98, 3.55, 3, 4, -3],
    [0xaabfff, 1.52, 4, 2, 2],
  ]) {
    const lamp = new T.DirectionalLight(color, power)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  const shade = new T.Mesh(
    new T.PlaneGeometry(3, 3.15),
    new T.MeshBasicMaterial({
      map: radial('#0a031f', [
        [0, 0.96],
        [0.41, 0.63],
        [1, 0],
      ]),
      transparent: true,
    }),
  )
  shade.rotation.x = -PI / 2
  shade.position.z = 0.83
  scene.add(shade)
  const leg = (side: number) => ({
    hip: new Vec(0.1 * side, 0.628, 0),
    knee: new Vec(0.13 * side, 0.536, 0.428),
    ankle: new Vec(0.11 * side, 0.129, 0.367),
    toe: new Vec(0.095 * side, 0.065, 0.586),
  })
  const paws = [new Vec(-0.25, 1.061, 0.554), new Vec(0.25, 1.061, 0.554)]
  let bow = 0
  return (time: number, dt: number, outfit: number, pitch?: number) => {
    if (costume !== outfit) {
      const retired = new T.Scene()
      retired.add(actor.root)
      disposeScene(retired)
      costume = outfit
      actor = dress(costume)
      scene.add(actor.root)
    }
    const key = play(pitch)
    const blend = 1 - Math.exp(-dt * 21)
    bow += ((key ? 1 : 0) - bow) * (1 - Math.exp(-dt * 9))
    const hip = new Vec(0, 0.63, 0)
    const torso = new T.Quaternion().setFromEuler(
      new T.Euler(0.087 + 0.04 * bow + 0.022 * sin(time * 2.9), -0.354, -0.035 * sin(time * 2)),
    )
    const head = new T.Quaternion().setFromEuler(
      new T.Euler(
        0.086 + 0.262 * bow + 0.034 * sin(time * 3),
        -1.534 + 0.33 * bow + 0.085 * sin(time * 1.6),
        0.072 * sin(time * 2.3),
        'YXZ',
      ),
    )
    function arm(side: number) {
      const shoulder = new Vec(0.212 * side, 0.456, 0.043).applyQuaternion(torso).add(hip)
      const tip = paws[side < 0 ? 0 : 1]
      const target =
        key && (key.x <= 0 ? -1 : 1) === side
          ? new Vec(key.x, key.black ? 0.986 : 0.94, key.black ? 0.643 : 0.55)
          : new Vec(0.252 * side, 0.997 + 0.023 * sin(time * 3 + side), 0.553)
      tip.lerp(target, blend)
      const wrist = tip.clone().add(new Vec(0.038 * side, 0.052, -0.11))
      // Solve a two-link arm, swivelling the elbow down and away from the bodice.
      const reach = wrist.clone().sub(shoulder)
      const d = reach.length()
      const along = (d * d + 0.33 ** 2 - 0.3 ** 2) / (2 * d)
      const bend = new Vec(side * 0.26, -1, 0).projectOnPlane(reach).normalize()
      const elbow = shoulder
        .clone()
        .addScaledVector(reach, along / d)
        .addScaledVector(bend, Math.sqrt(Math.max(0, 0.33 ** 2 - along ** 2)))
      return { shoulder, elbow, wrist, tip }
    }
    actor.update(
      { hip, torso, head, legs: [leg(-1), leg(1)], arms: [arm(-1), arm(1)], turn: 0, flare: 0 },
      0,
      time,
    )
  }
}

function create(canvas: HTMLCanvasElement, costume: number, quality: number) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw new Error('WebGL unavailable')
  const gl = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  camera.position.set(-4, 2.093, -1.73)
  camera.lookAt(0, 0.967, 0.629)
  const move = pianist(scene, costume)
  let frame = 0,
    last = 0,
    visible = false,
    reduced = false,
    pitch: number | undefined
  function render(now: number) {
    if (!visible) return
    const dt = (now - last) / 1000
    if (reduced || dt >= 1 / 30) {
      last = now
      move(reduced ? 1 : now / 1000, reduced ? 1 : dt, costume, pitch)
      gl.render(scene, camera)
    }
    if (!reduced) frame = requestAnimationFrame(render)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(render)
  }
  const observer = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    visible = w > 0 && h > 0
    if (!visible) return
    gl.setPixelRatio(
      quality === 0 ? 1 : quality === 2 ? 2 : Math.min(1.75, Math.max(1.35, window.devicePixelRatio)),
    )
    gl.setSize(w, h, false)
    const half = Math.max(1.18, (1.395 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.left = (-half * w) / h
    camera.right = -camera.left
    camera.updateProjectionMatrix()
    refresh()
  })
  observer.observe(canvas)
  return {
    update(outfit: number, note?: number, still = false) {
      costume = outfit
      pitch = note
      reduced = still
      refresh()
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      disposeScene(scene)
      gl.dispose()
    },
  }
}

const size = { width: '100%', height: '100%', display: 'block' }
export default function Pianist({ pitch, costume = 0, reduced = false, quality = 1 }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ref = useRef<ReturnType<typeof create> | null>(null)
  const [failed, fail] = useState(false)
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const lost = () => fail(true)
    try {
      ref.current = create(el, costume, quality)
      el.addEventListener('webglcontextlost', lost)
    } catch {
      lost()
    }
    return () => {
      el.removeEventListener('webglcontextlost', lost)
      ref.current?.dispose()
      ref.current = null
    }
  }, [failed, quality])
  useEffect(() => ref.current?.update(costume, pitch, reduced), [pitch, reduced, costume, quality])
  return failed ? (
    <Illustration costume={costume} pitch={pitch} />
  ) : (
    <canvas ref={canvas} aria-hidden="true" style={size} />
  )
}

function Illustration({ pitch, costume = 0 }: Props) {
  const silk = '#' + (dresses[costume] ?? dresses[0]).toString(16)
  const keyX = pitch === undefined ? 121 : 117 + 1.17 * T.MathUtils.clamp(pitch - 48, 0, 36)
  return (
    <svg style={size} aria-hidden="true" viewBox="0 0 280 232">
      <g fill="#282853" stroke="#f8c56d" strokeWidth="3" strokeLinejoin="round">
        <path d="M37 163h71v10H37zm29 10h10v45H66zm78-40h12v85h-9zm96 0h12v85h-8z" />
        <path d="M163 99l83-72 7 6-84 70zm-49 14h49v-12h97v42H114z" />
        <path d="M223 57l9 45" />
        <path d="M115 113h49v14h-49z" fill="#fff5dc" />
        <path d="M124 113v8m9-8v8m9-8v8m18-8v8" stroke="#15112c" strokeWidth="5" />
      </g>
      {pitch !== undefined && <rect x={keyX - 2} y="115" width="5" height="10" fill="#ffce50" />}
      <path
        d="M34 151C2 151 1 124 18 124"
        fill="none"
        stroke="#e78b89"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M78 151l43 5 2 34" fill="none" stroke="#eac5a5" strokeWidth="12" strokeLinecap="round" />
      <ellipse cx="130" cy="191" rx="13" ry="7" fill={silk} />
      <path d="M70 154l33 12-2 33" fill="none" stroke="#ffdfb6" strokeWidth="12" strokeLinecap="round" />
      <ellipse cx="106" cy="199" rx="13" ry="7" fill={silk} />
      <path d="M53 90h33q-6 34 31 64q-45 21-96 1q38-27 32-65" fill={silk} stroke="#ffe792" strokeWidth="3" />
      <path d="M28 148q43 18 83 0M51 118h38" stroke="#ffe697" strokeWidth="4" fill="none" />
      <path d="M80 106q34 9 66 2" fill="none" stroke="#eac5a5" strokeWidth="11" strokeLinecap="round" />
      <g fill="#ffe2c4">
        {[37, 105].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="43" r="23" />
            <circle cx={cx} cy="43" r="16" fill="#fa9a9d" />
          </g>
        ))}
        <ellipse cx="72" cy="71" rx="42" ry="35" />
        <path
          d={pitch === undefined ? 'M57 112q28 25 68-15' : `M57 112Q91 137 ${keyX} 112`}
          stroke="#ffe2c4"
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
        />
      </g>
      {[67, 102].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="68" r="6" fill="#32162a" />
          <circle cx={cx - 2} cy="66" r="2" fill="#fff" />
        </g>
      ))}
      <circle cx="55" cy="79" r="7" fill="#ffb5a2" />
      <path d="M74 81l-30-4M74 84l-29 5M101 80l25-5M101 83l24 5" stroke="#9e6155" strokeWidth="1.25" />
      <ellipse cx="89" cy="79" rx="6" ry="4" fill="#cf406c" />
      <path d="M77 88q10 10 18 0" fill="none" stroke="#994862" strokeWidth="2" />
      <path d="M56 42l-4-21 13 10 8-20 8 20 12-10-4 21z" fill="#ffce50" />
      <circle cx="73" cy="32" r="5" fill={silk} />
      <path d="M45 37l4 9 10 1-7 6 2 9-9-5-8 5 2-9-7-6 10-1z" fill={silk} />
      <circle cx="45" cy="51" r="4" fill="#ffe37c" />
    </svg>
  )
}
