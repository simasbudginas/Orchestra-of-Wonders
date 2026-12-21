import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  Headphones,
  Lightbulb,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Star,
} from 'lucide-react'
import { IconButton, Tabs, useGame } from '../ui'
import { noteName } from './notes'
import Piano from './Piano'
import Staff from './Staff'
import { noteAt } from './repertoire'
import { classroom, concertExcerpts, type ConcertPiece, type ConcertKey } from './excerpts'
import type { AcademySound } from './sound'
import './finale.css'

type Props = {
  continuePath?: () => void
  sound: AcademySound
  onComplete: (stars: number, song: ConcertKey) => void
  best: (song: ConcertKey) => number
  onAttempt: (pitch: number, correct: boolean) => void
  blocked: boolean
}

type Phase = 'ready' | 'loading' | 'loadingDemo' | 'demo' | 'playing' | 'paused' | 'finished' | 'error'
type Cue = ConcertPiece['notes'][number]

function fresh() {
  return {
    phase: 'ready' as Phase,
    index: 0,
    count: 0,
    stars: 0,
    hits: 0,
    clean: 0,
    tried: false,
    hit: false,
    feedback: '' as '' | 'yes' | 'higher' | 'lower' | 'miss',
  }
}

// A cello marks chord changes. The harp answers on the other beats.
// The piano melody has a separate trigger, so missed keys remain silent.
function accompany(sound: AcademySound, cue: Cue, unit: number, delay = 0) {
  const [bass, fifth, third] = cue.chord
  if (cue.downbeat) {
    sound.note(bass, 2, Math.min(2, unit * 1.9), delay, 0.56)
    sound.note(fifth, 4, unit, delay + 0.02, 0.4)
    sound.note(third, 4, unit, delay + 0.05, 0.38)
  } else if (Number.isInteger(cue.at)) {
    sound.note(cue.at % 2 ? third : fifth, 4, unit * 0.8, delay, 0.48)
  }
}

export default function Finale({ continuePath, sound, onAttempt, onComplete, blocked, best }: Props) {
  const { s, t, player } = useGame()
  const excerpts = useMemo(() => concertExcerpts(player), [player.earned])
  const [song, choose] = useState<ConcertKey>(0)
  const [mode, setMode] = useState<0 | 1 | 2>(0)
  const [hints, setHints] = useState(true)
  const [view, setView] = useState(fresh)
  const score =
    typeof song === 'number'
      ? classroom[song]
      : (excerpts.find((entry) => entry.key === song) ?? classroom[0])
  const unit = 60 / score.bpm
  const steady = mode === 1
  const round = useRef(view)
  const clock = useRef({ version: 0, frame: 0, beat: 0 })
  const callbacks = useRef({ onAttempt, onComplete })
  useEffect(() => {
    callbacks.current = { onAttempt, onComplete }
  }, [onAttempt, onComplete])

  function publish(change: Partial<typeof view>) {
    round.current = { ...round.current, ...change }
    setView(round.current)
  }
  function stop() {
    clock.current.version++
    cancelAnimationFrame(clock.current.frame)
    sound.stop()
  }
  function reset() {
    stop()
    publish(fresh())
  }
  function pause() {
    const phase = round.current.phase
    if (phase === 'demo' || phase === 'loadingDemo') reset()
    if (phase === 'playing' || phase === 'loading') {
      stop()
      publish({ phase: 'paused' })
    }
  }

  useEffect(() => {
    window.addEventListener('blur', pause)
    const hide = () => {
      if (document.hidden) pause()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', hide)
      stop()
    }
  }, [sound])
  useEffect(() => {
    if (blocked) pause()
  }, [blocked])

  function finish() {
    const { hits, clean } = round.current
    const ratio = clean / score.notes.length
    const stars = hits < score.notes.length / 2 ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1
    publish({ phase: 'finished', stars })
    if (stars) callbacks.current.onComplete(stars, song)
  }

  // Keep the visual cursor and the accompaniment on the same absolute clock.
  // Only demo mode schedules piano notes ahead of the player's input.
  function run(demo: boolean) {
    const transport = clock.current
    const origin = performance.now() - transport.beat * unit * 1000
    let next = round.current.index
    if (round.current.hit) next++
    function tick() {
      const beat = (transport.beat = (performance.now() - origin) / (1000 * unit))
      const count = Math.max(0, Math.ceil(-beat))
      if (count !== round.current.count) publish({ count })
      while (next < score.notes.length && score.notes[next].at <= beat + 0.055 / unit) {
        const cue = score.notes[next++]
        const delay = (cue.at - beat) * unit
        if (delay < -0.15) continue
        accompany(sound, cue, unit, Math.max(0, delay))
        if (demo) sound.note(cue.pitch, 25, cue.beats * unit * 0.93, Math.max(0, delay))
      }
      const target = beat >= score.total ? score.notes.length : noteAt(score.notes, beat, demo ? 0 : 0.18)
      while (round.current.index < target) {
        const { index, hit, tried } = round.current
        if (!demo && !tried) callbacks.current.onAttempt(score.notes[index].pitch, false)
        if (index + 1 === score.notes.length) {
          if (demo) publish(fresh())
          else finish()
          return
        }
        publish({ index: index + 1, hit: false, tried: false, feedback: demo ? '' : hit ? 'yes' : 'miss' })
      }
      transport.frame = requestAnimationFrame(tick)
    }
    tick()
  }
  async function start(demo = false) {
    if (blocked) return
    const resume = !demo && round.current.phase === 'paused'
    stop()
    const version = clock.current.version
    if (!resume) {
      publish(fresh())
      clock.current.beat = demo ? -0.13 : steady ? -2 : 0
    }
    publish({ phase: demo ? 'loadingDemo' : 'loading' })
    try {
      await Promise.all([sound.unlock(), sound.prepare([2, 4, 25])])
    } catch {
      if (version === clock.current.version) publish({ phase: 'error' })
      return
    }
    if (version !== clock.current.version) return
    publish({ phase: demo ? 'demo' : 'playing' })
    if (demo || steady) run(demo)
  }

  function play(pitch: number) {
    const r = round.current
    if (blocked || r.phase !== 'playing' || r.count || r.hit) return
    const cue = score.notes[r.index]
    const right = cue.pitch === pitch
    if (!r.tried) callbacks.current.onAttempt(cue.pitch, right)
    if (!right) {
      publish({ feedback: pitch < cue.pitch ? 'higher' : 'lower', tried: true })
      return
    }
    if (!steady) accompany(sound, cue, unit)
    sound.note(pitch, 25, unit * cue.beats * 0.93)
    publish({ feedback: 'yes', tried: true, hit: true, hits: r.hits + 1, clean: r.clean + Number(!r.tried) })
    if (!steady) {
      if (r.index + 1 === score.notes.length) finish()
      else publish({ index: r.index + 1, tried: false, hit: false })
    }
  }

  const { phase, feedback, index, count, hits, clean, stars } = view
  const playing = phase === 'playing'
  const demo = phase === 'demo'
  const loading = phase === 'loading' || phase === 'loadingDemo'
  const done = phase === 'finished'
  const paused = phase === 'paused'
  const current = score.notes[index]
  const staff = score.staves[current.line]
  const songLabel = t('Pasirink kūrinį', 'Choose a song')
  const currentExcerpt = excerpts.indexOf(score)
  const nextExcerpt = [
    ...excerpts.slice(currentExcerpt + 1),
    ...excerpts.slice(0, currentExcerpt < 0 ? 0 : currentExcerpt),
  ]
  const suggestion = nextExcerpt.find((item) => !best(item.key)) ?? nextExcerpt[0]
  const discover =
    currentExcerpt === -1 ? t('Iš bibliotekos', 'From the library') : t('Kita ištrauka', 'Next excerpt')
  function option(item: ConcertPiece) {
    return (
      <option key={item.key} value={item.key}>
        {item.title[s.lang]} {'★'.repeat(best(item.key))}
      </option>
    )
  }
  const description = steady
    ? t('Sek švieselę ir grok kartu su orkestru.', 'Follow the light and play with the orchestra.')
    : t(
        'Grok pažymėtą natą. Orkestras tavęs palauks.',
        'Play the marked note. The orchestra will wait for you.',
      )
  function guidance() {
    if (phase === 'error')
      return t('Garso įkelti nepavyko. Bandyk dar kartą.', 'Sound could not load. Please try again.')
    if (loading) return t('Orkestras ruošiasi…', 'The orchestra is getting ready…')
    if (demo) return t('Paklausyk melodijos ir sek natas.', 'Listen to the tune and follow the notes.')
    if (paused) return t('Pauzė', 'Paused')
    if (!playing) return description
    if (count) return t('Pasiruošk… ', 'Ready… ') + count
    if (feedback === 'higher') return t('Bandyk aukščiau →', 'Try higher →')
    if (feedback === 'lower') return t('← Bandyk žemiau', '← Try lower')
    if (feedback === 'miss') return t('Sek kitą natą!', 'Follow the next note!')
    if (feedback === 'yes') return t('Puikiai!', 'Well done!')
    return t('Grok!', 'Play!')
  }

  return (
    <section className="ak-finale ak-panel">
      <div className="ak-finale-controls">
        <div className="ak-finale-picker">
          <label className="ak-finale-select">
            <Music2 size={21} />
            <select
              aria-label={songLabel}
              value={song}
              onChange={(e) => {
                const piece = [...classroom, ...excerpts].find((item) => String(item.key) === e.target.value)
                if (!piece) return
                reset()
                choose(piece.key)
              }}
            >
              <optgroup label={t('Akademijos dainos', 'Academy songs')}>{classroom.map(option)}</optgroup>
              {excerpts.length > 0 && (
                <optgroup label={t('Pelėdos bibliotekos ištraukos', 'Excerpts from Owl’s Library')}>
                  {excerpts.map(option)}
                </optgroup>
              )}
            </select>
            <ChevronDown size={18} />
          </label>
          {suggestion && (
            <button
              className="ak-excerpt"
              aria-label={discover}
              title={discover + ' · ' + suggestion.title[s.lang]}
              onClick={() => {
                reset()
                choose(suggestion.key)
              }}
            >
              <BookOpen size={19} />
              <span>{discover}</span>
            </button>
          )}
        </div>
        <Tabs
          label={t('Grojimo būdas', 'Playing mode')}
          options={[t('Mokausi', 'Practice'), t('Koncertas', 'Concert')]}
          index={mode}
          select={(i) => {
            if (i !== mode) {
              reset()
              setMode(i)
            }
          }}
        />
        <IconButton
          title={t('Natų pavadinimai ir užuominos', 'Note names and hints')}
          aria-pressed={hints}
          onClick={() => setHints(!hints)}
        >
          <Lightbulb size={21} />
        </IconButton>
      </div>
      <div className="ak-finale-sheet ak-paper">
        <div className="ak-finale-line">
          <span>♩ = {score.bpm}</span>
          <div className="ak-finale-progress" aria-hidden="true">
            {score.staves.map((line, i) => (
              <span
                key={line.start}
                className={done || i < current.line ? 'played' : i === current.line ? 'here' : ''}
              />
            ))}
          </div>
          <span>
            {t('Eilutė', 'Line')} {current.line + 1} / {score.staves.length}
          </span>
        </div>
        <div className="ak-finale-notation">
          <Staff
            {...staff}
            quarters={score.meter}
            active={done ? -1 : index - staff.start}
            labels={hints}
            colors={hints}
            caught={view.hit}
          />
        </div>
      </div>
      <div className="ak-finale-status" role="status">
        {done ? (
          <div className="ak-finale-result">
            <span>
              {[1, 2, 3].map((i) => (
                <Star key={i} size={22} fill={i <= stars ? 'currentColor' : 'none'} />
              ))}
            </span>
            <strong>{stars ? t('Bravo!', 'Bravo!') : t('Bandyk dar kartą!', 'Try again!')}</strong>
            <span>
              {t('Iš pirmo karto', 'First try')} {clean} / {score.notes.length}
            </span>
          </div>
        ) : (
          <>
            <strong className={playing ? feedback : ''}>{guidance()}</strong>
            {playing && hints && !count && !view.hit && <b>{noteName(current.pitch, false, s.lang)}</b>}
          </>
        )}
        {!demo && !loading && (
          <span className="ak-finale-total">
            <Music2 size={17} />
            {hits} / {score.notes.length}
          </span>
        )}
      </div>
      <Piano
        low={score.low}
        high={score.high}
        disabled={!playing || !!count || blocked}
        onNote={play}
        labels={hints}
        colors={hints}
        hint={hints && !done && !demo && !view.hit ? current.pitch : undefined}
        highlight={demo || view.hit ? current.pitch : undefined}
      />
      <div className="ak-finale-actions">
        {done && stars > 0 && continuePath ? (
          <button className="btn" onClick={continuePath}>
            {t('Mano kelias', 'My journey')}
          </button>
        ) : (
          !playing && (
            <button
              className="btn"
              disabled={loading || blocked}
              onClick={() => (demo ? reset() : start(true))}
            >
              {demo ? <Square size={17} /> : <Headphones size={19} />}
              {demo ? t('Stabdyti', 'Stop') : t('Paklausyti', 'Listen')}
            </button>
          )
        )}
        {!demo && (
          <button
            className="btn primary"
            disabled={loading || blocked}
            onClick={() => (playing ? pause() : start())}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
            {playing
              ? t('Pauzė', 'Pause')
              : paused
                ? t('Tęsti', 'Resume')
                : done
                  ? t('Dar kartą', 'Play again')
                  : t('Pradėti', 'Start')}
          </button>
        )}
        {(paused || playing || loading) && (
          <IconButton title={t('Iš pradžių', 'Restart')} onClick={reset}>
            <RotateCcw size={19} />
          </IconButton>
        )}
      </div>
    </section>
  )
}
