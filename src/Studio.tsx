import { lazy, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Hand,
  Minus,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Rotate3D,
  Sparkles,
  Plus,
  Turtle,
  Users,
  Undo2,
} from 'lucide-react'
import { SoundButton } from './Menu'
import { IconButton, modes, useGame } from './ui'
import { moves } from './ballet/score'
import { danceSongs, exercises, limit, prompts, readDance } from './ballet/dance'
import { Dancers, Miniature } from './ballet/Dancers'
import { useRecital } from './ballet/useRecital'
import type { Step } from './ballet/motion'
import { personal } from './village/players'
import { read, save } from './save'
import { asset } from './assets'
import './ballet/dance.css'

const Original = lazy(() => import('./ballet/Original'))

type Mode = 'practice' | 'recital' | 'family'

export default function Studio({ home, family = false }: { home: () => void; family?: boolean }) {
  const { s, t, musician } = useGame()
  const key = personal('dance', musician)
  const [original, switchView] = useState(false)
  const [plan, edit] = useState(() => readDance(read(key, {})))
  const [mode, setMode] = useState<Mode>(family ? 'family' : 'practice')
  const [step, choose] = useState<Step>(plan.steps[0] ?? 'port')
  const [reduced, still] = useState(s.reduced)
  const [demo, preview] = useState(true)
  const timeline = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Keep the new move visible when the sequence fills a narrow phone.
    const row = timeline.current
    if (row) row.scrollLeft = row.scrollWidth
  }, [plan.steps.length])
  const practice = mode === 'practice',
    together = mode === 'family'
  const song = danceSongs.find((song) => song.id === plan.song)!
  const sequence = useMemo(
    () => (practice ? [step, step] : together ? plan.steps.flatMap((s) => [s, s]) : plan.steps),
    [plan, step, practice, together],
  )
  const { status, start, pause, resume, reset, clock, hits, tap, loaded } = useRecital(song, sequence, mode)
  const playing = status === 'playing',
    finished = status === 'finished'
  const performing = playing || status === 'paused'
  const active = status !== 'edit' && status !== 'error'
  const current = performing ? sequence[clock.index] : step
  const next = sequence[clock.index + 1]
  function setPlan(steps: Step[], id = plan.song) {
    const value = { steps, song: id }
    edit(value)
    save(key, value)
  }
  function select(step: Step) {
    choose(step)
    preview(true)
    if (mode === 'recital' && plan.steps.length < limit) setPlan([...plan.steps, step])
  }
  function change(mode: Mode) {
    reset()
    setMode(mode)
    choose(plan.steps[0] || step)
    preview(mode === 'practice')
  }
  const action = practice
    ? t('Pagauk ritmą', 'Tap the beat')
    : together
      ? t('Šokime kartu', 'Dance together')
      : t('Pradėti šokį', 'Start recital')
  const title = practice ? t('Mokykis', 'Learn') : together ? t('Su šeima', 'Family') : t('Kurk', 'Create')
  const songPicker = (
    <label className="dance-music">
      <Music2 size={19} />
      <select
        value={song.id}
        onChange={(e) => setPlan(plan.steps, e.target.value)}
        aria-label={t('Muzikos ištrauka', 'Music excerpt')}
      >
        {danceSongs.map((song) => (
          <option key={song.id} value={song.id}>
            {song.title[s.lang]} · {song.bpm} BPM · {song.composer}
          </option>
        ))}
      </select>
    </label>
  )
  if (original) return <Original home={() => switchView(false)} />
  return (
    <main className={'paper-ballet' + (performing ? ' performing' : '')}>
      <header>
        <IconButton title={t('Grįžti', 'Back')} onClick={active ? reset : home}>
          <ArrowLeft />
        </IconButton>
        <h1>{modes[3][s.lang]}</h1>
        {!active && (
          <button
            className="btn"
            onClick={() => switchView(true)}
            title={t('3D spektaklis, pamokos ir spėlionė', '3D ballet, lessons and quiz')}
          >
            <Rotate3D />
            3D
          </button>
        )}
        <IconButton
          title={t('Rodyti pozas be animacijos', 'Show still poses')}
          className={reduced ? 'active' : ''}
          aria-pressed={reduced}
          onClick={() => still(!reduced)}
        >
          <Turtle />
        </IconButton>
        <SoundButton />
      </header>
      <section className="recital-stage">
        <img className="recital-backdrop" alt="" src={asset('/theatre.webp')} />
        <Dancers
          step={step}
          sequence={sequence}
          bpm={song.bpm}
          reduced={reduced}
          family={together}
          preview={!active && practice}
          recital={performing}
          moving={playing || (!active && practice && demo)}
          label={
            (together ? t('Trys pelytės', 'Three mice') : t('Pelytė', 'Dancing mouse')) +
            ' · ' +
            moves[current][0]
          }
        />
        <div className="recital-title">
          {!active && practice && !reduced && (
            <IconButton
              title={demo ? t('Sustabdyk judesį', 'Pause move') : t('Parodyk judesį', 'Show move')}
              onClick={() => preview(!demo)}
            >
              {demo ? <Pause /> : <Play />}
            </IconButton>
          )}
          <div>
            <b lang="fr">{moves[current][0]}</b>
            <span>{moves[current][1 + s.lang]}</span>
          </div>
        </div>
      </section>
      <section className="recital-page">
        {active ? (
          status === 'loading' ? (
            <div className="dance-message">
              <Music2 />
              <h2>{t('Ruošiame muziką…', 'Preparing music…')}</h2>
              <progress
                max={song.parts.length}
                value={loaded}
                aria-label={t('Paruoštos partijos', 'Parts ready')}
              />
              <button className="btn" onClick={reset}>
                {t('Atšaukti', 'Cancel')}
              </button>
            </div>
          ) : finished ? (
            <div className="dance-message" role="status">
              <Sparkles />
              <h2>{practice ? t('Ritmo pamoka', 'Rhythm lesson') : 'Bravo!'}</h2>
              <p>
                {practice
                  ? hits.size
                    ? t('Pataikei į ritmą', 'Beats in time') + ' · ' + hits.size + ' / ' + sequence.length * 8
                    : t('Spausk didelį mygtuką su kiekvienu dūžiu.', 'Tap the big button on each beat.')
                  : t('Judesiai', 'Moves') + ' · ' + plan.steps.length}
              </p>
              <button className="btn primary" onClick={start}>
                <RotateCcw />
                {t('Dar kartą', 'Replay')}
              </button>
              <button className="btn" onClick={() => change('recital')}>
                <Plus />
                {t('Kurk šokį', 'Create a dance')}
              </button>
            </div>
          ) : (
            <div className="dance-message">
              <small>
                {title} · {clock.index + 1} / {sequence.length}
              </small>
              <h2 aria-live="polite">
                {clock.countIn
                  ? t('Pasiruošk', 'Get ready') + ' · ' + clock.countIn
                  : practice
                    ? t('Paliesk kas dūžį', 'Tap on each beat')
                    : together
                      ? clock.index % 2 === 0
                        ? t('Stebėkite', 'Watch')
                        : t('Visi kartu!', 'All together!')
                      : moves[current][1 + s.lang]}
              </h2>
              <div className="recital-beats" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <b key={i} className={clock.beat % 8 === i ? 'current' : ''}>
                    {hits.has(clock.index * 8 + i) ? <Check /> : i + 1}
                  </b>
                ))}
              </div>
              {practice ? (
                <button
                  className="btn primary recital-tap"
                  disabled={!playing}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    tap()
                  }}
                  onClick={(e) => {
                    if (!e.detail) tap()
                  }}
                >
                  <Hand /> {t('Paliesk!', 'Tap!')} <span>{hits.size}</span>
                </button>
              ) : (
                <p>{prompts[current][s.lang]}</p>
              )}
              {!practice && (
                <small>
                  {next
                    ? t('Toliau', 'Next') + ' · ' + moves[next][1 + s.lang]
                    : t('Paskutinis judesys', 'Last move')}
                </small>
              )}
              <div className="recital-actions">
                <button className="btn" onClick={playing ? pause : resume}>
                  {playing ? <Pause /> : <Play />}
                  {playing ? t('Pauzė', 'Pause') : t('Tęsti', 'Resume')}
                </button>
                <IconButton title={t('Iš pradžių', 'Restart')} onClick={start}>
                  <RotateCcw />
                </IconButton>
                <IconButton title={t('Baigti šokį', 'Leave recital')} onClick={reset}>
                  <ArrowLeft />
                </IconButton>
              </div>
            </div>
          )
        ) : (
          <>
            <nav aria-label={t('Šokių pamokos', 'Dance lessons')} className="dance-modes">
              <button aria-pressed={practice} onClick={() => change('practice')}>
                <BookOpen />
                {t('Mokykis', 'Learn')}
              </button>
              <button aria-pressed={mode === 'recital'} onClick={() => change('recital')}>
                <Sparkles />
                {t('Kurk', 'Create')}
              </button>
              <button aria-pressed={together} onClick={() => change('family')}>
                <Users />
                {t('Su šeima', 'Family')}
              </button>
            </nav>
            {together ? (
              <div className="dance-family">
                <h2>{t('Judesio aidas', 'Dance echo')}</h2>
                <p>
                  {t(
                    'Atsistokite saugiu atstumu. Stebėkite vidurinę pelytę, tada visi pakartokite judesį.',
                    'Space yourselves apart. Watch the middle mouse, then repeat the move together.',
                  )}
                </p>
                <div>
                  {plan.steps.map((step, i) => (
                    <Miniature key={i} step={step} />
                  ))}
                </div>
                <button className="btn" onClick={() => change('recital')}>
                  {plan.steps.length ? t('Keisti judesius', 'Edit steps') : t('Pridėk judesį', 'Add a step')}{' '}
                  <ChevronRight />
                </button>
              </div>
            ) : (
              <>
                {practice ? (
                  <p role="status">{prompts[step][s.lang]}</p>
                ) : (
                  <div className="recital-plan">
                    <div className="recital-slots" ref={timeline}>
                      {plan.steps.map((move, i) => (
                        <button
                          key={i}
                          onClick={() => setPlan(plan.steps.filter((_, k) => k !== i))}
                          aria-label={t('Pašalinti', 'Remove') + ' ' + (i + 1) + ' · ' + moves[move][0]}
                        >
                          <Miniature step={move} />
                          <b aria-hidden>{i + 1}</b>
                          <Minus size={13} />
                        </button>
                      ))}
                      {plan.steps.length < limit && (
                        <span>
                          {plan.steps.length
                            ? plan.steps.length + ' / ' + limit
                            : t('Pasirink judesius', 'Choose moves')}
                        </span>
                      )}
                    </div>
                    <IconButton
                      title={t('Atšaukti paskutinį', 'Undo last step')}
                      disabled={!plan.steps.length}
                      onClick={() => setPlan(plan.steps.slice(0, -1))}
                    >
                      <Undo2 />
                    </IconButton>
                  </div>
                )}
                <div className="recital-steps">
                  {exercises.map((move) => (
                    <button
                      key={move}
                      aria-pressed={practice ? move === step : undefined}
                      onClick={() => select(move)}
                      disabled={mode === 'recital' && plan.steps.length === limit}
                      title={moves[move][1 + s.lang]}
                    >
                      <Miniature step={move} />
                      <span lang="fr">
                        {moves[move][0].replace('Battement tendu', 'Tendu').replace('Demi-plié', 'Plié')}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {status === 'error' && (
              <p role="alert">{t('Muzika nepasiekiama. Bandyk vėl.', 'Music unavailable. Try again.')}</p>
            )}
            <div className="recital-bottom">
              {songPicker}
              <button className="btn primary" disabled={!sequence.length} onClick={start}>
                <Play fill="currentColor" />
                {action}
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
