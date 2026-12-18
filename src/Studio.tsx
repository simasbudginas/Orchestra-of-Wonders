import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Drama,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Rotate3D,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useTrack } from './useTrack'
import { asset } from './assets.ts'
import { steps, type Step } from './ballet/motion'
import { cue, fairy, moves, phraseDuration, routine } from './ballet/score'
import { theatre, type Frame } from './ballet/render'
import { Fullscreen, SoundButton } from './Menu'
import { IconButton, modes, Slider, time, useGame } from './ui'
import './ballet/studio.css'

type Mode = 'show' | 'lesson' | 'quiz'
type Transport = Frame & { playing: boolean; slow: boolean }
function shuffled<T>(values: readonly T[]) {
  const a = values.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function questions() {
  return shuffled(steps).map((answer) => ({
    answer,
    options: shuffled([answer, ...shuffled(steps.filter((s) => s !== answer)).slice(0, 2)]),
  }))
}

export default function Studio({ home }: { home: () => void }) {
  const { s, t, reward } = useGame()
  const canvas = useRef<HTMLCanvasElement>(null)
  const source = useTrack('/fairy.mp3')
  const [music] = useState(() => new Audio())
  useEffect(() => {
    if (source) music.src = source
  }, [source, music])
  const [mode, change] = useState<Mode>('show')
  const [step, choose] = useState<Step>('plie')
  const [slow, slowDown] = useState(false)
  const [side, turn] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [now, setNow] = useState(0)
  const [phase, setPhase] = useState(0)
  const [started, setStarted] = useState(false)
  const [finished, finish] = useState(false)
  const [error, setError] = useState(false)
  const [round, newRound] = useState(questions)
  const [index, question] = useState(0)
  const [wrong, mark] = useState<Step[]>([])
  const [solved, solve] = useState(false)
  const [points, score] = useState(0)
  const [complete, done] = useState(false)
  const { answer, options } = round[index]
  const show = mode === 'show',
    lesson = mode === 'lesson'
  const move = cue(now)
  const title = moves[step]
  const [duration, setDuration] = useState(fairy.duration)
  const scene = useRef<Transport>({ time: 0, phase: 0, ready: true, playing: false, slow: false, angle: 0 })
  const requestId = useRef(0)
  const pausedOnExit = useRef(false)
  const changePlay = (value: boolean) => {
    scene.current.playing = value
    setPlaying(value)
  }
  useEffect(() => {
    music.volume = s.volume
    music.muted = s.mute || s.volume === 0
  }, [music, s.mute, s.volume])
  useEffect(() => {
    const onEnd = () => {
      changePlay(false)
      finish(true)
      reward('studio', 'dance')
      setNow(music.duration)
    }
    function hide() {
      if (document.hidden && scene.current.playing) {
        music.pause()
        changePlay(false)
      }
    }
    const durationChanged = () => {
      if (Number.isFinite(music.duration)) setDuration(music.duration)
    }
    durationChanged()
    music.addEventListener('durationchange', durationChanged)
    music.addEventListener('ended', onEnd)
    document.addEventListener('visibilitychange', hide)
    return () => {
      requestId.current++
      music.pause()
      music.removeEventListener('ended', onEnd)
      music.removeEventListener('durationchange', durationChanged)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [music])

  useEffect(() => {
    const el = canvas.current!
    let dirty = true
    const stage = theatre(el, s.quality, () => {
      dirty = true
    })
    let id = 0,
      previous = performance.now(),
      readout = 0
    const resize = new ResizeObserver(() => {
      dirty = true
    })
    resize.observe(el)
    let old = ''
    function tick(stamp: number) {
      id = requestAnimationFrame(tick)
      const frame = scene.current
      const dt = Math.max(0, stamp - previous)
      if (dt < (s.quality === 0 ? 32 : 15) && !dirty) return
      previous = stamp
      if (frame.lesson) {
        if (frame.playing)
          frame.phase = (frame.phase + (dt / (phraseDuration * 1000)) * (frame.slow ? 0.5 : 1)) % 1
      } else frame.time = music.currentTime
      if (stamp - readout >= 65) {
        if (frame.lesson) setPhase(frame.phase)
        else setNow(frame.time)
        readout = stamp
      }
      const signature = [frame.time, frame.lesson, frame.phase, frame.angle, frame.ready].join('|')
      if (signature !== old || dirty) {
        stage.draw(frame)
        old = signature
        dirty = false
      }
    }
    id = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(id)
      resize.disconnect()
      stage.dispose()
    }
  }, [music, s.quality])

  function begin() {
    if (!source) return
    const id = ++requestId.current
    if (music.ended || finished) music.currentTime = 0
    if (error) music.load()
    finish(false)
    setError(false)
    changePlay(true)
    const timer = window.setTimeout(() => {
      if (requestId.current !== id) return
      requestId.current++
      music.pause()
      changePlay(false)
      setError(true)
    }, 12000)
    void music
      .play()
      .then(() => {
        if (id !== requestId.current) return
        setStarted(true)
        scene.current.ready = false
      })
      .catch(() => {
        if (id !== requestId.current) return
        changePlay(false)
        setError(true)
      })
      .finally(() => window.clearTimeout(timer))
  }
  function toggle() {
    if (!show) {
      changePlay(!playing)
      return
    }
    if (!playing) {
      begin()
      return
    }
    requestId.current++
    music.pause()
    changePlay(false)
  }
  function seek(value: number) {
    if (show) {
      music.currentTime = value
      setNow(value)
      scene.current.ready = false
      setStarted(true)
      finish(value >= duration)
    } else {
      scene.current.phase = value
      setPhase(value)
    }
  }
  function demonstrate(name: Step, quiz = false) {
    if (show) pausedOnExit.current = playing
    requestId.current++
    music.pause()
    setError(false)
    change(quiz ? 'quiz' : 'lesson')
    choose(name)
    turn(false)
    scene.current.lesson = name
    scene.current.angle = 0
    scene.current.phase = 0
    setPhase(0)
    changePlay(true)
  }
  function openShow() {
    if (show) return
    delete scene.current.lesson
    scene.current.angle = 0
    change('show')
    changePlay(false)
    if (pausedOnExit.current) begin()
  }
  function skip(by: number) {
    // Seek a few milliseconds past the boundary so the media clock can round down safely.
    if (show) seek(0.085 + Math.max(0, Math.min(routine.length - 1, move.index + by)) * phraseDuration)
    else if (lesson) demonstrate(steps[(steps.indexOf(step) + by + steps.length) % steps.length])
  }
  function quiz() {
    const batch = questions()
    question(0)
    newRound(batch)
    score(0)
    solve(false)
    mark([])
    done(false)
    demonstrate(batch[0].answer, true)
  }
  function guess(option: Step) {
    if (answer === option) {
      if (!wrong.length) score(points + 1)
      solve(true)
    } else mark([...wrong, option])
  }
  function advance() {
    if (index === round.length - 1) {
      done(true)
      reward('studio', 'quiz')
      changePlay(false)
      return
    }
    solve(false)
    mark([])
    question(index + 1)
    demonstrate(round[index + 1].answer, true)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.target instanceof HTMLInputElement) return
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        toggle()
      }
      if (e.key === 'ArrowRight') skip(1)
      if (e.key === 'ArrowLeft') skip(-1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const toggleLabel = playing
    ? t('Pristabdyti', 'Pause')
    : finished && show
      ? t('Dar kartą', 'Replay')
      : show && !started
        ? t('Pradėti baletą', 'Start ballet')
        : t('Tęsti', 'Resume')
  const toggleIcon = playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />
  return (
    <main className={'studio ' + (show ? 'ballet-show' : 'ballet-class')}>
      <div className="backcloth" style={{ backgroundImage: 'url(' + asset('/theatre.webp') + ')' }} />
      <canvas
        className="dance-stage"
        ref={canvas}
        aria-label={
          show
            ? t('Trys pelytės balerinos ir orkestras', 'Three ballet mice and an orchestra')
            : lesson
              ? title[0]
              : t('Atspėk judesį', 'Guess the move')
        }
      />
      <header>
        <div className="row">
          <IconButton title={t('Grįžti į meniu', 'Back to menu')} onClick={home}>
            <ArrowLeft />
          </IconButton>
          <h1>{modes[3][s.lang]}</h1>
        </div>
        <nav className="tabs" aria-label={t('Šokių studijos režimas', 'Dance Studio mode')}>
          <button aria-pressed={show} onClick={openShow}>
            <Drama />
            {t('Spektaklis', 'Performance')}
          </button>
          <button aria-pressed={lesson} onClick={() => demonstrate(show && started ? move.step : step)}>
            <BookOpen />
            {t('Judesiai', 'Moves')}
          </button>
          <button aria-pressed={mode === 'quiz'} onClick={quiz}>
            <CircleHelp />
            {t('Spėlionė', 'Quiz')}
          </button>
        </nav>
        <div className="row">
          <SoundButton />
          <Fullscreen />
        </div>
      </header>
      {show ? (
        <>
          {finished && (
            <div className="ovation">
              <Sparkles />
              Bravo!
              <Sparkles />
            </div>
          )}
          {error && (
            <p role="alert" className="ovation">
              {t('Muzika nepasileido. Bandyk dar kartą.', 'Music could not start. Tap to retry.')}
            </p>
          )}
          <section className="ballet-dock">
            <div className="ballet-progress">
              <span>{time(now)}</span>
              <Slider
                label={t('Spektaklio eiga', 'Performance position')}
                max={duration}
                value={now}
                onChange={seek}
              />
              <span>{time(duration)}</span>
            </div>
            <div className="ballet-strip">
              <div className="piece">
                <Music2 />
                <span>
                  <b>{fairy.title[s.lang]}</b>
                  <small>{t('Piotras Čaikovskis', 'Pyotr Tchaikovsky')}</small>
                </span>
              </div>
              <div className="row">
                <IconButton
                  title={t('Ankstesnis judesys', 'Previous move')}
                  disabled={!move.index}
                  onClick={() => skip(-1)}
                >
                  <ChevronLeft />
                </IconButton>
                <button className="btn primary" onClick={toggle} disabled={!source}>
                  {toggleIcon}
                  {toggleLabel}
                </button>
                <IconButton
                  title={t('Kitas judesys', 'Next move')}
                  disabled={move.index === routine.length - 1}
                  onClick={() => skip(1)}
                >
                  <ChevronRight />
                </IconButton>
              </div>
              <button className="learn-move" onClick={() => demonstrate(started ? move.step : 'passe')}>
                <span>
                  <small>{t('Mokytis judesio', 'Learn this move')}</small>
                  <b lang="fr">{moves[started ? move.step : 'passe'][0]}</b>
                </span>
                <BookOpen />
              </button>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="dance-controls">
            <div className="row">
              <IconButton
                title={t('Kartoti nuo pradžios', 'Restart move')}
                onClick={() => {
                  seek(0)
                  changePlay(true)
                }}
              >
                <RotateCcw />
              </IconButton>
              <IconButton className="active" title={toggleLabel} onClick={toggle}>
                {toggleIcon}
              </IconButton>
              <button
                className={'btn' + (slow ? ' active' : '')}
                aria-pressed={slow}
                onClick={() => {
                  scene.current.slow = !slow
                  slowDown(!slow)
                }}
              >
                {t('Lėčiau', 'Slow')} ½×
              </button>
              <IconButton
                title={t('Vaizdas iš šono', 'Side view')}
                aria-pressed={side}
                className={side ? 'active' : ''}
                onClick={() => {
                  scene.current.angle = side ? 0 : Math.PI / 2
                  turn(!side)
                }}
              >
                <Rotate3D />
              </IconButton>
            </div>
            <Slider
              label={t('Judesio eiga', 'Move position')}
              step={0.001}
              value={phase}
              onChange={(v) => {
                changePlay(false)
                seek(v)
              }}
            />
          </section>
          <section className="dance-sheet sheet">
            {lesson ? (
              <>
                <div className="dance-heading">
                  <IconButton title={t('Ankstesnis judesys', 'Previous move')} onClick={() => skip(-1)}>
                    <ChevronLeft />
                  </IconButton>
                  <div aria-live="polite">
                    <h2 lang="fr">{title[0]}</h2>
                    <strong>{title[1 + s.lang]}</strong>
                  </div>
                  <IconButton title={t('Kitas judesys', 'Next move')} onClick={() => skip(1)}>
                    <ChevronRight />
                  </IconButton>
                </div>
                <p>{title[3 + s.lang]}</p>
                <div className="dance-grid">
                  {steps.map((key) => (
                    <button key={key} aria-pressed={key === step} onClick={() => demonstrate(key)}>
                      <img src={asset('/ballet/' + key + '.webp')} alt="" />
                      <span lang="fr">{moves[key][0]}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : complete ? (
              <div className="guess">
                <Trophy size={50} />
                <h2>{t('Puikus pasirodymas!', 'Lovely performance!')}</h2>
                <p>
                  {t('Iš pirmo karto atspėjai', 'Correct on the first try')}{' '}
                  <b>
                    {points} / {steps.length}
                  </b>
                </p>
                <button className="btn primary" onClick={quiz}>
                  {t('Dar kartą', 'Play again')}
                </button>
                <button className="btn" onClick={() => demonstrate(step)}>
                  {t('Kartoti judesius', 'Review moves')}
                </button>
              </div>
            ) : (
              <div className="guess">
                <strong>
                  {index + 1} / {steps.length}
                </strong>
                <h2>{t('Koks tai judesys?', 'Which move is this?')}</h2>
                {options.map((o) => (
                  <button
                    key={o}
                    lang="fr"
                    disabled={wrong.includes(o) || solved}
                    className={'btn' + (solved && o === answer ? ' active' : '')}
                    onClick={() => guess(o)}
                  >
                    {moves[o][0]}
                    {solved && o === answer && <Check />}
                  </button>
                ))}
                <p role="status">
                  {solved
                    ? t('Teisingai! ', 'Correct! ') + title[1 + s.lang]
                    : wrong.length
                      ? t('Pabandyk dar kartą!', 'Try again!')
                      : t('Stebėk pelytę ir pasirink pavadinimą.', 'Watch the mouse and pick a name.')}
                </p>
                {solved && (
                  <button className="btn primary" onClick={advance}>
                    {index === steps.length - 1
                      ? t('Rezultatas', 'Results')
                      : t('Kitas judesys', 'Next move')}
                    <ChevronRight />
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}
