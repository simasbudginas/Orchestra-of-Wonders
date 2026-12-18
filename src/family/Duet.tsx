import { useEffect, useRef, useState } from 'react'
import { Check, Ear, HeartHandshake, Pause, Play, RotateCcw, Square, Timer, Trophy } from 'lucide-react'
import { useGame } from '../ui'
import { noteName, noteColor, letter } from '../academy/notes'
import { beats, chordAt, parts, padKeys, ensembleScore, type RoundProps } from './games'
import useSequence from './useSequence'

type State = 'start' | 'loading' | 'playing' | 'pause' | 'finished'
type Attempt = 'miss' | 'correct' | 'retry' | undefined
export default function Duet({ players, sound, blocked, onScores, onFinish }: RoundProps) {
  const { s, t } = useGame()
  const [timed, setTimed] = useState(false)
  const [phase, setPhase] = useState<State>('start')
  const [beat, advance] = useState(0)
  const [attempts, set] = useState<Attempt[]>([])
  const [error, setError] = useState(false)
  const hits = useRef(players.map(() => 0))
  const result = () => hits.current.map((h, i) => ensembleScore(i, h))
  const ticket = useRef(0)
  const { playing: demo, play, step, error: demoError, stop } = useSequence(sound, blocked)
  const cursor = demo && step >= 0 ? step : beat
  const active = phase === 'playing' && !blocked && beat >= 0
  const ensemble = parts.slice(0, players.length)
  const ids = ensemble.map((p) => p.instrument)
  const ready =
    active &&
    players.every(
      (_, i) => chordAt(i, beat).pitch === null || attempts[i] === 'correct' || attempts[i] === 'retry',
    )
  const progress = (!demo && phase === 'start') || phase === 'loading' ? 0 : Math.max(0, cursor + 1)
  const duration = 0.88
  function pause() {
    ticket.current++
    stop()
    setPhase('pause')
  }
  useEffect(() => {
    if (blocked && (phase === 'playing' || phase === 'loading')) pause()
  }, [blocked, phase])
  useEffect(
    () => () => {
      ticket.current++
    },
    [],
  )
  useEffect(() => {
    if (phase !== 'playing' || blocked) return
    if (beat < 0) sound.note(42, 24, 0.25, 0, 0.8)
    else if (!timed && !ready) return
    const timer = window.setTimeout(
      () => {
        if (beat === beats - 1) {
          setPhase('finished')
        } else {
          set([])
          advance(beat + 1)
        }
      },
      timed ? duration * 1000 : 350,
    )
    return () => window.clearTimeout(timer)
  }, [phase, blocked, beat, timed, timed ? false : ready, sound])

  async function start() {
    if (blocked) return
    stop()
    const id = ++ticket.current
    const resume = phase === 'pause'
    setError(false)
    setPhase('loading')
    try {
      await Promise.all([sound.unlock(), sound.prepare(timed ? [...ids, 24] : ids)])
      if (id !== ticket.current) return
      if (!resume) {
        hits.current = players.map(() => 0)
        set([])
        advance(timed ? -3 : 0)
        onScores(result(), -1)
      }
      setPhase('playing')
    } catch {
      if (id !== ticket.current) return
      setError(true)
      setPhase(resume ? 'pause' : 'start')
    }
  }
  function hit(i: number, j: number) {
    const { pitch, pads } = chordAt(i, beat)
    if (
      !active ||
      pitch === null ||
      pads[j] === undefined ||
      attempts[i] === 'correct' ||
      attempts[i] === 'retry'
    )
      return
    const correct = pads[j] === pitch
    sound.note(pads[j], parts[i].instrument, 0.65)
    if (correct && !attempts[i]) {
      hits.current[i]++
      onScores(result(), -1)
    }
    set((old) => {
      const copy = old.slice()
      copy[i] = !correct ? 'miss' : old[i] ? 'retry' : 'correct'
      return copy
    })
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!active || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
      const code = e.key.toUpperCase()
      const i = padKeys.findIndex((keys) => keys.includes(code))
      if (i < 0 || i >= players.length) return
      e.preventDefault()
      hit(i, padKeys[i].indexOf(code))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function listen() {
    if (demo) return stop()
    void play(
      beats,
      0.65,
      (i, delay) => {
        ensemble.forEach((role, j) => {
          const { pitch } = chordAt(j, i)
          if (pitch !== null) sound.note(pitch, role.instrument, 0.57, delay, 0.8)
        })
      },
      undefined,
      ids,
    )
  }
  const prompt =
    error || demoError
      ? t('Nepavyko paleisti garso. Bandyk vėl.', 'Audio could not start. Try again.')
      : demo
        ? t('Klausykitės savo partijų.', 'Listen to your parts.')
        : phase === 'finished'
          ? t('Plojimai visam ansambliui!', 'A round of applause!')
          : phase === 'pause'
            ? t('Pauzė', 'Paused')
            : phase === 'loading'
              ? t('Ruošiami instrumentai…', 'Preparing instruments…')
              : phase === 'start'
                ? t('Žiba žiba žvaigždelė', 'Twinkle, Twinkle, Little Star')
                : beat < 0
                  ? t('Pasiruoškite… ', 'Get ready… ') + -beat
                  : t('Grokite kartu!', 'Play together!')
  return (
    <div className="fm-panel fm-board fm-duet">
      <div className="fm-turn">
        <h2 className="fm-title" role="status">
          {prompt}
        </h2>
        <strong>
          {progress} / {beats}
        </strong>
      </div>
      <progress max={beats} value={progress} aria-label={t('Kūrinys', 'Piece')} />
      <p>
        {t(
          'Grokite nurodytas natas ekrane arba klaviatūra. Brūkšnys reiškia pauzę.',
          'Play the requested notes by touch or keyboard. Rest on a dash.',
        )}{' '}
        {timed
          ? t('Sekite tempą!', 'Keep up with the tempo!')
          : t('Lauksime visų.', 'We’ll wait for everyone.')}
      </p>
      <div className="fm-instruments">
        {players.map((player, i) => {
          const { pitch, pads } = chordAt(i, Math.max(0, cursor))
          const role = parts[i]
          const finished = attempts[i] === 'correct' || attempts[i] === 'retry'
          const target = pitch === null ? '—' : noteName(pitch, false, s.lang)
          const miss = attempts[i] === 'miss'
          return (
            <div key={i} className={'fm-part seat-' + i + (finished ? ' done' : miss ? ' retry' : '')}>
              <div>
                <strong>{player.name}</strong>
                <small>{role.title[s.lang]}</small>
              </div>
              <div
                className="fm-pads"
                role="group"
                aria-label={
                  player.name +
                  ' · ' +
                  role.title[s.lang] +
                  ' · ' +
                  (pitch === null ? t('Pauzė', 'Rest') : target)
                }
              >
                {pads.map((n, j) => (
                  <button
                    key={j}
                    className={(demo || player.level === 0 || miss) && n === pitch ? 'cue' : ''}
                    aria-label={player.name + ' · ' + padKeys[i][j] + ' · ' + noteName(n, false, s.lang)}
                    aria-keyshortcuts={padKeys[i][j]}
                    disabled={!active || pitch === null || finished}
                    onPointerDown={(e) => {
                      if (!e.button) hit(i, j)
                    }}
                    onClick={(e) => {
                      if (!e.detail) hit(i, j)
                    }}
                  >
                    <b>{padKeys[i][j]}</b>
                    <span>
                      {player.level === 2 && !miss && !demo
                        ? letter(n).slice(0, -1)
                        : noteName(n, false, s.lang)}
                    </span>
                  </button>
                ))}
              </div>
              <strong className="fm-call" style={{ color: pitch === null ? '#c3bdd5' : noteColor(pitch) }}>
                {finished ? <Check /> : target}
              </strong>
            </div>
          )
        })}
      </div>
      <div className="fm-flow">
        {phase === 'start' && (
          <>
            <button className="btn" onClick={listen} disabled={blocked}>
              {demo ? (
                <>
                  <Square />
                  {t('Stabdyti', 'Stop')}
                </>
              ) : (
                <>
                  <Ear />
                  {t('Klausytis', 'Listen')}
                </>
              )}
            </button>
            <button
              className="btn"
              aria-pressed={timed}
              disabled={blocked || demo}
              onClick={() => setTimed(!timed)}
            >
              {timed ? (
                <>
                  <Timer />
                  {t('Pagal tempą', 'In tempo')}
                </>
              ) : (
                <>
                  <HeartHandshake />
                  {t('Neskubant', 'Wait for all')}
                </>
              )}
            </button>
          </>
        )}
        {phase === 'finished' ? (
          <>
            <button className="btn" onClick={start} disabled={blocked}>
              <RotateCcw />
              {t('Kartoti', 'Play again')}
            </button>
            <button className="btn primary" onClick={() => onFinish(result())} disabled={blocked}>
              <Trophy />
              {t('Rezultatai', 'Results')}
            </button>
          </>
        ) : phase === 'playing' ? (
          <button className="btn" onClick={pause}>
            <Pause />
            {t('Pauzė', 'Pause')}
          </button>
        ) : (
          <button className="btn primary" onClick={start} disabled={blocked || demo || phase === 'loading'}>
            <Play />
            {phase === 'pause' ? t('Tęsti', 'Resume') : t('Pradėti', 'Start')}
          </button>
        )}
      </div>
    </div>
  )
}
