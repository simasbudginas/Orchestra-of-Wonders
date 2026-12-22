import { lazy, Suspense, useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Music, RotateCcw } from 'lucide-react'
import { Game, type GameState, type Panel } from './ui'
import Karaoke from './Karaoke.tsx'
import { Menu } from './Menu'
import Start from './village/Start'
import { journey, route, type Entry } from './village/path'
import { useTravel, type Destination } from './village/history'
import Navigation from './village/Navigation'
import { ReadyScene, SceneLoading, mapArt, sceneArt, preloadArt } from './village/readiness'
import World from './village/World'
import Profiles from './village/Profiles'
import {
  award,
  calendar,
  firstVisit,
  playerWeather,
  loadRoster,
  newPlayer,
  starCount,
  personal,
  type Place,
  type Award,
} from './village/players'
import { Results, Selection, type SelectionState } from './Selection'
import { Settings, Achievements, Help } from './Options'
import { Profile, Catalog, Quiz, SoundLesson } from './Learning'
import { defaultSettings, empty, read, save, record, scoreKey } from './save'
import { audio, songs } from './music'
import {
  addRound,
  keepRun,
  nextStop,
  sanitizePractice,
  type RhythmRun,
  type Result,
  type TourResult,
  type TourStop,
} from './rhythm'
import { recordBest } from './village/records'
import './style.css'
import './windows.css'

const academyOnly = import.meta.env.VITE_ACADEMY_ONLY === 'true'
const composerOnly = import.meta.env.VITE_COMPOSER_ONLY === 'true'
const karaokeOnly = import.meta.env.VITE_KARAOKE_ONLY === 'true'
const initialView = karaokeOnly ? 'karaoke' : academyOnly ? 'academy' : composerOnly ? 'composer' : 'home'
const Family = lazy(() => import('./family/Family'))
const Composer = lazy(() => import('./composer/Composer'))
const Cottage = lazy(() => import('./cottage/Cottage'))
const Places = lazy(() => import('./places/Places'))
const Academy = lazy(() => import('./academy/Academy'))
const Conduct = lazy(() => import('./places/Conduct'))
const Trail = lazy(() => import('./trail/Trail'))
const Studio = lazy(() => import('./Studio'))
const Concert = lazy(() => import('./Concert'))
const RhythmGame = lazy(() => import('./RhythmGame'))
type Screen = Destination | 'loading' | 'error' | 'concert' | 'rhythm' | 'results'
const temporary = ['loading', 'error', 'concert', 'rhythm', 'results']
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
    read('settings', {
      ...defaultSettings,
      // Reduce shadows and GPU memory on small touch screens. A saved
      // preference always wins and the other presets remain available.
      quality: matchMedia('(pointer:coarse) and (max-width: 930px)').matches
        ? (0 as const)
        : defaultSettings.quality,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    }),
  )
  const [roster, setRoster] = useState(loadRoster)
  const [welcome, showWelcome] = useState(initialView === 'home')
  const [fresh, setFresh] = useState(() => firstVisit(roster))
  const { active } = roster
  const [loadId, loadPiece] = useState<string>()
  const [p, progress] = useState(() => read(personal('progress', active), empty))
  const startOnMap = initialView === 'home' && new URLSearchParams(location.search).has('map')
  const [view, change] = useState<Screen>(startOnMap ? 'map' : initialView)
  const [fromMap, setOrigin] = useState(startOnMap)
  const [category, chooseCategory] = useState(-1)
  const [entry, setEntry] = useState<Entry>()
  const [guided, guide] = useState(false)
  const anonymous = !roster.players.find((p) => p.id === active)?.name
  const [panels, show] = useState<Panel[]>([])
  const [choice, select] = useState<SelectionState>({
    index: 0,
    id: songs[0].parts[0].id,
    difficulty: 0,
    rhythm: false,
  })
  const [practice, train] = useState(false)
  const [ready, setReady] = useState(0)
  const [result, finish] = useState<TourResult>()
  const [carry, resume] = useState<RhythmRun>()
  const run = useRef(0)
  const { rhythm, index, id, difficulty } = choice
  const song = songs[index]
  const panel = panels[panels.length - 1]
  const t = (lt: string, en: string) => (s.lang ? en : lt)
  const players = roster.players.map((p) => ({
    ...p,
    name: p.name || t('Muzikantas', 'Musician'),
    stars: starCount(p),
  }))
  const player = players.find((p) => p.id === active)!
  const standalone = initialView !== 'home'
  const inPerformance = temporary.includes(view)
  const previous = useTravel(
    {
      view: inPerformance ? 'select' : (view as Destination),
      entry,
      category,
      guided,
      fromMap,
      choice,
      loadId,
    },
    (page) => {
      show([])
      setEntry(page.entry)
      setOrigin(page.fromMap)
      chooseCategory(page.category)
      guide(page.guided)
      select(page.choice)
      loadPiece(page.loadId)
      leave(page.view)
    },
    !standalone && !welcome,
    active,
  )
  const dock = !standalone && view !== 'home' && view !== 'map'
  const step = route.findIndex((item) => item.entry === entry)
  const path = journey(player)
  const place = (view === 'cottage' || view in sceneArt ? view : undefined) as Place | undefined
  function reward(place: Award, key: string, stars = 3, ids = [active]) {
    const day = new Date()
    setRoster((old) => ({
      ...old,
      players: old.players.map((p) => (ids.includes(p.id) ? award(p, place, key, stars, calendar(day)) : p)),
    }))
  }
  function switchProfile(id: string) {
    showWelcome(false)
    setFresh(false)
    if (welcome || id !== active) progress(read(personal('progress', id), empty))
    if (id !== active) {
      setRoster((old) => ({ ...old, active: id }))
      select({ index: 0, id: songs[0].parts[0].id, difficulty: 0, rhythm: false })
      loadPiece(undefined)
      finish(undefined)
      resume(undefined)
      train(false)
      if (!welcome) {
        if (view === 'map') showMap()
        else if (view === 'cottage') {
          guide(false)
          setEntry(undefined)
        } else front()
      }
    }
    show([])
  }
  function editProfile(name: string, avatar: number, id?: string) {
    const key = id || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9)
    setRoster((old) => ({
      ...old,
      players: id
        ? old.players.map((p) => (p.id === id ? { ...p, name, avatar } : p))
        : [...old.players, newPlayer(key, name, avatar)],
    }))
    if (id && !welcome) show([])
    else switchProfile(key)
  }
  const ctx: GameState = {
    musician: active,
    conduct: (id, family = false) => launch({ place: 'library', conduct: id, solo: !family }),
    player,
    reward,
    s,
    p,
    t,
    set: (values) => settings((old) => ({ ...old, ...values })),
    update: (values) => {
      progress((old) => ({ ...old, ...values }))
      if (values.quiz) reward('quiz', 'instruments', 2)
    },
    open: (target) => show((old) => [...old, target]),
    close: () => show((old) => old.slice(0, -1)),
  }
  useEffect(() => {
    document.documentElement.lang = s.lang ? 'en' : 'lt'
    document.title = karaokeOnly
      ? t('Kalėdinė karaokė', 'Christmas Karaoke')
      : academyOnly
        ? t('Magiškoji natų akademija', 'Magical Note Academy')
        : composerOnly
          ? t('Kompozitoriaus studija', 'Composer’s Studio')
          : t('Stebuklų orkestras', 'Orchestra of Wonders')
    save('settings', s)
    audio.volume(s.mute ? 0 : s.volume, s.mute ? 0 : s.effectsVolume)
  }, [s])
  useEffect(() => {
    if (!welcome) save(personal('progress', active), p)
  }, [welcome, p, active])
  const synchronized = useRef<typeof roster>(undefined)
  useEffect(() => {
    if (!welcome && roster !== synchronized.current) save('musicians', roster)
  }, [welcome, roster])
  useEffect(() => {
    // Two tabs may host different players. Keep the roster current without
    // switching the player in this tab or bouncing writes between tabs.
    function sync(event: StorageEvent) {
      if (event.key !== 'wonders.v1.musicians' || !event.newValue) return
      const next = loadRoster()
      if (next.players.some((p) => p.id === active)) next.active = active
      else if (!welcome) return
      synchronized.current = next
      setFresh(false)
      setRoster(next)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [active, welcome])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view, active, welcome])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (
        !welcome &&
        e.key === 'Escape' &&
        !e.defaultPrevented &&
        panel === undefined &&
        !document.querySelector('dialog[open]')
      ) {
        if (view === 'map' && !document.querySelector('dialog[open]')) front()
        if (
          view === 'trail' ||
          view === 'conduct' ||
          view === 'classic' ||
          view === 'select' ||
          view === 'karaoke' ||
          view === 'studio'
        )
          home()
        if (view === 'results' || view === 'error' || view === 'loading') back()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [view, panel, fromMap, welcome])

  function leave(screen: Screen) {
    run.current++
    audio.stop()
    change(screen)
  }
  function home() {
    guide(false)
    setEntry(undefined)
    leave(fromMap ? 'map' : initialView)
  }
  function launch(target: Entry, guided = false) {
    setOrigin(false)
    setEntry(target)
    guide(guided)
    if (target.conduct) leave('conduct')
    else visit(target.place)
  }
  function showMap() {
    show([])
    guide(false)
    setEntry(undefined)
    setOrigin(true)
    leave('map')
  }
  function front() {
    show([])
    guide(false)
    setEntry(undefined)
    setOrigin(false)
    chooseCategory(-1)
    leave('home')
  }
  function visit(place: Place, pieceId?: string) {
    if (place === 'orchestra' || place === 'beat') choose(place === 'beat')
    else {
      loadPiece(pieceId)
      leave(place)
    }
  }
  function back() {
    leave('select')
  }
  function choose(rhythm: boolean) {
    void audio
      .unlock()
      .then(() => audio.chime())
      .catch(() => {})
    select({ ...choice, rhythm, full: false })
    change('select')
  }
  function continueTour(stop: TourStop, prior?: RhythmRun) {
    return start(false, { ...stop, full: true, rhythm: true }, prior)
  }
  async function start(training = false, target = choice, prior?: RhythmRun) {
    const song = songs[target.index]
    const rhythm = target.rhythm
    select(target)
    resume(prior)
    train(training)
    const ticket = ++run.current
    setReady(0)
    change('loading')
    try {
      await Promise.all([
        audio.prepare(song, setReady),
        preloadArt(rhythm ? '/rhythm.webp' : '/worlds/' + song.id + '.webp'),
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
      if (score.accuracy > 0) reward('beat', scoreKey(song.id, id, difficulty), Math.max(1, score.medal))
      const run = addRound(carry, score)
      const next = nextStop(songs, choice, run.rounds)
      const newRecord = recordBest(active, 'rhythm', run.points, run.rounds)
      const slot = 'practice.' + active
      const book = sanitizePractice(read(slot, {}))
      const tour = keepRun(score)
        ? { ...run, song: songs[next.index].id, id: next.id, difficulty: next.difficulty }
        : undefined
      save(slot, { ...book, tour })
      finish({ ...score, best, newRecord, run, next })
    }
    audio.chime()
    change('results')
  }
  const profiles = (
    <Profiles
      key={fresh ? 'first' : 'players'}
      roster={roster}
      startup={welcome}
      fresh={welcome && fresh}
      added={(player) => {
        setRoster((old) => ({ ...old, players: welcome && fresh ? [player] : [...old.players, player] }))
        switchProfile(player.id)
      }}
      players={players}
      choose={switchProfile}
      edit={editProfile}
    />
  )
  if (welcome)
    return (
      <Game.Provider value={ctx}>
        <div className={'app home profile-gate' + (s.reduced ? ' reduced' : '')}>
          {s.effects && !s.reduced && <Stars />}
          {profiles}
        </div>
      </Game.Provider>
    )

  const loading = (
    <div className="centered">
      <div className="sheet result" role="status">
        <Music className="loader" size={48} />
        <h2>{t('Ruošiama scena…', 'Preparing the stage…')}</h2>
        <progress max={song.parts.length} value={ready} aria-label={t('Įkeltos partijos', 'Loaded parts')} />
        <button
          className="btn"
          onClick={view === 'loading' || view === 'concert' || view === 'rhythm' ? back : home}
        >
          {t('Atšaukti', 'Cancel')}
        </button>
      </div>
    </div>
  )
  return (
    <Game.Provider value={ctx}>
      <div
        key={active}
        className={
          'app screen-' +
          view +
          (view === 'home' || view === 'map' || view === 'classic' ? ' home' : '') +
          (s.reduced ? ' reduced' : '') +
          (dock ? ' has-dock' : '')
        }
      >
        {view === 'home' && (
          <Start
            key={active}
            anonymous={anonymous}
            player={player}
            map={showMap}
            launch={launch}
            category={category}
            choose={chooseCategory}
            blocked={!!panels.length}
          />
        )}
        {view === 'map' && (
          <ReadyScene exit={front} picture={mapArt(playerWeather(active))}>
            <World
              front={front}
              key={active}
              player={player}
              visit={visit}
              dollhouse={() => {
                setEntry({ place: 'cottage', dollhouse: true })
                visit('cottage')
              }}
              classic={() => change('classic')}
              blocked={!!panels.length}
            />
          </ReadyScene>
        )}
        {view === 'classic' && s.effects && !s.reduced && <Stars />}
        {view === 'classic' && (
          <Menu
            world={home}
            academy={() => change('academy')}
            choose={choose}
            karaoke={() => change('karaoke')}
            studio={() => change('studio')}
          />
        )}
        {view === 'select' && (
          <Selection
            guided={guided}
            overlay={!!panels.length}
            choice={choice}
            setChoice={select}
            home={home}
            start={start}
            continueTour={continueTour}
          />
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
                <button className="btn primary" onClick={() => start(practice, choice, carry)}>
                  <RotateCcw />
                  {t('Bandyti dar kartą', 'Retry')}
                </button>
              </div>
            </div>
          </div>
        )}
        <Suspense fallback={<SceneLoading place={place} />}>
          <ReadyScene
            place={place}
            picture={view === 'conduct' ? '/worlds/' + entry!.conduct + '.webp' : place && sceneArt[place]}
          >
            {view === 'conduct' && <Conduct id={entry!.conduct!} family={entry?.solo === false} />}
            {view === 'trail' && (
              <Trail room={(discovery: string) => launch({ place: 'cottage', discovery })} />
            )}
            {view === 'composer' && (
              <Composer
                home={composerOnly ? undefined : home}
                playerId={active}
                loadId={loadId}
                blocked={!!panels.length}
                onSave={() => reward('composer', 'piece')}
              />
            )}
            {view === 'family' && (
              <Family
                dance={() => launch({ place: 'studio', solo: false })}
                initialGame={entry?.game}
                initialSolo={entry?.solo}
                continuePath={guided ? home : undefined}
                home={home}
                playerId={active}
                players={players}
                blocked={!!panels.length}
                onComplete={(ids, game) => reward('family', game, 3, ids)}
              />
            )}
            {view === 'cottage' && (
              <Cottage
                discovery={entry?.discovery}
                dollhouse={entry?.dollhouse}
                key={active}
                home={home}
                player={player}
                profiles={() => ctx.open('musicians')}
                compose={(id) => visit('composer', id)}
                listen={() => visit('lake')}
                blocked={!!panels.length}
              />
            )}
            {(view === 'workshop' || view === 'library' || view === 'lake') && (
              <Places
                libraryTab={entry?.libraryTab}
                continuePath={guided ? home : undefined}
                home={home}
                place={view}
                blocked={!!panels.length}
                onComplete={(task = 'visit') => reward(view, task)}
              />
            )}
            {view === 'academy' && (
              <Academy
                lesson={entry?.lesson}
                guided={guided}
                home={academyOnly ? undefined : home}
                blocked={!!panels.length}
              />
            )}
            {view === 'studio' && <Studio home={home} family={entry?.solo === false} />}
            {view === 'karaoke' && <Karaoke home={karaokeOnly ? undefined : home} />}
            {view === 'concert' && <Concert {...{ song, home, back }} overlay={!!panels.length} />}
            {view === 'rhythm' && (
              <RhythmGame
                {...{ song, id, difficulty, practice }}
                blocked={!!panels.length}
                keys={s.keys[difficulty]}
                lang={s.lang}
                delay={s.delay}
                reduced={s.reduced}
                effects={s.effects}
                onExit={back}
                onEnd={complete}
              />
            )}
          </ReadyScene>
        </Suspense>
        {dock && (
          <Navigation
            home={front}
            map={showMap}
            back={inPerformance ? back : () => previous(home)}
            next={
              guided && step >= 0 && path.done[step]
                ? () => (path.next < 0 ? front() : launch(path.current.entry, true))
                : undefined
            }
          />
        )}
        {view === 'results' && (
          <Results
            choice={choice}
            result={result}
            replay={() => start()}
            continueTour={continueTour}
            back={back}
            home={home}
          />
        )}
        {panel === 'musicians' && profiles}
        {(panel === 'guitar' || panel === 'voice') && <SoundLesson mode={panel} />}
        {panel === 'catalog' && <Catalog />}
        {panel === 'trophies' && (
          <Achievements
            player={player}
            play={(target) => {
              if (target === 'quiz') show(['quiz'])
              else {
                show([])
                launch(target)
              }
            }}
          />
        )}
        {panel === 'settings' && <Settings academy={view === 'academy' || composerOnly} />}
        {panel === 'help' && <Help academy={view === 'academy'} />}
        {panel === 'quiz' && <Quiz />}
        {typeof panel === 'number' && <Profile id={panel} />}
      </div>
    </Game.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
