import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  House,
  Music,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { SoundButton } from '../Menu'
import { read, save } from '../save'
import { asset } from '../assets'
import { noteName, noteColor } from '../academy/notes'
import { AcademySound } from '../academy/sound'
import { checkpoint, course, secretX, resumeRun, step } from './course'
import { trailMelody } from './melody'
import { Mouse } from './Mouse'
import './trail.css'

type Status = 'ready' | 'opening' | 'go' | 'paused' | 'error' | 'won'
const held = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyW'])
const last = course.length
export default function Trail({ room }: { room: () => void }) {
  const { s, t, reward, musician } = useGame()
  const key = 'trail.' + musician
  const [sound] = useState(() => new AcademySound())
  const [status, set] = useState<Status>('ready')
  const [found, count] = useState(() => resumeRun(read(key, {})))
  const run = useRef({ ...found })
  const [waiting, wait] = useState(false)
  const [active, mark] = useState(-1)
  const [moving, move] = useState(1)
  const direction = useRef(1)
  const jump = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const mouse = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const ticket = useRef(0)
  const playing = status === 'go'
  const won = status === 'won'
  const done = useRef(reward)
  done.current = reward
  const message = t('Paliesk, kad šoktum!', 'Tap to jump!')
  const scene = trailMelody.name[s.lang]
  useEffect(() => sound.options(s), [s, sound])
  function stop() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    sound.stop()
    mark(-1)
  }
  function perform() {
    stop()
    for (const [i, { at, pitch, beats }] of trailMelody.notes.entries()) {
      sound.note(pitch, 25, beats * 0.53, (at * 60) / trailMelody.bpm)
      timers.current.push(window.setTimeout(() => mark(i), (at * 60000) / trailMelody.bpm))
    }
    timers.current.push(window.setTimeout(() => mark(-1), (10000 * 60) / trailMelody.bpm))
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        stop()
        ticket.current++
        set((value) => (value === 'go' || value === 'opening' ? 'paused' : value))
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      ticket.current++
      timers.current.forEach(clearTimeout)
      sound.dispose()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [sound])
  function begin() {
    if (won) {
      run.current = checkpoint()
      count({ ...run.current })
      save(key, { count: 0, secret: false })
    }
    const turn = ++ticket.current
    stop()
    set('opening')
    sound.unlock().then(
      () => {
        if (turn === ticket.current) set('go')
      },
      () => {
        if (turn === ticket.current) set('error')
      },
    )
  }
  function steer(heading: number) {
    direction.current = heading
    move(heading)
  }
  function leap() {
    if (playing) jump.current = true
  }
  useEffect(() => {
    function keyDown(e: KeyboardEvent) {
      if (!held.has(e.code) || !playing || e.ctrlKey || e.altKey || e.metaKey) return
      if (
        e.code === 'Space' &&
        e.target instanceof HTMLButtonElement &&
        !e.target.closest('.trail-actions,.trail-field')
      )
        return
      e.preventDefault()
      if (e.repeat) return
      if (['ArrowLeft', 'KeyA'].includes(e.code)) steer(-1)
      else if (['ArrowRight', 'KeyD'].includes(e.code)) steer(1)
      else leap()
    }
    window.addEventListener('keydown', keyDown)
    return () => window.removeEventListener('keydown', keyDown)
  }, [playing])
  useEffect(() => {
    const field = stage.current!,
      actor = mouse.current!,
      game = run.current
    function paint() {
      field.style.setProperty('--shift', -game.x + 'px')
      field.style.setProperty('--scenery', Math.min(100, game.x / 18) + '%')
      actor.style.transform = 'translateY(' + -game.y + 'px) scaleX(' + direction.current + ')'
      actor.classList.toggle('aloft', game.y > 0)
    }
    paint()
    if (!playing) return
    steer(1)
    wait(false)
    jump.current = false
    const dt = 1 / 120
    let frame = 0,
      before = performance.now(),
      accumulator = 0
    function advance(now: number) {
      accumulator += Math.max(0, Math.min(0.08, (now - before) / 1000))
      before = now
      const old = game.count,
        star = game.secret,
        halted = game.waiting
      while (accumulator >= dt) {
        step(game, direction.current, jump.current, dt)
        jump.current = false
        accumulator -= dt
      }
      paint()
      if (halted !== game.waiting) wait(game.waiting)
      if (old !== game.count || star !== game.secret) {
        count({ ...game })
        save(
          key,
          game.count === last ? { count: 0, secret: false } : { count: game.count, secret: game.secret },
        )
        if (game.secret !== star) {
          sound.note(84, 25, 0.4)
          done.current('trail', 'star', 1)
        }
        if (game.count > old) {
          const { pitch, beats } = course[old]
          sound.note(pitch, 25, beats * 0.45)
          mark(old)
        }
        if (game.count === last) {
          done.current('trail', 'meadow', 3)
          set('won')
          timers.current.push(window.setTimeout(perform, 900))
          return
        }
      }
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [playing, sound, key])
  const label = won
    ? t('Melodija tavo namuose!', 'Your tune is at home!')
    : status === 'paused'
      ? t('Pailsėkime', 'Taking a break')
      : status === 'opening'
        ? t('Ruošiame garsą…', 'Getting audio ready…')
        : status === 'error'
          ? t('Patikrink ryšį ir bandyk dar kartą.', 'Check your connection and try again.')
          : scene
  return (
    <main
      className="garden-run"
      style={{ '--spring': 'url(' + asset('/worlds/spring.webp') + ')' } as CSSProperties}
    >
      <header>
        <div className="trail-tally">
          <Music fill="currentColor" />
          {found.count}/{last}
          <Star fill={found.secret ? 'currentColor' : 'none'} />
        </div>
        <div className="trail-score" aria-label={scene}>
          {course.map(({ pitch }, i) => (
            <span
              key={i}
              style={{ '--paint': noteColor(pitch) } as CSSProperties}
              className={found.count > i ? 'gathered' : ''}
              data-glow={active === i}
            >
              {found.count > i ? noteName(pitch, false, s.lang) : '♪'}
            </span>
          ))}
        </div>
        {playing && (
          <IconButton
            title={t('Pristabdyti', 'Pause')}
            onClick={() => {
              stop()
              set('paused')
            }}
          >
            <Pause />
          </IconButton>
        )}
        <SoundButton />
      </header>
      <div ref={stage} className="trail-stage">
        <div className="trail-field" aria-hidden onPointerDown={leap}>
          <div className="trail-ground" />
          <div className="trail-world">
            {Array.from({ length: 34 }, (_, i) => (
              <i
                key={i}
                className="sprout"
                style={{ left: i * 64 + 'px', scale: 0.55 + ((i * 17) % 11) * 0.057 }}
              />
            ))}
            {!found.secret && (
              <i className="star-seed" style={{ left: secretX }}>
                <Star fill="#ffe185" />
              </i>
            )}
            {course.map(({ pitch, x, high }, i) => (
              <div key={i} style={{ left: x }} className={'seed' + (high ? ' high' : '')}>
                {high && <i className="stone" />}
                {i >= found.count && (
                  <b style={{ '--paint': noteColor(pitch) } as CSSProperties}>
                    <Music fill="currentColor" />
                    {noteName(pitch, false, s.lang)}
                  </b>
                )}
              </div>
            ))}
          </div>
          <div className={'little-mouse' + (playing && !waiting ? ' run' : '')} ref={mouse}>
            <Mouse />
          </div>
        </div>
        {playing ? (
          <p role="status" className={'jump-hint' + (waiting ? ' attention' : '')}>
            {waiting
              ? message
              : moving < 0
                ? t('Eik į dešinę →', 'Go right →')
                : t('Surink natas. Peršok akmenis!', 'Catch notes. Jump over stones!')}
          </p>
        ) : (
          <section className="trail-sign">
            <h1>{label}</h1>
            {status === 'ready' && (
              <p>
                {t('Pelytė bėgs pati. Pamatęs akmenį, šok!', 'Mouse runs on her own. Jump at the stones!')}
              </p>
            )}
            {won && (
              <p>{t('Melodija kilo aukštyn ir grįžo į DO.', 'The tune went up and came back to DO.')}</p>
            )}
            <div className="row-center">
              {won && (
                <button className="btn" onClick={perform}>
                  <Volume2 />
                  {t('Klausyti', 'Listen')}
                </button>
              )}
              <button
                autoFocus
                disabled={status === 'opening'}
                className="btn primary"
                onClick={(e) => {
                  e.currentTarget.blur()
                  begin()
                }}
              >
                {won ? <RotateCcw /> : <Play />}
                {won
                  ? t('Dar kartą', 'Again')
                  : found.count || status === 'paused'
                    ? t('Tęsti', 'Continue')
                    : t('Bėgam!', 'Let’s go!')}
              </button>
            </div>
          </section>
        )}
      </div>
      <section className="trail-actions">
        {won ? (
          <button className="btn primary" onClick={room}>
            <House />
            {t('Mano muzika', 'My music')}
          </button>
        ) : (
          <>
            <IconButton
              title={t('Į kairę', 'Go left')}
              disabled={!playing}
              aria-pressed={moving === -1}
              onClick={() => steer(-1)}
            >
              <ChevronLeft />
            </IconButton>
            <button
              className="btn primary"
              disabled={!playing}
              onPointerDown={leap}
              onClick={(e) => {
                if (e.detail === 0) leap()
              }}
            >
              <ArrowUp />
              {t('Šok!', 'Jump!')}
            </button>
            <IconButton
              title={t('Į dešinę', 'Go right')}
              disabled={!playing}
              aria-pressed={moving === 1}
              onClick={() => steer(1)}
            >
              <ChevronRight />
            </IconButton>
          </>
        )}
      </section>
    </main>
  )
}
