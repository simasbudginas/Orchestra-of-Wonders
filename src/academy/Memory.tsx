import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Ear,
  Eye,
  EyeOff,
  Headphones,
  Music2,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
} from 'lucide-react'
import { useGame } from '../ui'
import { noteName } from './notes'
import type { AcademySound } from './sound'
import Piano from './Piano'
import Staff from './Staff'
import './memory.css'

type Tune = {
  notes: number[]
  beats?: number[]
  title?: [string, string]
}

const lessons: Tune[][] = [
  [{ notes: [60, 64] }, { notes: [64, 62] }, { notes: [60, 67] }],
  [{ notes: [60, 62, 64] }, { notes: [67, 64, 62] }, { notes: [64, 64, 67] }],
  [
    { notes: [67, 64, 62, 60] },
    { notes: [60, 62, 64, 60], title: ['Broli Jonai', 'Frère Jacques'] },
    { notes: [67, 67, 64, 60], title: ['Du gaideliai', 'Two Little Roosters'] },
  ],
  [
    { notes: [60, 64, 67, 69, 67] },
    { notes: [64, 62, 60, 62, 64] },
    { notes: [67, 67, 69, 72, 71], title: ['Su gimimo diena', 'Happy Birthday'] },
  ],
  [
    { notes: [64, 64, 65, 67, 67, 65, 64, 62], title: ['Odė džiaugsmui', 'Ode to Joy'] },
    { notes: [60, 62, 64, 60, 60, 62, 64, 60], title: ['Broli Jonai', 'Frère Jacques'] },
    { notes: [67, 67, 64, 60, 67, 67, 64, 60], title: ['Du gaideliai', 'Two Little Roosters'] },
  ],
  [
    {
      notes: [64, 64, 64, 64, 64, 64],
      beats: [1, 1, 2, 1, 1, 2],
      title: ['Skamba varpeliai', 'Jingle Bells'],
    },
    { notes: [64, 65, 67, 64, 65, 67], beats: [1, 1, 2, 1, 1, 2], title: ['Broli Jonai', 'Frère Jacques'] },
    {
      notes: [67, 67, 65, 65, 64, 64, 62],
      beats: [1, 1, 1, 1, 1, 1, 2],
      title: ['Žiba žiba žvaigždelė', 'Twinkle, Twinkle, Little Star'],
    },
  ],
]

type Props = {
  sound: AcademySound
  level: number
  blocked: boolean
  onAttempt: (pitch: number, correct: boolean) => void
  onComplete: (stars: number) => void
}

export default function Memory({ sound, level, blocked, onAttempt, onComplete }: Props) {
  const { s, t } = useGame()
  const [round, setRound] = useState(0)
  const { notes, beats, title } = lessons[level][round]
  const beat = beats ? 0.62 : 0.72
  const [heard, setHeard] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [active, setActive] = useState(-1)
  const [error, setError] = useState(false)
  const [step, setStep] = useState(0)
  const [help, setHelp] = useState(false)
  const [wrong, setWrong] = useState<number>()
  const [timing, setTiming] = useState(0)
  const [offBeat, setOffBeat] = useState<number[]>([])
  const lastTap = useRef<number | null>(null)
  const generation = useRef(0)
  const timers = useRef<number[]>([])
  const perfect = useRef(0)
  const assisted = useRef(false)
  const judged = useRef(0)
  const done = step === notes.length
  const last = round === lessons[level].length - 1
  const ready = heard && !playing && !done && !blocked

  const silence = useCallback(() => {
    generation.current++
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    lastTap.current = null
    sound.stop()
  }, [sound])

  const stop = useCallback(() => {
    silence()
    setPlaying(false)
    setActive(-1)
  }, [silence])

  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      silence()
    }
  }, [silence, stop])

  useEffect(() => {
    if (blocked) stop()
  }, [blocked, stop])

  async function listen() {
    if (blocked) return
    silence()
    const ticket = generation.current
    setPlaying(true)
    setActive(-1)
    setWrong(undefined)
    setTiming(0)
    setError(false)
    try {
      await sound.unlock()
      if (ticket !== generation.current) return
      let delay = 0.1
      notes.forEach((pitch, index) => {
        const duration = beat * (beats?.[index] ?? 1)
        sound.note(pitch, 25, duration * 0.79, delay)
        timers.current.push(window.setTimeout(() => setActive(index), delay * 1000))
        delay += duration
      })
      timers.current.push(
        window.setTimeout(() => {
          setPlaying(false)
          setHeard(true)
          setActive(-1)
        }, delay * 1000),
      )
    } catch {
      if (ticket !== generation.current) return
      stop()
      setError(true)
    }
  }

  function answer(pitch: number) {
    if (!ready) return
    const now = performance.now()
    const correct = pitch === notes[step]
    sound.note(pitch, 25, correct ? (beats?.[step] ?? 1) * beat * 0.79 : 0.4)
    // Each new position contributes a single unaided answer to pitch statistics.
    if (step >= judged.current) {
      judged.current = step + 1
      if (!help) onAttempt(notes[step], correct)
    }
    if (!correct) {
      setWrong(pitch)
      assisted.current = true
      lastTap.current = null
      return
    }

    // Measure the interval between taps. A replay or a corrected pitch gives
    // the learner a fresh downbeat, without a penalty for the interruption.
    let deviation = 0
    if (beats && lastTap.current !== null) {
      deviation = (now - lastTap.current) / 1000 - beats[step - 1] * beat
    }
    if (Math.abs(deviation) > beat * 0.47) {
      setTiming(Math.sign(deviation))
      setOffBeat((prev) => [...prev, step])
    } else {
      setTiming(0)
    }
    lastTap.current = now
    setWrong(undefined)
    setStep(step + 1)
  }

  function advance(retry = false) {
    if (blocked || !done) return
    stop()
    if (!retry) {
      if (!assisted.current && !offBeat.length) perfect.current++
      if (last) {
        onComplete(Math.max(1, perfect.current))
        return
      }
      setRound(round + 1)
      assisted.current = false
      judged.current = 0
      setHelp(false)
      setHeard(false)
    }
    setStep(0)
    setWrong(undefined)
    setOffBeat([])
    setTiming(0)
    setError(false)
  }

  let message = beats
    ? t('Išklausyk ir pakartok natas tuo pačiu ritmu.', 'Listen, then copy the notes and rhythm.')
    : t('Išklausyk melodiją ir pagrok ją pianinu.', 'Listen, then play the tune on the piano.')
  if (error) message = t('Garso nepavyko paleisti. Bandyk dar kartą.', 'Audio could not start. Try again.')
  else if (playing) message = t('Klausykis melodijos…', 'Listen to the tune…')
  else if (done)
    message = offBeat.length
      ? t('Visos natos teisingos! Dar pasitreniruok ritmą.', 'All the notes are right! Try the rhythm again.')
      : title
        ? '♫ ' + title[s.lang]
        : t('Puikiai pakartojai!', 'Beautifully played!')
  else if (wrong !== undefined)
    message =
      noteName(wrong, false, s.lang) +
      ' · ' +
      (wrong < notes[step]
        ? t('Pabandyk aukštesnę natą dešinėje →', 'Try a higher note to the right →')
        : t('← Pabandyk žemesnę natą kairėje', '← Try a lower note to the left'))
  else if (timing)
    message =
      timing < 0
        ? t('Truputį per anksti. Tęsk!', 'A bit early. Keep going!')
        : t('Truputį pavėlavai. Tęsk!', 'A bit late. Keep going!')
  else if (heard)
    message = beats
      ? t('Tavo eilė! Vienas taškas reiškia vieną dūžį.', 'Your turn! Each dot is one beat.')
      : t('Tavo eilė! Pakartok melodiją.', 'Your turn! Play it back.')

  const focus = playing ? active : ready ? step : -1
  return (
    <section className="ak-memory">
      <div className="ak-panel memory-box">
        <div className="memory-top">
          <span>
            <Music2 size={18} />
            {t('Melodija', 'Tune')} {round + 1} / {lessons[level].length}
          </span>
          <span className="memory-count">
            {step} / {notes.length} {t('natų', 'notes')}
          </span>
        </div>
        {help || done ? (
          <div className="ak-paper memory-stage">
            <Staff notes={notes} active={focus} beats={beats} labels />
          </div>
        ) : (
          <div className="memory-stage memory-sky" aria-hidden="true">
            <div className="memory-ribbon">
              {notes.map((pitch, i) => (
                <div
                  key={i}
                  className={
                    'memory-gem' +
                    (i < step ? ' solved' : '') +
                    (i === focus ? ' current' : '') +
                    (offBeat.includes(i) ? ' missed' : '')
                  }
                >
                  {i < step ? noteName(pitch, false, s.lang) : playing && i === focus ? <Music2 /> : '?'}
                  {beats && <small>{'●'.repeat(beats[i])}</small>}
                </div>
              ))}
            </div>
          </div>
        )}
        <h3
          role="status"
          className={
            'memory-feedback' + (wrong !== undefined || error || timing ? ' warn' : done ? ' good' : '')
          }
        >
          {playing ? <Headphones /> : done ? <Sparkles /> : <Ear />} {message}
        </h3>
        <div className="memory-controls">
          <button
            className={'btn' + (!heard ? ' primary' : '')}
            onClick={playing ? stop : listen}
            disabled={blocked}
          >
            {playing ? (
              <>
                <Square size={17} /> {t('Stabdyti', 'Stop')}
              </>
            ) : heard ? (
              <>
                <RotateCcw size={19} /> {t('Dar kartą', 'Listen again')}
              </>
            ) : (
              <>
                <Headphones size={20} /> {t('Klausytis', 'Listen')}
              </>
            )}
          </button>
          {!done && (
            <button
              className="btn"
              aria-pressed={help}
              disabled={blocked}
              onClick={() => {
                if (!help) {
                  assisted.current = true
                  judged.current = notes.length
                }
                setHelp(!help)
              }}
            >
              {help ? (
                <>
                  <EyeOff size={20} /> {t('Paslėpti', 'Hide notes')}
                </>
              ) : (
                <>
                  <Eye size={20} /> {t('Parodyk natas', 'Show notes')}
                </>
              )}
            </button>
          )}
          {done && !!offBeat.length && (
            <button className="btn" disabled={blocked} onClick={() => advance(true)}>
              {t('Pakartoti ritmą', 'Try rhythm again')}
            </button>
          )}
          {done && (
            <button className="btn primary" disabled={blocked} onClick={() => advance()}>
              {last ? (
                <>
                  <Trophy size={20} /> {t('Rezultatas', 'Results')}
                </>
              ) : (
                <>
                  {t('Kita melodija', 'Next tune')} <ArrowRight size={20} />
                </>
              )}
            </button>
          )}
        </div>
      </div>
      <Piano
        low={60}
        high={72}
        onNote={answer}
        disabled={!ready}
        labels
        highlight={help && playing ? notes[active] : undefined}
        hint={help && ready ? notes[step] : undefined}
      />
    </section>
  )
}
