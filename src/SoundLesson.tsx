import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Ear, Music2, Repeat2, Square, Volume2 } from 'lucide-react'
import { letter, noteColor, noteName } from './academy/notes'
import Microphone from './academy/Microphone'
import { echoPattern, lessonPart, soundLessons, type Discipline } from './content/soundLessons'
import { audio, type Part } from './music'
import { soloPart } from './music/sampler'
import { Modal, useGame } from './ui'
import './soundLessons.css'

type Status = 'free' | 'preparing' | 'demo' | 'listen' | 'repeat' | 'won' | 'error'
export function SoundLesson({ mode }: { mode: Discipline }) {
  const { t, s, set, reward, player } = useGame()
  const lesson = soundLessons[mode]
  const guitar = mode === 'guitar'
  const [status, change] = useState<Status>('free')
  const [pattern, choose] = useState<number[]>([])
  const [completed, mark] = useState(0)
  const [hint, help] = useState(false)
  const [level, select] = useState(2)
  const [active, light] = useState<number>()
  const [target, aim] = useState(0)
  const [matched, match] = useState(false)
  const session = useRef(0)
  const frame = useRef(0)
  const running = status === 'demo' || status === 'listen' || status === 'preparing'
  const repeating = status === 'repeat'
  const labels = lesson.pitches.map((pitch) => noteName(pitch, false, s.lang))
  function cancel() {
    session.current++
    cancelAnimationFrame(frame.current)
    audio.stopDemo()
  }
  function stop() {
    cancel()
    change('free')
    light(undefined)
    mark(0)
    help(false)
    match(false)
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      cancel()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])

  function audible() {
    if (s.mute || !s.volume) set({ mute: false, volume: s.volume || 0.7 })
  }
  async function demonstrate(ids?: number[]) {
    stop()
    audible()
    const ticket = session.current
    if (ids) choose(ids)
    change('preparing')
    try {
      await audio.primeLesson(lesson.id)
      if (ticket !== session.current) return
      const part: Part = ids ? lessonPart(mode, ids) : soloPart(lesson.id)
      change(ids ? 'listen' : 'demo')
      const ends = audio.soloDemo(lesson.id, part, ids ? ids.length * 0.8 + 0.15 : 7)
      function follow() {
        if (ticket !== session.current) return
        const elapsed = audio.demoTime()
        const playing = part.notes.find((n) => n.time <= elapsed && n.time + n.duration > elapsed)
        light(playing ? lesson.pitches.findIndex((p) => playing.pitch === p) : undefined)
        frame.current = requestAnimationFrame(follow)
      }
      follow()
      await ends
      if (ticket !== session.current) return
      cancelAnimationFrame(frame.current)
      light(undefined)
      change(ids ? 'repeat' : 'free')
    } catch {
      if (ticket !== session.current) return
      stop()
      change('error')
    }
  }
  function touch(index: number) {
    if (running) return
    cancel()
    audible()
    match(false)
    const ticket = session.current
    aim(index)
    light(index)
    void audio
      .soloDemo(lesson.id, lessonPart(mode, [index]), 1.86)
      .then(() => {
        if (ticket === session.current) light(undefined)
      })
      .catch(() => {
        if (ticket === session.current) {
          stop()
          change('error')
        }
      })
    if (!repeating) {
      change('free')
      return
    }
    const correct = index === pattern[completed]
    help(!correct)
    if (!correct) return
    mark(completed + 1)
    if (completed + 1 === pattern.length) {
      change('won')
      reward('quiz', mode + '-' + level, level - 1)
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^[1-6]$/.test(e.key)) return
      const i = Number(e.key) - 1
      if (i < lesson.pitches.length) touch(i)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const cue = hint ? pattern[completed] : undefined
  const feedback = {
    free: matched
      ? t('Pavyko! Padainavai tą pačią natą.', 'You sang the same note!')
      : lesson.invitation[s.lang],
    demo: t('Stebėk, kuri nata skamba.', 'Watch which note is playing.'),
    preparing: t('Ruošiame garsą…', 'Getting the sound ready…'),
    listen: t('Įsimink garsų eilę.', 'Remember the sounds in order.'),
    repeat:
      cue !== undefined
        ? t('Pamėgink šią natą', 'Try this note') + ' · ' + labels[cue] + ' (' + (cue + 1) + ')'
        : t('Tavo eilė! Paliesk natas iš eilės.', 'Your turn! Tap the notes in order.'),
    won: t('Puiku! Atkartojai visą aidą.', 'You echoed every note!'),
    error: t('Garso įkelti nepavyko. Bandyk dar kartą.', 'Sound unavailable. Please try again.'),
  }
  return (
    <Modal title={lesson.title[s.lang]}>
      <section className="sound-lesson">
        <details>
          <summary>{t('Kaip gimsta garsas?', 'What makes the sound?')}</summary>
          <p>{lesson.fact[s.lang]}</p>
        </details>
        <p className="sl-prompt" role="status">
          {feedback[status]}
        </p>
        <div className={'sl-keys ' + mode}>
          {lesson.pitches.map((pitch, i) => (
            <button
              key={i}
              disabled={running}
              aria-label={labels[i] + ' · ' + letter(pitch) + ' · ' + (i + 1)}
              className={active === i ? 'playing' : i === cue ? 'suggest' : ''}
              style={{ '--note': noteColor(pitch), '--i': i } as CSSProperties}
              onClick={() => touch(i)}
            >
              <b>{i + 1}</b>
              <i aria-hidden>{guitar ? null : <Music2 />}</i>
              <strong>{labels[i]}</strong>
              <span>{letter(pitch)}</span>
            </button>
          ))}
        </div>
        {(repeating || status === 'won') && (
          <div className="sl-sequence">
            {pattern.map((index, i) => (
              <b key={i}>
                {i < completed ? <Check size={18} /> : i === completed && hint ? labels[index] : '?'}
              </b>
            ))}
          </div>
        )}
        <div className="sl-levels">
          <strong>{t('Aido ilgis', 'Echo length')}</strong>
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              aria-pressed={n === level}
              onClick={() => {
                stop()
                select(n)
              }}
            >
              {n} ♪{player.earned['quiz:' + mode + '-' + n] ? <Check size={15} /> : null}
            </button>
          ))}
        </div>
        <div className="sl-actions">
          {running ? (
            <button className="btn" onClick={stop}>
              <Square />
              {t('Stabdyti', 'Stop')}
            </button>
          ) : (
            <>
              <button className="btn" onClick={() => (repeating ? demonstrate(pattern) : demonstrate())}>
                {repeating ? <Repeat2 /> : <Volume2 />}
                {repeating ? t('Pakartok', 'Replay') : t('Solo', 'Solo')}
              </button>
              <button className="btn primary" onClick={() => demonstrate(echoPattern(mode, level, pattern))}>
                <Ear />
                {pattern.length ? t('Kitas aidas', 'New echo') : t('Groti aidą', 'Play echo')}
              </button>
            </>
          )}
        </div>
        {repeating && (
          <button className="textbtn" onClick={stop}>
            {t('Groti laisvai', 'Free play')}
          </button>
        )}
        {!guitar && status === 'free' && (
          <div className="sl-microphone">
            <span>
              {t('Padainuok', 'Sing')} {labels[target]}
            </span>
            <Microphone
              key={target}
              target={lesson.pitches[target]}
              disabled={active !== undefined}
              onActivate={() => {
                cancel()
                match(false)
              }}
              onMatch={() => match(true)}
            />
          </div>
        )}
      </section>
    </Modal>
  )
}
