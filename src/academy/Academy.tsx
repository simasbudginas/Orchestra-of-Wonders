import { ReadyScene } from '../village/readiness'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ChartNoAxesCombined,
  Check,
  CircleHelp,
  ChevronRight,
  Home,
  LockKeyhole,
  Play,
  Trophy,
  Star,
  Volume2,
} from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { Fullscreen, SettingsButton, SoundButton } from '../Menu'
import { asset } from '../assets'
import { personal } from '../village/players'
import { formatDate, readBest, recordBest } from '../village/records'
import { activityKeys, bankRound, listeningInstruments, newSeries, notePoints } from './rounds'
import { instruments } from '../instruments'
import { read, save } from '../save'
import { initial, recordAttempt, noteName, noteColor, scale, type Book } from './notes'
import { AcademySound } from './sound'
import Garden from './Garden'
import Quiz from './Quiz'
import { lessonNames } from './lessons'
import Memory from './Memory'
import Finale from './Finale'
import type { ConcertKey } from './excerpts'
import './academy.css'

const activities = [
  ['Natų sodas', 'Note Garden', 'Pažink septynias natas', 'Meet the seven notes', 'spring'],
  ['Kas skamba?', 'What’s Playing?', 'Atpažink natą iš klausos', 'Identify a note by ear', 'king'],
  ['Pelytės fortepijonas', 'Mouse’s Piano', 'Skaityk natas penklinėje', 'Read and play a note', 'birthday'],
  [
    'Pagauk natą',
    'Catch a Note',
    'Grok, kol drugelis nenuskrido',
    'Play before the butterfly flies away',
    'night',
  ],
  ['Muzikinė atmintis', 'Musical Memory', 'Atkartok melodiją', 'Echo a short tune', 'fairy'],
  ['Mažasis koncertas', 'Little Concert', 'Grok kartu su orkestru', 'Play with the orchestra', 'joy'],
]
const scenes = ['', 'wish', 'bells', 'tell']
function Stars({ value }: { value: number }) {
  return (
    <span className="ak-stars" aria-label={value + ' / 3'}>
      {[1, 2, 3].map((i) => (
        <Star key={i} fill={i <= value ? '#ffcd45' : '#362e5c'} color={i <= value ? '#fff5b4' : '#aba1cd'} />
      ))}
    </span>
  )
}
function Badge({ i }: { i: number }) {
  return (
    <span
      className="ak-art"
      aria-hidden
      style={{
        backgroundImage: 'url(' + asset('/academy/cards.webp') + ')',
        backgroundPosition: [1, 50, 99][i % 3] + '% ' + (i < 3 ? 1 : 99) + '%',
      }}
    />
  )
}
function Progress({
  book,
  total,
  update,
}: {
  book: Book
  total: number
  update: (values: Partial<Book>) => void
}) {
  const { t, s } = useGame()
  const categories = [
    ['read', t('Penklinė', 'Reading')],
    ['ear', t('Klausa', 'Listening')],
    ['music', t('Melodijos', 'Melodies')],
  ] as const
  const rewards = [
    [
      'dress',
      t('Pelytės suknelė', 'Mouse’s dress'),
      [0, 3, 8, 15],
      [t('Rožinė', 'Rose'), t('Alyvinė', 'Lilac'), t('Žydra', 'Aqua'), t('Auksinė', 'Gold')],
    ],
    [
      'scene',
      t('Aplinka', 'Scenery'),
      [0, 4, 10, 18],
      [
        t('Pagal veiklą', 'By activity'),
        t('Norų šalis', 'Wishes'),
        t('Žiema', 'Winter'),
        t('Kalnai', 'Mountains'),
      ],
    ],
  ] as const
  const pitches = Array.from({ length: 12 }, (_, i) => 60 + i).filter(
    (n) => scale.includes(n) || categories.some(([k]) => book[k][n % 12]),
  )
  return (
    <section className="ak-panel ak-report">
      <h2>{t('Mano natos', 'My notes')}</h2>
      <p>
        {t(
          'Kiek kartų pavyko iš pirmo karto? Sunkesnes natas sutiksime dažniau.',
          'How often did you get it right on your first try? Tricky notes will come back more often.',
        )}
      </p>
      <div className="ak-table">
        <table>
          <thead>
            <tr>
              <th />
              {pitches.map((n) => (
                <th key={n} style={{ color: noteColor(n) }}>
                  {noteName(n, false, s.lang)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map(([k, label]) => (
              <tr key={k}>
                <th>{label}</th>
                {pitches.map((n) => {
                  const stat = book[k][n % 12]
                  return (
                    <td key={n} className={stat ? (stat.correct / stat.total >= 0.8 ? 'ok' : 'retry') : ''}>
                      {stat ? Math.round((stat.correct / stat.total) * 100) + '%' : '–'}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rewards.map(([key, label, thresholds, values]) => (
        <div key={key} className="ak-rewards">
          <h3>{label}</h3>
          {values.map((name, i) => (
            <button
              className={'btn' + (book[key] === i ? ' primary' : '')}
              key={i}
              disabled={thresholds[i] > total}
              aria-pressed={book[key] === i}
              onClick={() => update({ [key]: i })}
            >
              {thresholds[i] > total ? (
                <>
                  <LockKeyhole />
                  {thresholds[i]}★
                </>
              ) : book[key] === i ? (
                <Check />
              ) : null}
              {name}
            </button>
          ))}
        </div>
      ))}
      <p>
        {t(
          'Natų sode už žvaigždutes atsiveria nauji instrumentai.',
          'New instruments open up in the garden as you earn stars.',
        )}
      </p>
    </section>
  )
}

export default function Academy({
  home,
  blocked,
  lesson = -1,
  guided = false,
}: {
  lesson?: number
  guided?: boolean
  home?: () => void
  blocked: boolean
}) {
  const { t, s, open, set, musician, reward } = useGame()
  const [mode, show] = useState(lesson)
  const [level, setLevel] = useState(0)
  const [session, restart] = useState(0)
  const [result, finish] = useState<number>()
  const [series, setSeries] = useState(newSeries)
  const [points, setPoints] = useState(0)
  const [record, celebrate] = useState(false)
  const [timed, setTimed] = useState(!s.reduced)
  const [book, update] = useState(() => read(personal('academy', musician), initial))
  const [sound] = useState(() => new AcademySound())
  const [hidden, hide] = useState(document.hidden)
  const [failed, fail] = useState(false)
  const hub = mode === -1
  const progress = mode === 6
  const multi = mode > 0 && mode <= 4
  const muted = s.mute || !s.volume
  const paused = blocked || hidden
  const total = Object.values(book.stars).reduce((a, b) => a + b, 0)
  const best = (i: number, l: ConcertKey) => book.stars[i + '-' + l] ?? 0
  const name = hub
    ? t('Magiškoji natų akademija', 'Magical Note Academy')
    : progress
      ? t('Mano pažanga', 'My progress')
      : activities[mode][s.lang]
  const world = scenes[book.scene] || activities[mode]?.[4] || 'fairy'
  const levels = multi ? lessonNames(mode, s.lang) : []
  function unlock() {
    void sound
      .unlock()
      .then(() => fail(false))
      .catch(() => fail(true))
  }
  function go(i: number, l = 0) {
    sound.stop()
    if (i >= 0 && i < 6) unlock()
    if (i !== mode) setSeries(newSeries)
    else if (l !== level) setSeries({ ...series, streak: 0 })
    setPoints(0)
    celebrate(false)
    show(i)
    setLevel(l)
    restart((v) => v + 1)
    finish(undefined)
    window.scrollTo(0, 0)
  }
  function back() {
    if (hub || lesson !== -1) home?.()
    else go(-1)
  }
  useEffect(() => {
    save(personal('academy', musician), book)
  }, [book, musician])
  useEffect(() => {
    sound.options(s)
  }, [sound, s])
  useEffect(() => {
    if (s.reduced) setTimed(false)
  }, [s.reduced])
  useEffect(() => {
    if (paused) sound.stop()
  }, [sound, paused])
  useEffect(() => {
    function visibility() {
      hide(document.hidden)
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      sound.dispose()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [sound])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape' && !blocked) back()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function onAttempt(pitch: number, correct: boolean) {
    const kind = mode === 1 ? 'ear' : mode >= 4 ? 'music' : 'read'
    update((old) => ({ ...old, [kind]: recordAttempt(old[kind], pitch, correct) }))
  }
  function onSolve(unaided: boolean) {
    setPoints((value) => value + notePoints(level, unaided))
  }
  function onComplete(stars: number, lesson: ConcertKey = level) {
    const key = mode + '-' + lesson
    reward('academy', key, stars)
    update((old) => ({ ...old, stars: { ...old.stars, [key]: Math.max(stars, old.stars[key] || 0) } }))
    if (multi) {
      sound.stop()
      const next = bankRound(series, points, stars)
      setSeries(next)
      celebrate(recordBest(musician, activityKeys[mode], next.total, next.rounds))
      finish(stars)
      if (stars > 0) [60, 64, 67, 72].forEach((n, i) => sound.note(n, 25, 0.52, i * 0.135, s.effectsVolume))
      window.scrollTo(0, 0)
    }
  }
  const props = { sound, blocked: paused, onAttempt, onSolve, onComplete, level }
  const timbre = listeningInstruments[series.rounds % listeningInstruments.length]
  const personalBest = result !== undefined ? readBest(musician, activityKeys[mode]) : undefined
  const nextLevel = level < levels.length - 1
  const suggest = series.streak === 2 && nextLevel
  const score = series.total + (result === undefined ? points : 0)
  return (
    <ReadyScene picture={'/worlds/' + world + '.webp'} place="academy">
      <main className={'academy' + (hub ? ' ak-hub' : multi ? ' ak-series' : '')}>
        <div
          className="ak-scenery"
          style={{ backgroundImage: 'url(' + asset('/worlds/' + world + '.webp') + ')' }}
        />
        <header className="ak-head">
          <div className="row">
            {hub && !home ? (
              <IconButton title={t('English', 'Lietuvių')} onClick={() => set({ lang: s.lang ? 0 : 1 })}>
                {s.lang ? 'LT' : 'EN'}
              </IconButton>
            ) : (
              <IconButton
                title={
                  hub || lesson !== -1
                    ? t('Pagrindinis meniu', 'Main menu')
                    : t('Grįžti į akademiją', 'Back to academy')
                }
                onClick={back}
              >
                {hub ? <Home /> : <ArrowLeft />}
              </IconButton>
            )}
            {hub ? (
              <button
                aria-label={t('Pažanga', 'Progress') + ' ★ ' + total}
                className="btn ak-progress"
                onClick={() => go(6)}
              >
                <ChartNoAxesCombined />
                <span>{t('Pažanga', 'Progress')}</span> <b>★ {total}</b>
              </button>
            ) : multi ? (
              <strong className="ak-score ak-points" aria-label={t('Taškai', 'Points') + ' ' + score}>
                <Trophy size={17} /> {score}
              </strong>
            ) : (
              <strong className="ak-score">★ {total}</strong>
            )}
          </div>
          <h1>{name}</h1>
          <div className="row">
            <IconButton className="ak-help" title={t('Pagalba', 'Help')} onClick={() => open('help')}>
              <CircleHelp />
            </IconButton>
            <SoundButton />
            <Fullscreen />
            <SettingsButton />
          </div>
        </header>
        {multi && result === undefined && (
          <nav className="ak-levels" aria-label={t('Lygis', 'Level')}>
            {levels.map((text, i) => (
              <button
                key={i}
                title={text}
                aria-label={t('Lygis ', 'Level ') + (i + 1) + ' · ' + text}
                aria-pressed={level === i}
                disabled={level === i}
                onClick={() => go(mode, i)}
              >
                {i + 1}
                {!!best(mode, i) && <b>★</b>}
              </button>
            ))}
            <strong>
              {levels[level]} · {t('Ratas', 'Round')} {series.rounds + 1}
            </strong>
          </nav>
        )}
        {mode >= 0 && mode < 6 && (muted || failed) && (
          <button
            className="btn ak-audio"
            onClick={() => {
              set({ mute: false, volume: s.volume || 0.78 })
              unlock()
            }}
          >
            <Volume2 />
            {muted ? t('Įjungti garsą', 'Turn on sound') : t('Bandyti įjungti garsą iš naujo', 'Retry audio')}
          </button>
        )}
        <div className="ak-content" key={session}>
          {hub && (
            <div className="ak-grid">
              {activities.map((item, i) => {
                const count = Object.entries(book.stars)
                  .filter(([k]) => k.startsWith(i + '-'))
                  .reduce((a, [, v]) => a + v, 0)
                return (
                  <button key={i} className={'ak-card lesson-' + i} onClick={() => go(i)}>
                    <Badge i={i} />
                    <span className="ak-rank">{i + 1}</span>
                    {count > 0 && <span className="ak-earned">★ {count}</span>}
                    <span className="ak-caption">
                      <strong>{item[s.lang]}</strong>
                      <span>{item[s.lang + 2]}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          )}
          {progress && (
            <Progress book={book} total={total} update={(v) => update((old) => ({ ...old, ...v }))} />
          )}
          {mode === 0 && <Garden {...props} stars={total} onNext={() => (guided ? home?.() : go(1))} />}
          {result !== undefined ? (
            <section className="ak-won ak-panel" role="status">
              <div className="ak-medal">
                <Badge i={mode} />
              </div>
              <Stars value={result} />
              <h2>
                {record
                  ? t('Naujas rekordas!', 'New personal best!')
                  : result > 1
                    ? t('Puikiai pavyko!', 'Well played!')
                    : t('Pamoka baigta!', 'Lesson complete!')}
              </h2>
              <div className="ak-tally">
                <strong>
                  {t('Ratas', 'Round')} {series.rounds} · +{points}
                  <span>
                    {t('Iš viso', 'Total')} {series.total}
                  </span>
                </strong>
                {personalBest && (
                  <div>
                    <Trophy size={17} /> {t('Rekordas', 'Best')} {personalBest.score} ·{' '}
                    <time dateTime={personalBest.at}>{formatDate(personalBest.at, s.lang)}</time>
                  </div>
                )}
              </div>
              <p>
                {suggest
                  ? t('Du puikūs ratai! Išbandyk kitą lygį.', 'Two strong rounds! Try the next level.')
                  : mode === 4
                    ? t('Tavęs laukia naujos melodijos.', 'Fresh melodies await you.')
                    : mode === 1 && level !== 4
                      ? t('Toliau gros', 'Up next') + ' · ' + instruments[timbre].name[s.lang]
                      : t('Tęsk ir rink taškus!', 'Keep playing to grow your score!')}
              </p>
              <div className="row-center">
                <button className="btn primary" onClick={() => go(mode, level)}>
                  <Play size={18} fill="currentColor" />
                  {t('Kitas ratas', 'Next round')}
                </button>
                {nextLevel && (
                  <button className="btn" onClick={() => go(mode, level + 1)}>
                    {t('Kitas lygis', 'Next level')}
                    <ChevronRight />
                  </button>
                )}
                {guided && result > 0 ? (
                  <button className="btn" onClick={home}>
                    {t('Mano kelias', 'My journey')}
                  </button>
                ) : (
                  !nextLevel && (
                    <button className="btn" onClick={() => go(mode + 1)}>
                      {activities[mode + 1][s.lang]}
                    </button>
                  )
                )}
              </div>
            </section>
          ) : (
            <>
              {mode >= 1 && mode <= 3 && (
                <Quiz
                  {...props}
                  mode={mode}
                  timed={timed}
                  setTimed={setTimed}
                  timbre={timbre}
                  results={mode === 1 ? book.ear : book.read}
                  costume={book.dress}
                />
              )}
              {mode === 4 && <Memory {...props} timbre={timbre} replay={best(mode, level) > 0} />}
              {mode === 5 && (
                <Finale continuePath={guided ? home : undefined} {...props} best={(song) => best(5, song)} />
              )}
            </>
          )}
        </div>
      </main>
    </ReadyScene>
  )
}
