import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CircleCheck, Headphones, Hourglass, Lightbulb, Music2, Timer, Volume2 } from 'lucide-react'
import { useGame } from '../ui'
import { asset } from '../assets'
import { letter, noteName, noteColor, pickNote, type Results } from './notes'
import { listeningInstruments } from './rounds'
import { grade, questionCount, poolFor, nextNote } from './lessons'
import type { AcademySound } from './sound'
import Staff from './Staff'
import Piano from './Piano'
import Pianist from './Pianist'
import Microphone from './Microphone'
import './quiz.css'

type Props = {
  timbre: number
  timed: boolean
  setTimed: (timed: boolean) => void
  onSolve: (unaided: boolean) => void
  mode: number
  level: number
  blocked: boolean
  sound: AcademySound
  results: Results
  costume: number
  onComplete: (stars: number) => void
  onAttempt: (pitch: number, correct: boolean) => void
}
type Answer = 'right' | 'helped' | 'timeout'

export default function Quiz({
  mode,
  level,
  sound,
  results,
  costume,
  blocked,
  onAttempt,
  onSolve,
  timed,
  setTimed,
  timbre,
  onComplete,
}: Props) {
  const { s, t } = useGame()
  const ear = mode === 1,
    read = mode === 2,
    catchNote = mode === 3
  const flats = read && level === 4
  const bass = read && level === 5
  const pool = poolFor(mode, level)
  const randomInstrument = () =>
    !ear
      ? 25
      : level === 4
        ? listeningInstruments[Math.floor(Math.random() * listeningInstruments.length)]
        : timbre
  const [instrument, changeInstrument] = useState(randomInstrument)
  const [target, changeTarget] = useState(() => pickNote(pool, results))
  const asked = useRef<number[]>([])
  const [history, mark] = useState<Answer[]>([])
  const [answer, finish] = useState<Answer>()
  const [wrong, mistake] = useState<number>()
  const [hint, help] = useState(false)
  const [elapsed, advance] = useState(0)
  const [listening, mic] = useState(false)
  const [heard, hear] = useState(false)
  const [error, setError] = useState(false)
  const [trying, retry] = useState(0)
  const [press, play] = useState<number>()
  const release = useRef<number>(undefined)
  const closing = useRef(false)
  const [prepared, ready] = useState(false)
  const busy = blocked || !!answer || (catchNote && !prepared)
  useEffect(() => {
    if (!catchNote) return
    let current = true
    setError(false)
    void sound.prepare().then(
      () => {
        if (current) ready(true)
      },
      () => {
        if (current) setError(true)
      },
    )
    return () => {
      current = false
    }
  }, [catchNote, sound, trying])
  const muted = s.mute || !s.volume
  const show = !!answer || hint
  const name = (p: number) => noteName(p, flats, s.lang)
  const spelling = (p: number) => name(p) + ' · ' + letter(p, flats)
  const duration = [10000, 8500, 7000, 5400, 4300, 3500][level]
  const current = useRef({ onComplete, results, onAttempt, hint, wrong })
  current.current = { onComplete, results, onAttempt, hint, wrong }

  useEffect(
    () => () => {
      window.clearTimeout(release.current)
    },
    [],
  )
  useEffect(() => {
    if (!ear || busy || muted) return
    let cancelled = false
    hear(false)
    setError(false)
    void sound
      .prepare([instrument])
      .then(() => {
        if (cancelled) return
        sound.stop()
        sound.note(target, instrument, 0.95, 0.1)
        hear(true)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [ear, target, instrument, history.length, busy, muted, sound, trying])

  useEffect(() => {
    if (!answer || blocked) return
    const timer = window.setTimeout(
      () => {
        const all = [...history, answer]
        if (all.length === questionCount) {
          current.current.onComplete(
            grade(all.filter((a) => a === 'right').length, all.filter((a) => a !== 'timeout').length),
          )
          return
        }
        mark(all)
        asked.current.push(target)
        changeTarget(nextNote(pool, current.current.results, asked.current))
        changeInstrument(randomInstrument())
        hear(false)
        mistake(undefined)
        help(false)
        advance(0)
        finish(undefined)
        closing.current = false
      },
      answer === 'timeout' ? 2000 : 1500,
    )
    return () => window.clearTimeout(timer)
  }, [answer, history, blocked, pool, target])

  useEffect(() => {
    if (!catchNote || !timed || busy) return
    const start = performance.now() - elapsed
    let frame: number
    function step(now: number) {
      const time = Math.max(0, now - start)
      advance(Math.min(time, duration))
      if (time < duration) frame = requestAnimationFrame(step)
      else if (!closing.current) {
        closing.current = true
        const { wrong, hint, onAttempt } = current.current
        if (wrong === undefined && !hint) onAttempt(target, false)
        finish('timeout')
        sound.stop()
        sound.note(target)
      }
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, catchNote, timed, busy, duration, sound])

  function preview(pitch: number) {
    window.clearTimeout(release.current)
    play(pitch)
    release.current = window.setTimeout(() => play(undefined), 700)
  }
  function guess(pitch: number) {
    if (busy || closing.current || (ear && (!heard || muted))) return
    const correct = pitch === target
    if (wrong === undefined && !hint) onAttempt(target, correct)
    sound.stop()
    sound.note(pitch, instrument, 0.7)
    preview(pitch)
    if (correct) {
      closing.current = true
      const unaided = wrong === undefined && !hint
      onSolve(unaided)
      finish(unaided ? 'right' : 'helped')
    } else {
      mistake(pitch)
      if (ear) sound.note(target, instrument, 0.85, 0.85)
    }
  }
  const prompt =
    answer === 'timeout'
      ? t('Nuskrido! Nata buvo ', 'It flew away! The note was ') + spelling(target)
      : answer
        ? t('Puiku! ', 'Well done! ') + spelling(target)
        : wrong !== undefined
          ? name(wrong) +
            (wrong < target
              ? t(' per žemai. Rinkis aukštesnę natą →', ' is too low. Try a higher note →')
              : t(' per aukštai. ← Rinkis žemesnę natą', ' is too high. ← Try a lower note'))
          : ear
            ? t('Kuri nata skamba?', 'Which note is playing?')
            : catchNote
              ? t('Sugrok drugelio natą!', 'Play the butterfly’s note!')
              : t('Rask šią natą fortepijone.', 'Find this note on the piano.')
  const reason =
    level === 3
      ? t('♯ pakelia natą pustoniu į dešinę.', '♯ raises the note one semitone to the right.')
      : level === 4
        ? t('♭ pažemina natą pustoniu į kairę.', '♭ lowers the note one semitone to the left.')
        : bass
          ? t('FA yra tarp dviejų boso rakto taškų.', 'F is between the dots of the bass clef.')
          : level === 0
            ? t(
                'DO – ant trumpo brūkšnelio, RE – po pirma linija, MI – ant jos.',
                'DO sits on the short line, RE below the first line and MI on it.',
              )
            : t(
                'Kuo aukščiau nata, tuo toliau į dešinę jos klavišas.',
                'Higher notes are farther to the right.',
              )
  if (catchNote && !prepared)
    return (
      <div className="ak-panel" role="status">
        {error ? (
          <button className="btn primary" onClick={() => retry((i) => i + 1)}>
            {t('Bandyti dar kartą', 'Retry')}
          </button>
        ) : (
          t('Ruošiame garsą…', 'Getting audio ready…')
        )}
      </div>
    )
  return (
    <section className={'ak-quiz ' + (ear ? 'ak-ear' : read ? 'ak-read' : 'ak-catch')}>
      <div className="ak-panel ak-question">
        <div className="ak-round">
          <span>
            {t('Nata', 'Note')} {history.length + 1} / {questionCount}
          </span>
          <div>
            {Array.from({ length: questionCount }, (_, i) => (
              <i key={i} className={history[i] || (i === history.length ? answer || 'current' : '')} />
            ))}
          </div>
        </div>
        <div className="ak-prompt">
          {read && (
            <div className="ak-player">
              <Pianist
                pitch={press}
                costume={costume}
                reduced={s.reduced || blocked || !s.effects}
                quality={s.quality}
              />
            </div>
          )}
          {ear && (
            <div
              className="ak-listener"
              style={{ backgroundImage: 'url(' + asset('/academy/cards.webp') + ')' }}
            />
          )}
          <div className="ak-task">
            <h2
              className={
                answer && answer !== 'timeout' ? 'correct' : wrong !== undefined || answer ? 'try' : ''
              }
              role="status"
            >
              {answer && answer !== 'timeout' && <CircleCheck />} {prompt}
            </h2>
            {ear ? (
              <div className="ak-hear">
                {answer ? (
                  <div className="ak-paper ak-reveal">
                    <Staff notes={[target]} labels colors />
                  </div>
                ) : (
                  <>
                    <button
                      className="btn primary"
                      disabled={busy || muted}
                      onClick={() => retry((i) => i + 1)}
                    >
                      <Headphones />
                      {error
                        ? t('Bandyti dar kartą', 'Retry')
                        : heard
                          ? t('Pakartoti garsą', 'Listen again')
                          : t('Klausytis', 'Listen')}
                    </button>
                    <button
                      className="btn"
                      disabled={busy || !heard || muted}
                      onClick={() => {
                        sound.stop()
                        sound.note(60, instrument, 0.74)
                        sound.note(target, instrument, 0.8, 0.93)
                      }}
                    >
                      <Music2 />
                      {t('DO ir ieškoma nata', 'DO then the mystery note')}
                    </button>
                  </>
                )}
                <p>
                  {wrong !== undefined && !answer
                    ? t(
                        'Girdi savo pasirinkimą, tada ieškomą natą.',
                        'You hear your choice, then the mystery note.',
                      )
                    : level === 5
                      ? t(
                          'Skaičiai 4 ir 5 žymi žemesnę ir aukštesnę oktavą.',
                          '4 and 5 indicate the lower and upper octaves.',
                        )
                      : t('Palygink su DO ir pasirink atsakymą.', 'Compare with DO and choose an answer.')}
                </p>
              </div>
            ) : (
              <>
                <div className="ak-paper ak-scoreboard">
                  <Staff
                    notes={[target]}
                    labels={show}
                    colors={show}
                    active={0}
                    flats={flats}
                    clef={bass ? 'bass' : 'treble'}
                    offset={catchNote ? (timed ? 1 - (2 * elapsed) / duration : 0) : undefined}
                    caught={!!answer && answer !== 'timeout'}
                  />
                  {catchNote && timed && (
                    <div className="ak-hourglass" style={{ width: 100 - (100 * elapsed) / duration + '%' }} />
                  )}
                </div>
                {read && <p>{reason}</p>}
                <div className="ak-options">
                  <button
                    className="btn"
                    disabled={busy || listening}
                    onClick={() => {
                      sound.stop()
                      sound.note(target)
                      if (hint) preview(target)
                    }}
                  >
                    <Volume2 />
                    {t('Paklausyti', 'Listen')}
                  </button>
                  <button
                    className={'btn ak-hint' + (hint ? ' active' : '')}
                    disabled={busy || hint}
                    onClick={() => help(true)}
                  >
                    <Lightbulb />
                    {hint ? spelling(target) : t('Užuomina', 'Hint')}
                  </button>
                  {catchNote ? (
                    <button
                      className="btn"
                      aria-pressed={timed}
                      disabled={busy}
                      onClick={() => setTimed(!timed)}
                    >
                      {timed ? <Hourglass /> : <Timer />}
                      {timed ? t('Be laiko ribos', 'Remove timer') : t('Įjungti laikmatį', 'Start timer')}
                    </button>
                  ) : (
                    <Microphone
                      target={target}
                      disabled={busy}
                      onMatch={() => guess(target)}
                      onActivate={() => sound.stop()}
                      onListening={mic}
                      flats={flats}
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        {ear && (
          <div className="ak-answers">
            {pool.map((p) => (
              <button
                key={p}
                data-pitch={p}
                className={answer && p === target ? 'correct' : wrong === p ? 'mistake' : ''}
                disabled={busy || !heard || muted}
                onClick={() => guess(p)}
                style={{ '--tone': noteColor(p) } as CSSProperties}
              >
                {name(p)}
                {level === 5 && <sub>{Math.floor(p / 12) - 1}</sub>}
              </button>
            ))}
          </div>
        )}
      </div>
      {!ear && (
        <Piano
          low={bass ? 48 : 60}
          high={bass ? 60 : pool.some((n) => n > 72) ? 84 : 72}
          flats={flats}
          onNote={guess}
          disabled={busy || listening}
          labels={show || level < 3}
          colors={show || level === 0}
          highlight={press}
          hint={show ? target : undefined}
        />
      )}
    </section>
  )
}
