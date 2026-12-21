import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Circle,
  Diamond,
  Hexagon,
  Triangle,
  ArrowLeft,
  Gauge,
  Flame,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react'
import { audio, type Song } from './music'
import { instruments } from './instruments'
import {
  lessonChart,
  makeChart,
  scrollSpeed,
  multiplier,
  RhythmJudge,
  type Result,
  type Difficulty,
} from './rhythm'
import './rhythm.css'

type Props = {
  song: Song
  id: number
  difficulty: Difficulty
  keys: string[]
  lang: 0 | 1
  delay: number
  practice: boolean
  blocked: boolean
  lesson?: number
  demo?: boolean
  reduced: boolean
  effects: boolean
  onExit: () => void
  onEnd: (result: Result) => void
}

const signs = [Circle, Star, Diamond, Triangle, Hexagon]
const signNames = [
  ['Skritulys', 'Circle'],
  ['Žvaigždė', 'Star'],
  ['Rombas', 'Diamond'],
  ['Trikampis', 'Triangle'],
  ['Šešiakampis', 'Hexagon'],
]
const colors = ['#52f8cf', '#ff84bc', '#ffd459', '#72c8ff', '#be93ff']
const blue = '#191638',
  gold = '#ffdb83',
  white = '#fff8df'
const tau = Math.PI * 2
const displayTime = (time: number) =>
  Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
const restrict = (n: number) => Math.max(0, Math.min(1, n))

/** Perspective projection shared by rails, beat markers, sustain tails,
 * notes and the target sockets. At time zero all land exactly on the line. */
function drawTrack(
  canvas: HTMLCanvasElement,
  judge: RhythmJudge,
  now: number,
  bpm: number,
  speed: number,
  animate: boolean,
  effects: boolean,
) {
  const c = canvas.getContext('2d')
  if (!c) return
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const ratio = Math.min(window.devicePixelRatio || 1, 1.6)
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
  }
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.clearRect(0, 0, w, h)
  const lanes = judge.lanes,
    width = Math.min(w * 0.9, h * 0.92, 940)
  const cell = width / lanes,
    horizon = h * 0.21,
    target = h * 0.8
  const radius = Math.min(cell * 0.35, h * 0.047, 51)
  const look = [2.85, 2.45, 2.1][judge.level] / speed
  const x = (lane: number, scale = 1) => w / 2 + cell * scale * (lane - lanes / 2)
  const y = (scale: number) => target - ((1 - scale) * (target - horizon)) / 0.68
  const depth = (time: number) => 1 / (1 + (2.125 * (time - now)) / look)
  const vertical = (top: number, bottom: number, ...colors: string[]) => {
    const g = c.createLinearGradient(0, top, 0, bottom)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  const band = (lane1: number, lane2: number, far: number, near: number, fill: string | CanvasGradient) => {
    c.fillStyle = fill
    c.beginPath()
    c.moveTo(x(lane1, far), y(far))
    c.lineTo(x(lane2, far), y(far))
    c.lineTo(x(lane2, near), y(near))
    c.lineTo(x(lane1, near), y(near))
    c.fill()
  }
  const line = (x1: number, x2: number, height: number, size: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x1, height - size / 2, x2 - x1, size)
  }
  const circle = (cx: number, cy: number, r: number, fill: string | CanvasGradient) => {
    c.fillStyle = fill
    c.beginPath()
    c.arc(cx, cy, r, 0, tau)
    c.fill()
  }
  const glow = (cx: number, cy: number, r: number, color: string) => {
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    circle(cx, cy, r, g)
  }
  const glyph = (lane: number, cx: number, cy: number, r: number, color: string) => {
    if (lane === 0) {
      circle(cx, cy, r * 0.67, color)
      return
    }
    const sides = [0, 10, 4, 3, 6][lane]
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < sides; i++) {
      const angle = (tau * i) / sides
      const length = r * (lane === 1 && i % 2 ? 0.47 : 1)
      c.lineTo(cx + Math.sin(angle) * length, cy - Math.cos(angle) * length)
    }
    c.fill()
  }
  const jewel = (lane: number, scale: number) => {
    const cx = x(lane + 0.5, scale),
      cy = y(scale),
      r = radius * scale,
      color = colors[lane]
    if (effects) glow(cx, cy, r * 1.75, color + 'b0')
    circle(cx, cy + 0.13 * r, r * 0.93, '#130a2a')
    circle(cx, cy, r * 0.92, vertical(cy - r, cy + r, white, '#cd812f', gold))
    circle(cx, cy, r * 0.81, blue)
    circle(cx, cy, r * 0.73, vertical(cy - 0.8 * r, cy + 0.8 * r, white, color, color, '#ffffff'))
    glyph(lane, cx, cy + r * (lane === 3 ? 0.08 : 0), r * 0.5, blue)
  }
  // Velvet runway and beveled gold edging.
  const far = 0.32,
    near = 1.24,
    trim = lanes * 0.009
  band(0, lanes, far, near, vertical(horizon, h, '#6d4fb8c0', '#21154cef', '#161031fa', '#110d27'))
  for (const edge of [0, lanes]) {
    const direction = edge ? 1 : -1
    band(edge, edge + direction * trim * 3, far, near, '#1a1437')
    band(
      edge,
      edge + direction * trim,
      far,
      near,
      vertical(horizon, h, '#b67743', '#fff4bd', '#e4a048', '#fff4ac'),
    )
    band(edge + direction * trim * 2, edge + direction * trim * 2.3, far, near, gold)
  }
  for (let i = 0; i < lanes; i++) {
    band(
      i,
      i + 1,
      far,
      1,
      vertical(horizon, target, colors[i] + '00', colors[i] + (judge.down.has(i) ? '80' : '1e')),
    )
    if (i) band(i - 0.005, i + 0.005, far, 1, '#e1d7ff70')
  }
  const beat = 60 / bpm
  const pulse = animate ? now : 0
  for (let b = Math.ceil(pulse / beat); b <= (pulse + look) / beat; b++) {
    const z = depth(now + b * beat - pulse)
    line(x(0, z), x(lanes, z), y(z), z * 2, b % 4 ? '#f5eaff28' : '#f5eaff63')
    for (const edge of [0, lanes]) {
      const cx = x(edge, z),
        cy = y(z)
      if (effects && b % 4 === 0) glow(cx, cy, radius * z, '#fff0b0cc')
      circle(cx, cy, z * radius * 0.11, white)
    }
  }
  if (effects) {
    for (let i = 0; i < 38; i++) {
      const z = 1 - ((i * 0.317 + pulse * 0.054 + 1) % 1) * 0.68
      const cx = x(i % 2 ? lanes : 0, z) + (i % 2 ? 1 : -1) * (0.04 + (i % 7) * 0.02) * width
      const r = (1 + Math.cos(i * 5 + pulse * 2)) * 1.6
      line(cx - r, cx + r, y(z), 1, gold)
      line(cx - 0.5, cx + 0.5, y(z), r * 3, white)
    }
  }
  line(x(0), x(lanes), target, radius * 0.36, '#ffd46537')
  line(x(0), x(lanes), target, 3, white)
  for (let lane = 0; lane < lanes; lane++) {
    const cx = x(lane + 0.5),
      active = judge.down.has(lane),
      color = colors[lane]
    circle(cx, target, radius * 1.16, '#100b26')
    circle(cx, target, radius * 1.08, active ? white : color)
    circle(cx, target, radius * 0.94, active ? color : blue)
    circle(cx, target, radius * 0.78, color + '24')
    glyph(lane, cx, target + (lane === 3 ? radius * 0.08 : 0), radius * 0.51, active ? blue : color)
  }
  // Paint back to front so a chord or tail never occludes a nearer jewel.
  let last = judge.index
  while (last < judge.chart.length && judge.chart[last].time < now + look) last++
  for (let i = last - 1; i >= judge.index; i--) {
    const n = judge.chart[i],
      z = judge.holding && i === judge.index ? 1 : Math.min(1.018, depth(n.time))
    c.globalAlpha = restrict((z - far) / 0.035)
    if (n.lanes.length > 1) {
      const left = Math.min(...n.lanes),
        right = Math.max(...n.lanes)
      line(x(left + 0.5, z), x(right + 0.5, z), y(z), radius * z * 0.23, '#ffc863a8')
      line(x(left + 0.5, z), x(right + 0.5, z), y(z), radius * z * 0.09, white)
    }
    for (const lane of n.lanes) {
      if (n.hold > 0) {
        const tail = Math.max(far, depth(n.time + n.hold))
        const size = (radius / cell) * 0.35,
          center = lane + 0.5
        band(center - size, center + size, tail, z, colors[lane])
        band(center - size * 0.4, center + size * 0.4, tail, z, white)
        circle(x(center, tail), y(tail), radius * 0.34 * tail, white)
      }
      jewel(lane, z)
    }
  }
  c.globalAlpha = 1
  const cue = judge.feedback
  if (cue && effects && cue.kind !== 'miss') {
    const p = restrict((now - cue.time) / 0.38)
    if (p < 1)
      for (const lane of cue.lanes) {
        const cx = x(lane + 0.5)
        c.globalAlpha = 1 - p
        glow(cx, target, radius * 2.5, colors[lane])
        if (animate)
          for (let i = 0; i < 12; i++) {
            const d = radius * (1 + 2 * p)
            circle(cx + Math.cos(i * 0.53) * d, target + Math.sin(i * 0.53) * d, radius * 0.09, white)
          }
      }
    c.globalAlpha = 1
  }
}

export default function RhythmGame({
  song,
  id,
  difficulty,
  keys,
  lang,
  delay,
  practice,
  blocked,
  lesson,
  demo = false,
  reduced,
  effects,
  onExit,
  onEnd,
}: Props) {
  const end = practice ? Math.min(song.duration, 20) : song.duration
  const canvas = useRef<HTMLCanvasElement>(null)
  const controls = useRef({ pause() {}, toggle() {}, restart() {}, hit(_lane: number, _down: boolean) {} })
  const overlay = useRef(blocked)
  overlay.current = blocked
  const callback = useRef(onEnd)
  callback.current = onEnd
  const meter = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const timer = useRef<HTMLSpanElement>(null)
  const speedLabel = useRef<HTMLSpanElement>(null)
  const pads = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [count, setCount] = useState(3)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const map = keys.join('|').toUpperCase()
  const t = (lt: string, en: string) => (lang ? en : lt)

  useEffect(() => {
    const labels = lang
      ? { perfect: 'Perfect!', good: 'Good!', miss: 'Miss', hold: 'Hold!' }
      : { perfect: 'Puikiai!', good: 'Gerai!', miss: 'Praleista', hold: 'Laikyk!' }
    const chart =
      lesson === undefined
        ? makeChart(song, id, difficulty).filter((n) => n.time + n.hold <= end - 0.3)
        : lessonChart(song, lesson)
    const beat = 60 / song.bpm
    const leadIn = lesson === undefined ? 2.8 : 3 * beat
    const mapping = map.split('|')
    let judge = new RhythmJudge(chart, difficulty, lesson)
    let frame = 0,
      frozen = false,
      done = false,
      resumeAt = 0
    let stoppedTime = 0
    const time = () => (resumeAt ? stoppedTime : audio.time()) - delay / 1000
    const pause = () => {
      if (frozen || done) return
      if (!resumeAt) {
        audio.pause()
        stoppedTime = audio.time()
      }
      resumeAt = 0
      judge.pause(stoppedTime - delay / 1000)
      frozen = true
      setPaused(true)
      cancelAnimationFrame(frame)
    }
    const toggle = () => {
      if (!frozen) return pause()
      frozen = false
      setPaused(false)
      if (stoppedTime < -0.5) audio.play(stoppedTime, id)
      else resumeAt = performance.now() + 1800
      frame = requestAnimationFrame(tick)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      frozen = false
      resumeAt = 0
      setPaused(false)
      judge = new RhythmJudge(chart, difficulty, lesson)
      audio.play(-leadIn, id)
      frame = requestAnimationFrame(tick)
    }
    const hit = (lane: number, down: boolean) => {
      if (done || frozen || (resumeAt && !judge.holding)) return
      const before = judge.index
      if (down) {
        const held = judge.holding && judge.current?.lanes.includes(lane) && !judge.down.has(lane)
        const played = judge.press(lane, time())
        if (played) {
          const index = judge.holding ? judge.index : judge.index - 1
          audio.playPhrase(played.time, chart[index + 1]?.time ?? end)
        } else if (held && judge.holding && !resumeAt) {
          // Re-engaging a sustain during the grace period after a pause.
          audio.playPhrase(Math.max(0, audio.time()), chart[judge.index + 1]?.time ?? end)
        }
      } else judge.release(lane, time())
      if (before !== judge.index && judge.feedback?.kind === 'miss') audio.endPhrase()
    }
    const input = (event: KeyboardEvent) => {
      if (overlay.current || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
      const lane = mapping.indexOf(
        /^(Key[A-Z]|Digit[0-9])$/.test(event.code) ? event.code.slice(-1) : event.key.toUpperCase(),
      )
      if (frozen && event.code === 'Space' && event.target instanceof HTMLButtonElement) return
      if (event.code === 'Escape' || (lane < 0 && event.code === 'Space')) {
        event.preventDefault()
        if (event.type === 'keydown') toggle()
      } else if (lane >= 0 && !frozen && !demo) {
        event.preventDefault()
        hit(lane, event.type === 'keydown')
      }
    }
    const visibility = () => {
      if (document.hidden) pause()
    }
    function tick(timestamp: number) {
      if (done || frozen) return
      if (resumeAt && timestamp >= resumeAt) {
        resumeAt = 0
        audio.play(stoppedTime, id)
        if (judge.holding && judge.current?.lanes.every((lane) => judge.down.has(lane))) {
          audio.playPhrase(Math.max(0, stoppedTime), chart[judge.index + 1]?.time ?? end)
        }
      }
      const elapsed = resumeAt ? stoppedTime : audio.time()
      const now = elapsed - delay / 1000
      const remaining = resumeAt
        ? (resumeAt - timestamp) / 600
        : lesson === undefined
          ? (-elapsed - 0.26) / 0.85
          : -elapsed / beat
      setCount(Math.min(3, Math.max(0, Math.ceil(remaining))))
      if (!resumeAt) {
        if (demo && judge.current && judge.current.time <= now) {
          const note = judge.current
          hit(note.lanes[0], true)
          hit(note.lanes[0], false)
        }
        const before = judge.index
        judge.update(now)
        if (before !== judge.index && judge.feedback?.kind === 'miss') audio.endPhrase()
      }
      if (!practice) {
        setScore(judge.score)
        setCombo(judge.streak)
      }
      const speed = lesson === undefined ? scrollSpeed(now, end) : 0.85
      const label = (lang ? speed.toFixed(2) : speed.toFixed(2).replace('.', ',')) + '×'
      if (speedLabel.current && speedLabel.current.textContent !== label)
        speedLabel.current.textContent = label
      if (canvas.current) drawTrack(canvas.current, judge, now, song.bpm, speed, !reduced && effects, effects)
      if (meter.current) meter.current.style.transform = 'scaleX(' + restrict(elapsed / end) + ')'
      const readout = displayTime(Math.max(0, elapsed))
      if (timer.current && timer.current.textContent !== readout) timer.current.textContent = readout
      if (feedback.current) {
        const cue = judge.feedback
        const show = cue && (judge.holding || now - cue.time < 0.44)
        const tapNow =
          lesson !== undefined && judge.current && Math.abs(judge.current.time - now) <= judge.window * 0.8
        const kind = show ? cue.kind : tapNow && !demo ? 'tap' : ''
        if (feedback.current.dataset.kind !== kind) {
          feedback.current.dataset.kind = kind
          feedback.current.textContent =
            kind === 'tap'
              ? t('Spausk!', 'Tap!')
              : kind === 'miss' && lesson !== undefined
                ? t('Lauk kito ženklo', 'Wait for the next shape')
                : kind
                  ? labels[kind]
                  : ''
        }
      }
      if (pads.current)
        Array.from(pads.current.children).forEach((el, i) => {
          el.classList.toggle(
            'is-down',
            judge.down.has(i) ||
              (demo && judge.feedback?.lanes.includes(i) && now - judge.feedback.time < 0.32),
          )
          el.classList.toggle(
            'rg-ready',
            lesson !== undefined &&
              !demo &&
              !!judge.current?.lanes.includes(i) &&
              Math.abs(judge.current.time - now) <= judge.window * 0.8,
          )
        })
      if (elapsed >= end) {
        done = true
        audio.stop()
        callback.current(practice ? { score: 0, combo: 0, accuracy: 0, medal: 0 } : judge.result())
        return
      }
      frame = requestAnimationFrame(tick)
    }
    controls.current = { pause, toggle, restart, hit }
    window.addEventListener('keydown', input, true)
    window.addEventListener('keyup', input, true)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', visibility)
    restart()
    visibility()
    if (overlay.current) pause()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', input, true)
      window.removeEventListener('keyup', input, true)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', visibility)
      audio.stop()
    }
  }, [song, id, difficulty, map, lang, delay, practice, end, reduced, effects, lesson, demo])

  // Keep the judge and playhead intact while the profile dialog owns input.
  // The player can resume explicitly after closing the dialog.
  useEffect(() => {
    if (blocked) controls.current.pause()
  }, [blocked])

  const difficultyName =
    lesson !== undefined
      ? song.bpm + ' BPM'
      : lang
        ? ['Easy', 'Medium', 'Hard'][difficulty]
        : ['Lengvas', 'Vidutinis', 'Sunkus'][difficulty]
  const hint = demo
    ? t('Žiūrėk, kada nušvinta mygtukas.', 'Watch when the button lights up.')
    : matchMedia('(pointer:coarse)').matches
      ? t('Kai ženklai sutaps, paliesk tokį pat ženklą!', 'Tap the matching shape as it reaches the line!')
      : t(
          'Kai nata pasieks liniją, spausk jos klavišą.',
          'Press the matching key as the note reaches the line.',
        )
  return (
    <section
      className={'rg-game' + (lesson !== undefined ? ' rg-intro' : '')}
      aria-label={t('Ritmo nuotykis', 'Rhythm Adventure')}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <div className="rg-hud">
        <div className="rg-song">
          <strong>{song.title[lang]}</strong>
          <span>
            {instruments[id].name[lang]} · {difficultyName}
          </span>
        </div>
        <div className="rg-stats">
          {demo ? (
            <span>
              <Music2 />
              {t('Pavyzdys', 'Demo')}
            </span>
          ) : practice ? (
            <>
              <Music2 /> {t('Treniruotė', 'Practice')}
            </>
          ) : (
            <>
              <span title={t('Taškai', 'Score')}>
                <Star fill="currentColor" />
                {score.toLocaleString(lang ? 'en-US' : 'lt-LT')}
              </span>
              <span title={t('Kombinacija', 'Combo')}>
                <Flame fill="currentColor" />
                {combo}
              </span>
              <b title={t('Daugiklis', 'Multiplier')}>×{multiplier(combo)}</b>
            </>
          )}
        </div>
        <div className="rg-timer">
          <span className="rg-speed" title={t('Natų judėjimo greitis', 'Note scroll speed')}>
            <Gauge size={18} />
            <span ref={speedLabel} />
          </span>
          <span>
            <span ref={timer}>0:00</span> / {displayTime(end)}
          </span>
          <button
            type="button"
            aria-label={t('Pristabdyti', 'Pause')}
            aria-keyshortcuts="Escape Space"
            disabled={paused}
            onClick={() => controls.current.toggle()}
          >
            <Pause fill="currentColor" />
          </button>
        </div>
        <div className="rg-progress">
          <div ref={meter} />
        </div>
      </div>
      <div className="rg-feedback" ref={feedback} />
      <div className="rg-pads" ref={pads}>
        {keys.map((key, lane) => {
          const Sign = signs[lane]
          return (
            <button
              aria-label={signNames[lane][lang] + ' · ' + key}
              key={key}
              tabIndex={-1}
              aria-disabled={demo}
              style={{ '--lane': colors[lane] } as CSSProperties}
              onPointerDown={(e) => {
                e.preventDefault()
                if (demo) return
                e.currentTarget.setPointerCapture(e.pointerId)
                controls.current.hit(lane, true)
              }}
              onLostPointerCapture={() => controls.current.hit(lane, false)}
            >
              <Sign fill="currentColor" aria-hidden />
              <span>{key}</span>
            </button>
          )
        })}
      </div>
      {count > 0 && !paused && (
        <div className="rg-count">
          <strong>{count}</strong>
          <span>{hint}</span>
        </div>
      )}
      {paused && !blocked && (
        <div className="rg-cover">
          <div className="rg-dialog" role="dialog" aria-modal="true" aria-labelledby="rg-title">
            <h2 id="rg-title">{t('Pauzė', 'Paused')}</h2>
            <p>
              {hint}{' '}
              {difficulty > 0 &&
                t(
                  'Sujungtų natų klavišus spausk kartu. Jei nata turi uodegėlę, laikyk klavišą iki jos galo.',
                  'Play linked notes together. Hold long notes to the end.',
                )}
            </p>
            <button autoFocus onClick={() => controls.current.toggle()}>
              <Play fill="currentColor" />
              {t('Tęsti', 'Resume')}
            </button>
            <button onClick={() => controls.current.restart()}>
              <RotateCcw />
              {t('Iš naujo', 'Restart')}
            </button>
            <button onClick={onExit}>
              <ArrowLeft />
              {lesson === undefined
                ? t('Grįžti į kūrinius', 'Back to songs')
                : t('Grįžti į pamoką', 'Back to lesson')}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
