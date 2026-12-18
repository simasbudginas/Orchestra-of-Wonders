import { useEffect, useState } from 'react'
import { ArrowRight, Check, Headphones, Lightbulb, Play, RotateCcw, Star, Volume2, Waves } from 'lucide-react'
import { useGame } from '../ui'
import { read, save } from '../save'
import { AcademySound } from '../academy/sound'
import { noteName } from '../academy/notes'
import useSequence from '../family/useSequence'
import { choices, contours, courses, crossing, crossings, type Contour, type Puzzle } from './crossing'
import { Journey } from './LakeScene'
import type { ActivityProps } from './Places'
import './crossing.css'

type Props = ActivityProps & { rest: boolean; setRest: (value: boolean) => void }

function Path({ kind, long }: { kind: Contour; long: boolean }) {
  const y =
    kind === 'same'
      ? [21, 21]
      : kind === 'peak'
        ? [33, 8, 33]
        : kind === 'dip'
          ? [8, 33, 8]
          : kind === 'up'
            ? long
              ? [34, 21, 8]
              : [34, 8]
            : long
              ? [8, 21, 34]
              : [8, 34]
  const x = (i: number) => 9 + (i * 68) / (y.length - 1)
  return (
    <svg viewBox="0 0 86 43" aria-hidden>
      <polyline
        points={y.map((v, i) => x(i) + ',' + v).join(' ')}
        stroke="currentColor"
        fill="none"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {y.map((v, i) => (
        <circle key={i} cx={x(i)} cy={v} r="6" fill="currentColor" stroke="#fff5da" strokeWidth="2" />
      ))}
    </svg>
  )
}

function Notes({ puzzle, show, step }: { puzzle: Puzzle; show: boolean; step: number }) {
  const { s } = useGame()
  const min = Math.min(...puzzle.notes)
  const max = Math.max(...puzzle.notes)
  return (
    <div className="lk-notes" aria-hidden="true">
      {puzzle.notes.map((pitch, i) => (
        <b
          key={i}
          className={i === step ? 'heard' : ''}
          style={{ top: show && max > min ? ((max - pitch) / (max - min) - 0.5) * 0.95 + 'em' : '0' }}
        >
          {show ? noteName(pitch, false, s.lang) : '♪'}
        </b>
      ))}
    </div>
  )
}

export default function Crossing({ blocked, onComplete, continuePath, rest, setRest }: Props) {
  const { s, t, set, musician } = useGame()
  const key = 'moon.' + musician
  const [best, record] = useState(() => read(key, { best: [-1, -1, -1] }).best)
  const [level, choose] = useState(0)
  const [deck, deal] = useState(() => crossing(0))
  const [index, advance] = useState(0)
  const [clean, score] = useState(0)
  const [assisted, hint] = useState(false)
  const [heard, listen] = useState(false)
  const [wrong, miss] = useState<Contour>()
  const [solved, solve] = useState(false)
  const [sound] = useState(() => new AcademySound())
  const [hidden, hide] = useState(document.hidden)
  const muted = s.mute || !s.volume
  const paused = blocked || rest || hidden
  const { step, playing, error, play, stop } = useSequence(sound, paused || muted)
  const question = deck[index]
  const count = index + Number(solved)
  const final = count === crossings
  const options = choices[level]
  const canAnswer = heard && !solved && !playing && !paused && !muted
  useEffect(() => sound.options(s), [sound, s])
  useEffect(() => {
    function visibility() {
      hide(document.hidden)
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      sound.dispose()
    }
  }, [sound])

  function start(i: number) {
    stop()
    listen(false)
    solve(false)
    hint(false)
    miss(undefined)
    advance(i)
  }
  function reset(course: number) {
    choose(course)
    deal(crossing(course))
    score(0)
    start(0)
  }
  function hear(target: Puzzle, slow = false) {
    const { notes, instrument } = target
    const gap = slow ? 0.85 : level === 2 ? 0.52 : 0.64
    void play(
      notes.length,
      gap,
      (i, delay) => sound.note(notes[i], instrument, gap * 0.78, delay),
      () => listen(true),
      [instrument],
    )
  }
  function answer(option: Contour) {
    if (!canAnswer) return
    if (option !== question.contour) {
      miss(option)
      hint(true)
      hear(question, true)
      return
    }
    solve(true)
    miss(undefined)
    const correct = clean + Number(!assisted)
    score(correct)
    stop()
    if (index === crossings - 1) {
      const latest = best.map((n, i) => (i === level ? Math.max(n, correct) : n))
      record(latest)
      save(key, { best: latest })
      onComplete('crossing-' + level)
    }
    // The celesta cadence only plays after solving, never over the listening question.
    const chord = index === crossings - 1 ? [60, 64, 67, 72, 76] : [67, 72]
    chord.forEach((n, i) => sound.note(n, 25, 0.45, 0.12 * i, 0.6 * s.effectsVolume))
  }
  function action() {
    if (paused || playing) return
    if (muted) {
      set({ mute: false, volume: s.volume || 0.7 })
      return
    }
    if (solved) {
      if (final) {
        if (continuePath) return continuePath()
        reset((level + 1) % courses.length)
        return
      }
      start(index + 1)
      hear(deck[index + 1])
    } else hear(question, assisted)
  }
  function giveHint() {
    hint(true)
    hear(question, true)
  }
  useEffect(() => {
    if (paused) return
    function keypress(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        action()
      }
      const index = Number(e.key) - 1
      if (options[index]) answer(options[index])
    }
    window.addEventListener('keydown', keypress)
    return () => window.removeEventListener('keydown', keypress)
  })

  const finalCourse = level === courses.length - 1
  const label = muted
    ? t('Įjungti garsą', 'Turn on sound')
    : playing
      ? t('Klausykis…', 'Listen…')
      : final && continuePath
        ? t('Mano kelias', 'My journey')
        : final
          ? finalCourse
            ? t('Nauja kelionė', 'New journey')
            : t('Kitas lygis', 'Next level')
          : solved
            ? t('Kita žvaigždė', 'Next star')
            : heard
              ? t('Pakartoti', 'Replay')
              : t('Klausytis', 'Listen')
  const questionText = [
    t('Ar antras garsas aukštesnis, ar žemesnis?', 'Is the second sound higher or lower?'),
    t(
      'Ar antras garsas aukštesnis, toks pats ar žemesnis?',
      'Is the second sound higher, the same or lower?',
    ),
    t('Kuri linija atkartoja trijų garsų melodiją?', 'Which line follows the three notes?'),
  ][level]
  const heading = final
    ? finalCourse
      ? t('Kiškis pasiekė mėnulį!', 'The bunny reached the moon!')
      : t('Visos žvaigždės šviečia!', 'All four stars are shining!')
    : solved
      ? t('Puiku!', 'Well done!') + ' ' + contours[question.contour][s.lang] + '.'
      : wrong
        ? t('Bandyk dar kartą', 'Try again')
        : heard
          ? t('Pasirink melodijos kelią', 'Pick the melody’s path')
          : t('Padėk kiškiui įžiebti žvaigždes', 'Help the bunny light the stars')
  const help = muted
    ? t('Įjunk garsą, kad išgirstum natas.', 'Turn on the sound to hear the notes.')
    : error
      ? t('Nepavyko paleisti garso. Pamėgink vėl.', 'Couldn’t play the sound. Please try again.')
      : final
        ? t('Iš pirmo karto be pagalbos', 'First try without help') +
          ' ' +
          clean +
          '/' +
          crossings +
          ' · ' +
          t('Rekordas', 'Best') +
          ' ' +
          best[level] +
          '/' +
          crossings
        : solved
          ? question.notes.map((n) => noteName(n, false, s.lang)).join('  →  ')
          : wrong
            ? t('Klausykis lėčiau ir sek natų aukštį.', 'Listen slowly and follow the pitch of each note.')
            : questionText
  return (
    <>
      <nav className="lk-modes" aria-label={t('Ežero veiklos', 'Lake activities')}>
        {courses.map((title, i) => (
          <button
            key={title[0]}
            aria-pressed={!rest && level === i}
            onClick={() => {
              if (level !== i) reset(i)
              setRest(false)
            }}
            aria-label={
              t('Lygis ', 'Level ') +
              (i + 1) +
              ' · ' +
              title[s.lang] +
              (best[i] >= 0 ? ' · ' + best[i] + '/4' : '')
            }
          >
            <b>{i + 1}</b>
            <span>{title[s.lang]}</span>
            {best[i] >= 0 && <Check size={16} />}
          </button>
        ))}
        <button aria-pressed={rest} onClick={() => setRest(true)}>
          <Headphones />
          {t('Poilsis', 'Relax')}
        </button>
      </nav>
      {!rest && (
        <section className="lk-trip">
          <Journey lit={count} />
          <div className="lk-console">
            <div className="lk-top">
              <div className="lk-progress">
                <Star fill="currentColor" />
                {count}/4
              </div>
              <div role="status" className="lk-question">
                <h2>{heading}</h2>
                <p>{help}</p>
              </div>
              {final ? (
                <Waves className="lk-done" />
              ) : (
                <Notes puzzle={question} show={assisted || solved} step={step} />
              )}
            </div>
            {!final && (
              <div className="lk-options">
                {options.map((option, i) => (
                  <button
                    key={option}
                    disabled={!canAnswer}
                    className={
                      wrong === option ? 'missed' : solved && option === question.contour ? 'correct' : ''
                    }
                    onClick={() => answer(option)}
                  >
                    <kbd>{i + 1}</kbd>
                    <Path kind={option} long={level === 2} />
                    {contours[option][s.lang]}
                  </button>
                ))}
              </div>
            )}
            <div className="lk-actions">
              <button className="btn primary" disabled={playing || paused} onClick={action}>
                {muted ? (
                  <Volume2 />
                ) : solved ? (
                  <ArrowRight />
                ) : heard ? (
                  <RotateCcw />
                ) : (
                  <Play fill="currentColor" />
                )}
                {label}
              </button>
              {final ? (
                <button className="btn" onClick={() => reset(level)}>
                  <RotateCcw />
                  {t('Plaukti vėl', 'Play again')}
                </button>
              ) : (
                !solved &&
                heard &&
                !assisted && (
                  <button className="btn" disabled={!canAnswer} onClick={giveHint}>
                    <Lightbulb />
                    {t('Užuomina', 'Hint')}
                  </button>
                )
              )}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
