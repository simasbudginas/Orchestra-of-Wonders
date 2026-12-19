import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  Circle,
  Diamond,
  Eye,
  ListMusic,
  Play,
  RotateCcw,
  Star,
  Trophy,
  UsersRound,
} from 'lucide-react'
import { audio, type Song } from './music'
import { asset } from './assets'
import { read, save } from './save'
import { IconButton, useGame } from './ui'
import { SettingsButton, SoundButton } from './Menu'
import { preloadArt, SceneLoading } from './village/readiness'
import {
  finishLesson,
  lessonSizes,
  lessonSlot,
  lessonTempos,
  practiceScore,
  sanitizePractice,
  type PracticeProgress,
  type Result,
} from './rhythm'

const RhythmGame = lazy(() => import('./RhythmGame'))
const signs = [Circle, Star, Diamond]
const colors = ['#52f8cf', '#ff84bc', '#ffd459']

type Props = {
  home: () => void
  full: () => void
  guided?: boolean
  overlay: boolean
}

export default function RhythmPractice({ home, full, guided, overlay }: Props) {
  const { s, t, musician, reward } = useGame()
  const key = 'practice.' + musician
  const [book, update] = useState(() => sanitizePractice(read(key, {})))
  const [session, run] = useState<{ song: Song; demo: boolean }>()
  const [status, setStatus] = useState<'waiting' | 'error' | 'ready'>('ready')
  const [result, show] = useState<Result>()
  const request = useRef(0)
  const slot = lessonSlot(book)
  const { step, tempo, turns } = book
  const count = turns ? book.teamTurns[slot] : book.rounds[slot]
  const laneNames = [
    t('Vienas takelis', 'One lane'),
    t('Du takeliai', 'Two lanes'),
    t('Trys takeliai', 'Three lanes'),
  ]
  const busy = status === 'waiting'
  const next = step < 2 ? { step: step + 1 } : tempo < 2 ? { tempo: tempo + 1 } : undefined
  const suggest = book.streak[slot] >= 2 && next && (!turns || count % 2 === 0)
  useEffect(() => {
    return () => {
      request.current++
      audio.stop()
    }
  }, [])
  useEffect(() => {
    // The setup header stays active while samples download. Opening the
    // settings dialog must not start a countdown behind it.
    if (overlay && busy) cancel()
  }, [overlay, busy])
  function persist(values: Partial<PracticeProgress>) {
    const next = { ...book, ...values }
    update(next)
    save(key, next)
  }
  function change(values: Partial<PracticeProgress>) {
    persist(values)
    show(undefined)
    setStatus('ready')
  }
  function cancel() {
    request.current++
    audio.stop()
    setStatus('ready')
  }
  async function begin(demo = false) {
    if (busy || overlay) return
    const ticket = ++request.current
    setStatus('waiting')
    const song = practiceScore(book)
    try {
      await Promise.all([audio.prepare(song), preloadArt('/rhythm.webp'), import('./RhythmGame')])
      if (ticket !== request.current) return
      setStatus('ready')
      run({ song, demo })
      show(undefined)
    } catch {
      if (ticket === request.current) setStatus('error')
    }
  }
  function finish(score: Result) {
    run(undefined)
    if (session?.demo) return
    show(score)
    persist(finishLesson(book, score))
    if (score.score > 0) reward('beat', 'lesson-' + step + '-' + tempo, Math.max(1, score.medal))
  }
  if (session)
    return (
      <Suspense fallback={<SceneLoading place="beat" />}>
        <RhythmGame
          song={session.song}
          id={session.song.parts[0].id}
          difficulty={0}
          keys={s.keys[0].slice(0, step + 1)}
          lang={s.lang}
          delay={s.delay}
          lesson={step}
          demo={session.demo}
          practice={false}
          reduced={s.reduced}
          effects={s.effects}
          onExit={() => run(undefined)}
          onEnd={finish}
        />
      </Suspense>
    )
  const explanation =
    step === 0
      ? t(
          'Kai skritulys palies liniją, spausk jo mygtuką.',
          'Tap the circle button when the circle touches the line.',
        )
      : t(
          'Kai ženklas palies liniją, spausk tokį pat ženklą.',
          'Tap the matching shape as it reaches the line.',
        )
  return (
    <main className="rp-school">
      <div className="select-bar">
        <IconButton title={t('Grįžti į meniu', 'Back to menu')} onClick={home}>
          <ArrowLeft />
        </IconButton>
        <h1>{t('Ritmo nuotykis', 'Rhythm adventure')}</h1>
        <div className="row">
          <SoundButton />
          <SettingsButton />
        </div>
      </div>
      <section className="sheet rp-panel">
        <div
          className="rp-cover"
          style={{
            backgroundImage:
              'linear-gradient(180deg,#12113438,#1e174680 52%,#1e163b),url(' + asset('/rhythm.webp') + ')',
          }}
        >
          <div className="rp-stats">
            <span>
              <Star fill="currentColor" />
              {book.points}
            </span>
            <span>
              <Trophy />
              {t('Rekordas', 'Best')} {book.best[slot]}/{lessonSizes[step] * 100}
            </span>
          </div>
          <div className="rp-cues" aria-hidden>
            {signs.slice(0, step + 1).map((Sign, i) => (
              <div key={i} style={{ color: colors[i] }}>
                <Sign fill="currentColor" />
                <kbd>{s.keys[0][i]}</kbd>
              </div>
            ))}
          </div>
          <h2>
            {result
              ? result.score === 0
                ? t('Pabandykime kartu!', 'Let’s try together!')
                : t('Tau pavyko!', 'Well played!') + ' +' + result.score
              : laneNames[step]}
          </h2>
        </div>
        <div className="rp-options">
          <p role="status">
            {result && result.accuracy < 70
              ? t(
                  'Palauk, kol mygtukas nušvis. Gali pažiūrėti pavyzdį.',
                  'Wait for the button to light up. You can watch the demo.',
                )
              : explanation}
          </p>
          <div className="rp-picker" role="group" aria-label={t('Takeliai', 'Lanes')}>
            {laneNames.map((name, i) => (
              <button
                key={i}
                disabled={busy}
                aria-pressed={i === step}
                aria-label={name}
                onClick={() => change({ step: i })}
              >
                {i + 1}
                {signs.slice(0, i + 1).map((Sign, j) => (
                  <Sign key={j} size={16} fill={colors[j]} />
                ))}
              </button>
            ))}
          </div>
          <div className="rp-picker" role="group" aria-label={t('Tempas', 'Tempo')}>
            {lessonTempos.map((bpm, i) => (
              <button
                key={bpm}
                disabled={busy}
                aria-pressed={i === tempo}
                onClick={() => change({ tempo: i })}
              >
                {bpm} <small>BPM</small>
              </button>
            ))}
          </div>
          <div className="rp-turn">
            <button aria-pressed={turns} disabled={busy} onClick={() => change({ turns: !turns })}>
              <UsersRound size={20} />
              {t('Paeiliui', 'Take turns')}
            </button>
            <strong>
              {turns
                ? t('Gros žaidėjas ', 'Next player ') + (1 + (count % 2))
                : t('Ratas ', 'Round ') + (count + 1)}{' '}
              · {lessonSizes[step]} ♪
            </strong>
          </div>
          {status === 'error' && (
            <p role="alert">
              {t('Nepavyko įkelti pamokos. Bandyk vėl.', 'Could not load the lesson. Please try again.')}
            </p>
          )}
          {busy ? (
            <div className="rp-actions" role="status">
              <span>{t('Ruošiame garsus…', 'Preparing sounds…')}</span>
              <button className="btn" onClick={cancel}>
                {t('Atšaukti', 'Cancel')}
              </button>
            </div>
          ) : (
            <div className="rp-actions">
              <button className="btn" onClick={() => begin(true)}>
                <Eye />
                {t('Pavyzdys', 'Demo')}
              </button>
              <button className="btn primary" onClick={() => begin()}>
                {result ? <RotateCcw /> : <Play fill="currentColor" />}
                {result ? (turns ? t('Kitas', 'Next') : t('Dar kartą', 'Again')) : t('Žaisti', 'Play')}
              </button>
            </div>
          )}
          {suggest && (
            <button className="rp-suggestion" disabled={busy} onClick={() => change(next)}>
              {t('Išbandyk', 'Try')} ·{' '}
              {next.step !== undefined ? laneNames[next.step] : lessonTempos[next.tempo!] + ' BPM'}
              <ChevronRight />
            </button>
          )}
          {guided && result && result.score > 0 && (
            <button className="rp-suggestion" onClick={home}>
              {t('Mano kelias', 'My journey')}
              <ChevronRight />
            </button>
          )}
        </div>
      </section>
      <button className="rp-full" onClick={full}>
        <ListMusic />
        {t('Visi kūriniai · 3–5 takeliai', 'All songs · 3–5 lanes')}
        <ChevronRight />
      </button>
    </main>
  )
}
