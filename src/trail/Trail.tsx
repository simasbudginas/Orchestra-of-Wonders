import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowUp,
  Bell,
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  House,
  Music,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { SoundButton } from '../Menu'
import { read, save } from '../save'
import { asset } from '../assets'
import { noteName, noteColor } from '../academy/notes'
import { instruments } from '../instruments'
import { AcademySound } from '../academy/sound'
import { preloadArt } from '../village/readiness'
import { readBest, recordBest, formatDate } from '../village/records'
import {
  caughtAt,
  checkpoint,
  collected,
  makeCourse,
  multiplier,
  raised,
  nextLevel,
  resumeRun,
  speedAt,
  step,
} from './course'
import { instrumentAt, trailWorlds, worldAt } from './melody'
import { Mouse } from './Mouse'
import './trail.css'

type Status = 'ready' | 'opening' | 'go' | 'paused' | 'error' | 'won' | 'over'
const held = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyW'])
const randomSeed = () => Math.floor(Math.random() * 0x100000000)
const newRun = (level = 1) => checkpoint(0, false, level, randomSeed())

export default function Trail({ room }: { room: (discovery: string) => void }) {
  const { s, t, reward, musician, player } = useGame()
  const key = 'trail.' + musician
  const [sound] = useState(() => new AcademySound())
  const [found, count] = useState(() => resumeRun(read(key, { seed: randomSeed() })))
  const [status, set] = useState<Status>(found.lives ? 'ready' : 'over')
  const [best, remember] = useState(() => readBest(musician, 'trail'))
  const [improved, celebrate] = useState(false)
  const run = useRef({ ...found })
  const { level, seed, lives, score, combo } = found
  const world = worldAt(level)
  const instrument = instrumentAt(level)
  const tiles = useMemo(() => makeCourse(level, seed), [level, seed])
  const last = tiles.length
  const [cue, prompt] = useState(false)
  const [waiting, wait] = useState(false)
  const [active, mark] = useState(-1)
  const [moving, move] = useState(1)
  const [delta, points] = useState(0)
  const direction = useRef(1)
  const jump = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const mouse = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const ticket = useRef(0)
  const playing = status === 'go'
  const won = status === 'won'
  const over = status === 'over'
  const done = useRef(reward)
  done.current = reward
  const scene = world.name[s.lang]
  const current = tiles[found.count]
  const phrase = won ? 0 : Math.floor(Math.min(found.count, last - 1) / 8) * 8

  useEffect(() => sound.options(s), [s, sound])
  function stop() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    sound.stop()
    mark(-1)
  }
  function perform() {
    stop()
    for (const [i, { at, pitch, beats }] of world.notes.entries()) {
      sound.note(pitch, instrument, (beats * 54) / world.bpm, (at * 60) / world.bpm)
      timers.current.push(window.setTimeout(() => mark(i), (at * 60000) / world.bpm))
    }
    timers.current.push(window.setTimeout(() => mark(-1), (10000 * 60) / world.bpm))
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
  function begin(game = run.current) {
    if (game !== run.current) {
      run.current = game
      count({ ...game })
      save(key, game)
      celebrate(false)
    }
    const turn = ++ticket.current
    stop()
    points(0)
    set('opening')
    const timbre = instrumentAt(game.level)
    Promise.all([
      sound.unlock(),
      preloadArt(worldAt(game.level).art),
      timbre !== 25 && sound.prepare([timbre]),
    ]).then(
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
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement && !e.target.closest('.trail-actions'))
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
    let cueing = false
    function paint() {
      field.style.setProperty('--shift', -game.x + 'px')
      field.style.setProperty('--scenery', Math.min(100, (100 * game.x) / tiles[last - 1].x) + '%')
      actor.style.transform = 'translateY(' + -game.y + 'px) scaleX(' + direction.current + ')'
      actor.classList.toggle('aloft', game.y > 0)
      actor.classList.toggle('stunned', game.stun > 0)
      const next = tiles[game.count]
      const ready = !!next && raised(next.kind) && game.y === 0 && game.x >= next.x - speedAt(level) * 0.78
      if (ready !== cueing) {
        cueing = ready
        prompt(ready)
      }
    }
    prompt(false)
    paint()
    if (!playing) return
    steer(1)
    wait(game.waiting)
    jump.current = false
    const dt = 1 / 120
    let frame = 0,
      before = performance.now(),
      accumulator = 0
    function advance(now: number) {
      accumulator += Math.max(0, Math.min(0.08, (now - before) / 1000))
      before = now
      const old = game.count,
        prior = game.score,
        hearts = game.lives,
        halted = game.waiting
      while (accumulator >= dt) {
        step(game, direction.current, jump.current, dt, tiles)
        jump.current = false
        accumulator -= dt
      }
      paint()
      if (halted !== game.waiting) wait(game.waiting)
      if (old !== game.count) {
        count({ ...game })
        const finished = game.count === last && game.lives > 0
        // Save the next scene immediately. Returning from My Music or a reload
        // can never award the last pickup a second time.
        save(key, finished ? nextLevel(game) : game)
        if (game.score > prior && recordBest(musician, 'trail', game.score, game.level)) {
          remember(readBest(musician, 'trail'))
          celebrate(true)
        }
        const { pitch, beats, kind } = tiles[old]
        if (caughtAt(game, old)) {
          sound.note(pitch, instrument, beats * 0.43)
          if (kind === 'star') {
            sound.note(pitch + 12, 25, 0.4, 0.15)
            done.current('trail', 'star', 1)
          }
          if (kind === 'heart') sound.note(pitch + 7, 25, 0.35, 0.12)
          mark(old)
        } else {
          mark(-1)
          if (hearts > game.lives) sound.note(45, 25, 0.3, 0, 0.6)
        }
        points(hearts > game.lives ? -1 : game.score - prior)
        if (finished) {
          done.current('trail', world.id, 3)
          set('won')
          timers.current.push(window.setTimeout(perform, 900))
          return
        }
        if (!game.lives) {
          set('over')
          return
        }
      }
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [playing, sound, key, tiles, musician, instrument])

  const label = won
    ? collected(found) === last
      ? t('Visos natos!', 'Every note!')
      : t('Lygis įveiktas!', 'Level complete!')
    : over
      ? t('Pailsėkime!', 'Time for a rest!')
      : status === 'paused'
        ? t('Pauzė', 'Paused')
        : status === 'opening'
          ? t('Ruošiame taką…', 'Getting the trail ready…')
          : status === 'error'
            ? t('Patikrink ryšį', 'Check your connection')
            : scene
  const hint =
    moving < 0
      ? t('Eik į dešinę →', 'Go right →')
      : cue
        ? current?.kind === 'heart'
          ? t('Šok prie širdelės!', 'Jump for the heart!')
          : current?.kind === 'star'
            ? t('Pagauk žvaigždę!', 'Catch the star!')
            : t('Paliesk, kad šoktum!', 'Tap to jump!')
        : current?.kind === 'heart'
          ? t('Širdelė grąžina gyvybę', 'A heart restores a life')
          : current?.kind === 'star'
            ? t('Žvaigždė · +40', 'Star · +40')
            : current?.kind === 'stone'
              ? t('Artėja akmuo…', 'Stone ahead…')
              : current?.kind === 'bell'
                ? t('Prabėk po varpeliu!', 'Run under the bell!')
                : t('Nata ant tako – bėk!', 'Note on the path – run!')
  const discovery = 'trail:' + world.id
  return (
    <main
      className="garden-run"
      data-level={level}
      style={{ '--spring': 'url(' + asset(world.art) + ')', '--tint': world.color } as CSSProperties}
    >
      <header>
        <div className="trail-tally">
          <span title={scene}>
            <Flag fill="currentColor" />
            {level}
          </span>
          <div className="trail-hearts" role="img" aria-label={t('Gyvybės', 'Lives') + ' ' + lives}>
            {[1, 2, 3].map((n) => (
              <Heart key={n} className={n <= lives ? 'full' : ''} fill="currentColor" />
            ))}
          </div>
          <span aria-label={t('Taškai', 'Points') + ' ' + score}>
            <Star fill="currentColor" />
            {score}
          </span>
        </div>
        <div className="trail-score" aria-label={scene}>
          <b>
            {collected(found)}/{last}
          </b>
          {tiles.slice(phrase, phrase + 8).map(({ pitch }, i) => {
            const got = caughtAt(found, phrase + i)
            return (
              <span
                key={i}
                style={{ '--paint': noteColor(pitch) } as CSSProperties}
                className={got || won ? 'gathered' : ''}
                data-glow={active === i + phrase}
              >
                {got || won ? noteName(pitch, false, s.lang) : found.count > phrase + i ? '·' : '♪'}
              </span>
            )
          })}
          <b className={combo >= 3 ? 'bonus' : ''}>×{multiplier(combo)}</b>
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
            {Array.from({ length: Math.ceil(tiles[last - 1].x / 74) + 10 }, (_, i) => (
              <i
                key={i}
                className="sprout"
                style={{ left: i * 74 + 'px', scale: 0.5 + ((i * 17) % 11) * 0.055 }}
              />
            ))}
            {tiles.map(({ pitch, x, kind }, i) => (
              <div
                key={i}
                style={{ left: x }}
                data-tile={kind}
                className={'seed' + (raised(kind) ? ' high' : '') + (found.count === i && cue ? ' now' : '')}
              >
                {kind === 'bell' && i >= found.count && (
                  <i className="trail-bell">
                    <Bell fill="#f3a528" />
                    <ArrowDown />
                  </i>
                )}
                {kind === 'stone' && i >= found.count && (
                  <i className="stone">
                    <ArrowUp />
                  </i>
                )}
                {i >= found.count && (
                  <b style={{ '--paint': noteColor(pitch) } as CSSProperties}>
                    {kind === 'heart' ? (
                      <Heart fill="#f34162" />
                    ) : kind === 'star' ? (
                      <Star fill="#ffe185" />
                    ) : (
                      <Music fill="currentColor" />
                    )}
                    {noteName(pitch, false, s.lang)}
                  </b>
                )}
              </div>
            ))}
          </div>
          <div className={'little-mouse' + (playing && !waiting ? ' run' : '')} ref={mouse}>
            <Mouse />
            {playing && delta !== 0 && (
              <span key={found.count} className={'trail-pop' + (delta < 0 ? ' hurt' : '')}>
                {delta < 0 ? '−1 ♥' : '+' + delta}
                {delta > 0 && tiles[found.count - 1]?.kind === 'heart' && ' ♥'}
              </span>
            )}
          </div>
        </div>
        {playing ? (
          <p role="status" className={'jump-hint' + (cue ? ' attention' : '')}>
            {hint}
          </p>
        ) : (
          <section className="trail-sign" data-state={status}>
            <small>
              {t('Lygis', 'Level')} {level}
              {(over || status === 'paused') && ' · ' + scene}
              {(won || status === 'ready') && ' · ' + instruments[instrument].name[s.lang]}
            </small>
            <h1>{label}</h1>
            {status === 'ready' && (
              <p>
                {level >= 5
                  ? t(
                      'Peršok akmenis ir prabėk po varpeliais. Širdelė grąžina gyvybę!',
                      'Jump over stones and run under bells. A heart gives back a life!',
                    )
                  : t(
                      'Pelytė bėga pati. Paliesk ekraną ir peršok akmenis. Pagauk širdelę!',
                      'Mouse runs on her own. Tap to jump over stones. Catch a heart!',
                    )}
              </p>
            )}
            {status === 'paused' && (
              <p>
                {phrase === 16
                  ? t('Girdi tas pačias natas oktava aukščiau!', 'The tune is now an octave higher!')
                  : phrase === 8
                    ? t('Dabar melodija skamba nuo galo!', 'The tune is now playing backwards!')
                    : t(
                        'Rink natas iš eilės ir gauk iki trijų kartų daugiau taškų.',
                        'Catch notes in a row to earn up to triple points.',
                      )}
              </p>
            )}
            {won && (
              <p>
                {t('Toliau', 'Next')} · {worldAt(level + 1).name[s.lang]} →
              </p>
            )}
            {over && (
              <p>
                {t(
                  'Gauk tris gyvybes ir bandyk šį lygį iš naujo. Taškai prasidės nuo nulio.',
                  'Try this level again with three lives. Your score starts at zero.',
                )}
              </p>
            )}
            {best && status !== 'opening' && (
              <div className="trail-best">
                <Trophy size={17} />
                {improved ? t('Naujas rekordas', 'New best') : t('Rekordas', 'Best')} {best.score}
                <time dateTime={best.at}>{formatDate(best.at, s.lang)}</time>
              </div>
            )}
            <div className="row-center">
              <button
                autoFocus
                disabled={status === 'opening'}
                className="btn primary"
                onClick={(e) => {
                  e.currentTarget.blur()
                  begin(won ? nextLevel(run.current) : over ? newRun(level) : run.current)
                }}
              >
                {won ? <ArrowRight /> : over ? <RotateCcw /> : <Play />}
                {won
                  ? t('Kitas lygis', 'Next level')
                  : over || status === 'error'
                    ? t('Bandyk dar kartą', 'Try again')
                    : found.count || level > 1 || status === 'paused'
                      ? t('Tęsti', 'Continue')
                      : t('Bėgam!', 'Let’s go!')}
              </button>
            </div>
          </section>
        )}
      </div>
      <section className="trail-actions">
        {won ? (
          <>
            <button className="btn" onClick={perform}>
              <Volume2 />
              {t('Klausyti', 'Listen')}
            </button>
            <button className="btn" onClick={() => room(discovery)}>
              <House />
              {t('Mano muzika', 'My music')}
            </button>
          </>
        ) : playing ? (
          <>
            <IconButton
              title={t('Į kairę', 'Go left')}
              aria-pressed={moving === -1}
              onClick={() => steer(-1)}
            >
              <ChevronLeft />
            </IconButton>
            <button
              className={'btn primary' + (cue ? ' prompt' : '')}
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
              aria-pressed={moving === 1}
              onClick={() => steer(1)}
            >
              <ChevronRight />
            </IconButton>
          </>
        ) : over && level > 1 ? (
          <button className="btn" onClick={() => begin(newRun())}>
            <RotateCcw />
            {t('Nuo pirmo lygio', 'From level one')}
          </button>
        ) : (
          <div className="trail-map" aria-label={t('Tako melodijos', 'Trail tunes')}>
            {trailWorlds.map((w, i) => (
              <span
                key={w.id}
                title={w.name[s.lang]}
                aria-current={w === world ? 'step' : undefined}
                style={{ '--paint': w.color } as CSSProperties}
              >
                {player.earned['trail:' + w.id] ? <Check /> : i + 1}
              </span>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
