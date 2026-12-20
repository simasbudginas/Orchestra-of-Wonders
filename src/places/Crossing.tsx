import { useEffect, useState } from 'react'
import { ArrowRight, Check, Headphones, Lightbulb, Play, RotateCcw, Star, Volume2, Waves } from 'lucide-react'
import { useGame } from '../ui'
import { readBest, recordBest, formatDate } from '../village/records'
import { read, save } from '../save'
import { AcademySound } from '../academy/sound'
import { noteName } from '../academy/notes'
import useSequence from '../family/useSequence'
import {
  choices,
  contours,
  courses,
  crossings,
  variations,
  finishCrossing,
  sanitizeMoon,
  moonDeck,
  moonSeed,
  type Contour,
  type Puzzle,
} from './crossing'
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
  const [progress, record] = useState(() => sanitizeMoon(read(key, {})))
  const { level, variation, best, rounds, streak, points } = progress
  const [newBest, celebrate] = useState(false)
  const personal = readBest(musician, 'lake')
  const stage = level * variations.length + variation
  const [deck, deal] = useState(() => moonDeck(level, variation, rounds[stage], progress.seed))
  const [index, advance] = useState(progress.index)
  const [clean, score] = useState(progress.clean)
  const [assisted, hint] = useState(progress.assisted)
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

  function persist(values: Partial<typeof progress>) {
    const next = { ...progress, ...values }
    record(next)
    save(key, next)
  }
  function start(i: number) {
    stop()
    listen(false)
    solve(false)
    hint(false)
    miss(undefined)
    advance(i)
  }
  function reset(course: number, step = 0) {
    celebrate(false)
    const seed = moonSeed()
    persist({ level: course, variation: step, seed, index: 0, clean: 0, assisted: false })
    deal(moonDeck(course, step, rounds[course * variations.length + step], seed))
    score(0)
    start(0)
  }
  function hear(target: Puzzle, slow = false) {
    const { notes, instrument } = target
    const gap = slow ? 0.9 : variation === 2 ? 0.46 : 0.68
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
      giveHint()
      return
    }
    solve(true)
    miss(undefined)
    const correct = clean + Number(!assisted)
    const chain = assisted ? 0 : progress.chain + 1
    if (chain && recordBest(musician, 'lake', chain)) celebrate(true)
    score(correct)
    stop()
    if (index === crossings - 1) {
      persist({ ...finishCrossing(progress, correct), chain })
      onComplete('crossing-' + level + (variation ? '-' + variation : ''))
    } else {
      persist({ chain, index: index + 1, clean: correct, assisted: false })
    }
    // The piano cadence only plays after solving, never over the listening question.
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
        reset(level, variation)
        return
      }
      start(index + 1)
      hear(deck[index + 1])
    } else hear(question, assisted)
  }
  function giveHint() {
    persist({ assisted: true, chain: 0 })
    hint(true)
    hear(question, true)
  }
  useEffect(() => {
    if (paused) return
    function keypress(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.target instanceof HTMLSelectElement) return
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
  const nextLevel = variation === variations.length - 1 ? level + 1 : level
  const nextVariation = (variation + 1) % variations.length
  const suggest = streak[stage] === 2 && nextLevel < courses.length
  const label = muted
    ? t('Įjungti garsą', 'Turn on sound')
    : playing
      ? t('Klausykis…', 'Listen…')
      : final && continuePath
        ? t('Mano kelias', 'My journey')
        : final
          ? t('Plaukti toliau', 'Keep sailing')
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
                <select
                  aria-label={t('Pratimas', 'Exercise')}
                  value={variation}
                  onChange={(event) => reset(level, Number(event.currentTarget.value))}
                >
                  {variations.map((name, i) => (
                    <option key={i} value={i}>
                      {name[s.lang]}
                    </option>
                  ))}
                </select>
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
            {(final || solved || progress.chain > 0) && (
              <div className="lk-chain">
                <strong>
                  {t('Iš eilės', 'In a row')} · {progress.chain}
                </strong>
                {personal && (
                  <span>
                    {newBest ? t('Naujas rekordas!', 'New best!') : t('Rekordas', 'Best')} {personal.score}
                    {final && (
                      <>
                        {' '}
                        · <time dateTime={personal.at}>{formatDate(personal.at, s.lang)}</time>
                      </>
                    )}
                  </span>
                )}
              </div>
            )}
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
            {final && (
              <div className="lk-total">
                <Star fill="currentColor" />
                {t('Taškai', 'Points')} {points} · {t('Kelionės', 'Trips')}{' '}
                {rounds.reduce((sum, n) => sum + n, 0)}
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
                <>
                  {continuePath && (
                    <button className="btn" onClick={() => reset(level, variation)}>
                      <RotateCcw />
                      {t('Plaukti vėl', 'Play again')}
                    </button>
                  )}
                  {suggest && (
                    <button className="btn" onClick={() => reset(nextLevel, nextVariation)}>
                      <Star />
                      {t('Išbandyk', 'Try')} ·{' '}
                      {nextLevel === level ? variations[nextVariation][s.lang] : courses[nextLevel][s.lang]}
                    </button>
                  )}
                </>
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
