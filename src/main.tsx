import { lazy, Suspense, useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Music, RotateCcw } from 'lucide-react'
import { Game, type GameState, type Panel } from './ui'
import Karaoke from './Karaoke.tsx'
import { Menu } from './Menu'
import { Results, Selection, type SelectionState } from './Selection'
import { Settings, Achievements, Help } from './Options'
import { Profile, Catalog, Quiz } from './Learning'
import { defaultSettings, empty, read, save, record, scoreKey } from './save'
import { audio, songs } from './music'
import type { Result } from './rhythm'
import './style.css'
import './windows.css'

const academyOnly = import.meta.env.VITE_ACADEMY_ONLY === 'true'
const Academy = lazy(() => import('./academy/Academy'))
const Studio = lazy(() => import('./Studio'))
const Concert = lazy(() => import('./Concert'))
const RhythmGame = lazy(() => import('./RhythmGame'))
type Screen =
  | 'home'
  | 'studio'
  | 'academy'
  | 'karaoke'
  | 'select'
  | 'loading'
  | 'error'
  | 'concert'
  | 'rhythm'
  | 'results'

function Stars() {
  return (
    <div className="stars" aria-hidden>
      {Array.from({ length: 42 }, (_, i) => (
        <i
          key={i}
          style={{
            top: ((i * 17.82) % 97) + '%',
            left: ((i * 27.371) % 99) + '%',
            width: (i % 3) + 1,
            height: (i % 3) + 1,
            animationDelay: -(i % 10) + 's',
          }}
        />
      ))}
    </div>
  )
}

function App() {
  const [s, settings] = useState(() =>
    read('settings', { ...defaultSettings, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches }),
  )
  const [p, progress] = useState(() => read('progress', empty))
  const [view, change] = useState<Screen>(academyOnly ? 'academy' : 'home')
  const [panels, show] = useState<Panel[]>([])
  const [choice, select] = useState<SelectionState>({
    index: 0,
    id: songs[0].parts[0].id,
    difficulty: 0,
    rhythm: false,
  })
  const [practice, train] = useState(false)
  const [ready, setReady] = useState(0)
  const [result, finish] = useState<Result & { best: boolean }>()
  const run = useRef(0)
  const { rhythm, index, id, difficulty } = choice
  const song = songs[index]
  const panel = panels[panels.length - 1]
  const t = (lt: string, en: string) => (s.lang ? en : lt)
  const ctx: GameState = {
    s,
    p,
    t,
    set: (values) => settings((old) => ({ ...old, ...values })),
    update: (values) => progress((old) => ({ ...old, ...values })),
    open: (target) => show((old) => [...old, target]),
    close: () => show((old) => old.slice(0, -1)),
  }
  useEffect(() => {
    document.documentElement.lang = s.lang ? 'en' : 'lt'
    document.title = academyOnly
      ? t('Magiškoji natų akademija', 'Magical Note Academy')
      : t('Stebuklų orkestras', 'Orchestra of Wonders')
    save('settings', s)
    audio.volume(s.mute ? 0 : s.volume, s.mute ? 0 : s.effectsVolume)
  }, [s])
  useEffect(() => save('progress', p), [p])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && panel === undefined) {
        if (view === 'select' || view === 'karaoke' || view === 'studio') home()
        if (view === 'results' || view === 'error' || view === 'loading') back()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [view, panel])

  function leave(screen: Screen) {
    run.current++
    audio.stop()
    change(screen)
  }
  function home() {
    leave(academyOnly ? 'academy' : 'home')
  }
  function back() {
    leave('select')
  }
  function choose(rhythm: boolean) {
    void audio
      .unlock()
      .then(() => audio.chime())
      .catch(() => {})
    select({ ...choice, rhythm })
    change('select')
  }
  async function start(training = false) {
    train(training)
    const ticket = ++run.current
    setReady(0)
    change('loading')
    try {
      await Promise.all([
        audio.prepare(song, setReady),
        rhythm ? import('./RhythmGame') : import('./Concert'),
      ])
      if (ticket === run.current) change(rhythm ? 'rhythm' : 'concert')
    } catch (error) {
      console.error(error)
      if (ticket === run.current) change('error')
    }
  }
  function complete(score: Result) {
    if (practice) finish(undefined)
    else {
      const { best, scores } = record(p.scores, scoreKey(song.id, id, difficulty), score)
      ctx.update({ scores })
      finish({ ...score, best })
    }
    audio.chime()
    change('results')
  }
  const loading = (
    <div className="centered">
      <div className="sheet result" role="status">
        <Music className="loader" size={48} />
        <h2>{t('Ruošiama scena…', 'Preparing the stage…')}</h2>
        <progress max={song.parts.length} value={ready} aria-label={t('Įkeltos partijos', 'Loaded parts')} />
        <button className="btn" onClick={view === 'studio' || view === 'academy' ? home : back}>
          {t('Atšaukti', 'Cancel')}
        </button>
      </div>
    </div>
  )
  return (
    <Game.Provider value={ctx}>
      <div
        className={'app screen-' + view + (view === 'home' ? ' home' : '') + (s.reduced ? ' reduced' : '')}
      >
        {view === 'home' && s.effects && !s.reduced && <Stars />}
        {view === 'home' && (
          <Menu
            academy={() => change('academy')}
            choose={choose}
            karaoke={() => change('karaoke')}
            studio={() => change('studio')}
          />
        )}
        {view === 'select' && (
          <Selection overlay={!!panels.length} choice={choice} setChoice={select} home={home} start={start} />
        )}
        {view === 'loading' && loading}
        {view === 'error' && (
          <div className="centered">
            <div className="sheet result" role="alert">
              <h2>{t('Kūrinio įkelti nepavyko', 'Could not load the song')}</h2>
              <p>
                {t(
                  'Patikrink ryšį ir naršyklės garso leidimus.',
                  'Check your connection and browser audio permissions.',
                )}
              </p>
              <div className="row-center">
                <button className="btn" onClick={back}>
                  {t('Grįžti', 'Back')}
                </button>
                <button className="btn primary" onClick={() => start(practice)}>
                  <RotateCcw />
                  {t('Bandyti dar kartą', 'Retry')}
                </button>
              </div>
            </div>
          </div>
        )}
        <Suspense fallback={loading}>
          {view === 'academy' && <Academy home={academyOnly ? undefined : home} blocked={!!panels.length} />}
          {view === 'studio' && <Studio home={home} />}
          {view === 'karaoke' && <Karaoke home={home} />}
          {view === 'concert' && <Concert {...{ song, home, back }} overlay={!!panels.length} />}
          {view === 'rhythm' && (
            <RhythmGame
              {...{ song, id, difficulty, practice }}
              keys={s.keys[difficulty]}
              lang={s.lang}
              delay={s.delay}
              reduced={s.reduced}
              effects={s.effects}
              onExit={back}
              onEnd={complete}
            />
          )}
        </Suspense>
        {view === 'results' && (
          <Results choice={choice} result={result} replay={() => start()} back={back} home={home} />
        )}
        {panel === 'catalog' && <Catalog />}
        {panel === 'trophies' && <Achievements />}
        {panel === 'settings' && <Settings academy={view === 'academy'} />}
        {panel === 'help' && <Help academy={view === 'academy'} />}
        {panel === 'quiz' && <Quiz />}
        {typeof panel === 'number' && <Profile id={panel} />}
      </div>
    </Game.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
