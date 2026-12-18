import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Home,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  CloudSun,
  Compass,
  Flower2,
  Leaf,
  LayoutGrid,
  MoonStar,
  Music,
  Music2,
  Piano,
  ScrollText,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Trophy,
  UsersRound,
  Volume2,
} from 'lucide-react'
import { asset } from '../assets'
import { Fullscreen, Language, SettingsButton, SoundButton } from '../Menu'
import { read, save } from '../save'
import { IconButton, Modal, useGame } from '../ui'
import { noteName, scale } from '../academy/notes'
import { melody, pitches, tempo, secretId } from './secret'
import { AcademySound } from '../academy/sound'
import { locations, stops, tasks } from './destinations'
import { calendar, completed, quests, type Place, type Player } from './players'
import Avatar from './Avatar'
import Meadow from './Meadow'
import './world.css'

type Props = {
  player: Player & { stars: number }
  visit: (id: Place, pieceId?: string) => void
  front: () => void
  classic: () => void
  blocked: boolean
}
type Dialog = 'weather' | 'missions' | 'secret' | 'index'
const hiddenNotes = [
  [6.8, 16, 'Tarp medžių prie bibliotekos', 'Among the trees by the library'],
  [34, 15, 'Kairėje pilies pusėje', 'To the left of the castle'],
  [96, 12, 'Šalia eglučių', 'Beside the Christmas trees'],
  [26, 44, 'Prie malūno krioklio', 'At the waterfall by the mill'],
  [76.5, 50, 'Šalia teatro', 'Beside the theatre'],
  [29, 78, 'Po gluosniu', 'Under the willow'],
  [76.5, 76, 'Prie cirko palapinės', 'By the circus tent'],
] as const
const seasons = [
  { icon: Flower2, lt: 'Pavasaris', en: 'Spring' },
  { icon: Sun, lt: 'Vasara', en: 'Summer' },
  { icon: Leaf, lt: 'Ruduo', en: 'Autumn' },
  { icon: Snowflake, lt: 'Žiema', en: 'Winter' },
]
function clock() {
  const hour = new Date().getHours()
  return hour >= 20 || hour < 6
}
function startingWeather() {
  const choice = read('valley', { season: 1, time: 0, rain: false })
  return { ...choice, season: seasons[choice.season] ? choice.season : 1 }
}
const percent = (value: number) => value + '%'
export default function World({ player, visit, classic, front, blocked }: Props) {
  const { t, s, open, reward } = useGame()
  const [modal, show] = useState<Dialog>()
  const [weather, setWeather] = useState(startingWeather)
  const [today, setDay] = useState(() => calendar())
  const [evening, setEvening] = useState(clock)
  const [sounding, light] = useState<number>()
  const lights = useRef<number[]>([])
  const [pulse, setPulse] = useState<number>()
  const [hint, reveal] = useState<number>()
  const [canScroll, arrows] = useState({ left: false, right: false })
  const [sound] = useState(() => new AcademySound())
  const [toast, setToast] = useState(0)
  const lane = useRef<HTMLDivElement>(null)
  const timeout = useRef<number>(undefined)
  const night = weather.time === 0 ? evening : weather.time === 2
  const winter = weather.season === 3
  const picture = asset('/village/' + (winter ? 'snow' : night ? 'night' : 'valley') + '.webp')
  const done = completed(player, today)
  const solved = (i: number) => !!player.earned['note:' + i]
  const count = hiddenNotes.filter((_, i) => solved(i)).length
  const remaining = hiddenNotes.findIndex((_, i) => !solved(i))
  const frozen = !!modal || blocked
  function silence() {
    lights.current.forEach(clearTimeout)
    lights.current = []
    sound.stop()
    light(undefined)
  }
  function dismiss() {
    if (modal === 'secret') silence()
    show(undefined)
  }
  useEffect(() => {
    const id = window.setInterval(() => {
      setDay(calendar())
      setEvening(clock())
    }, 30000)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    const key = 'lastStars.' + player.id
    const { stars } = read(key, { stars: player.stars })
    save(key, { stars: player.stars })
    const delta = player.stars - stars
    setToast(delta)
    const id = window.setTimeout(() => setToast(0), 2800)
    return () => window.clearTimeout(id)
  }, [player.id, player.stars])
  useEffect(() => {
    save('valley', weather)
  }, [weather])
  useEffect(() => {
    sound.options(s)
  }, [sound, s])
  useEffect(
    () => () => {
      clearTimeout(timeout.current)
      lights.current.forEach(clearTimeout)
      sound.dispose()
    },
    [sound],
  )
  useEffect(() => {
    if (blocked) sound.stop()
  }, [blocked, sound])
  function track() {
    const el = lane.current!
    const left = el.scrollLeft > 4
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    arrows((old) => (old.left === left && old.right === right ? old : { left, right }))
  }
  function pan(x: number) {
    const el = lane.current!
    el.scrollTo({
      left: Math.max(0, (el.scrollWidth * x) / 100 - el.clientWidth / 2),
      behavior: s.reduced ? 'auto' : 'smooth',
    })
  }
  useLayoutEffect(() => {
    const el = lane.current!
    let width = 0
    function resize() {
      if (width !== el.scrollWidth) {
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
        width = el.scrollWidth
      }
      track()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    observer.observe(el.firstElementChild!)
    resize()
    return () => observer.disconnect()
  }, [])
  function play(key?: number) {
    silence()
    void sound.unlock().catch(() => {})
    const notes = key === undefined ? melody : [{ degree: key, pitch: pitches[key], beats: 1 }]
    let seconds = 0
    for (const { degree, pitch, beats } of notes) {
      const duration = (beats * 60) / tempo
      sound.note(pitch, 25, key === undefined ? duration : 0.7, seconds)
      if (modal === 'secret') lights.current.push(window.setTimeout(() => light(degree), 1000 * seconds))
      seconds += duration
    }
    if (modal === 'secret') lights.current.push(window.setTimeout(() => light(undefined), 1000 * seconds))
  }
  function discover(i: number) {
    if (frozen) return
    play(i)
    setPulse(i)
    if (i === hint) reveal(undefined)
    if (!solved(i)) {
      reward('note', String(i), 1)
      if (count === 6) show('secret')
    }
    clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setPulse(undefined), 1400)
  }
  const hiddenLabel = t('Paslėptos natos', 'Hidden notes')
  const missionLabel = t('Dienos užduotys', 'Daily quests')
  const title = t('Stebuklų orkestras', 'Orchestra of Wonders')
  const worldLabel = t('Metų laikai ir oras', 'Seasons and weather')
  const indexLabel = t('Visos vietos', 'All places')
  const ownerLabel = t('Muzikantai', 'Musicians')
  const season = seasons[weather.season]
  const WeatherIcon = weather.rain ? (winter ? Snowflake : CloudRain) : night ? MoonStar : season.icon
  return (
    <main className="valley" style={{ '--landscape': 'url(' + picture + ')' } as CSSProperties}>
      <header className="village-header">
        <div>
          <button
            className="village-person"
            title={ownerLabel}
            aria-label={ownerLabel + ' · ' + player.name + ' · ' + player.stars + ' ★'}
            onClick={() => open('musicians')}
          >
            <span className="village-portrait">
              <Avatar avatar={player.avatar} />
            </span>
            <span>
              <strong>{player.name}</strong>
              <b>
                <Star size={15} fill="currentColor" />
                {player.stars}
              </b>
            </span>
            <UsersRound />
          </button>
          <button
            className="village-daily"
            aria-label={missionLabel}
            title={missionLabel}
            onClick={() => show('missions')}
          >
            <ScrollText />
            <span>{t('Užduotys', 'Quests')}</span>
            <b>{done.length}/3</b>
          </button>
        </div>
        <h1>
          <Sparkles />
          <span>{title}</span>
          <Sparkles />
        </h1>
        <div>
          <IconButton title={worldLabel} onClick={() => show('weather')}>
            <WeatherIcon />
          </IconButton>
          <Language />
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      <section className="valley-frame" aria-label={t('Muzikos pasaulis', 'World of Music')}>
        <div className="valley-scroll" ref={lane} onScroll={track}>
          <div
            className={
              'valley-map season-' +
              weather.season +
              (night ? ' at-night' : '') +
              (weather.rain ? ' showers' : '')
            }
          >
            <div className="valley-terrain" />
            {s.effects && (
              <Meadow night={night} season={weather.season} rain={weather.rain} still={s.reduced || frozen} />
            )}
            {locations.map((id) => {
              const { x, y, name, icon: Icon, color, original } = stops[id]
              return (
                <button
                  key={id}
                  className={'village-pin' + (original === undefined ? '' : ' mode' + original)}
                  data-place={id}
                  style={{ left: percent(x), top: percent(y), '--tone': color } as CSSProperties}
                  onClick={() => visit(id)}
                >
                  <span>
                    <Icon />
                    <strong>{name[s.lang]}</strong>
                  </span>
                </button>
              )
            })}
            {hiddenNotes.map(([x, y], i) => (
              <button
                key={i}
                style={{ left: percent(x), top: percent(y), animationDelay: -i * 0.6 + 's' }}
                className={'village-note' + (solved(i) ? ' found' : '') + (i === hint ? ' marked' : '')}
                aria-label={solved(i) ? noteName(scale[i], false, s.lang) : hiddenLabel + ' ' + (i + 1)}
                onClick={() => discover(i)}
              >
                {i % 2 ? <Music /> : <Music2 />}
                {pulse === i && <b>{noteName(scale[i], false, s.lang)}</b>}
              </button>
            ))}
          </div>
        </div>
        {canScroll.left && (
          <IconButton
            className="village-turn left"
            title={t('Kairėn', 'Left')}
            onClick={() =>
              lane.current!.scrollBy({
                left: -lane.current!.clientWidth * 0.75,
                behavior: s.reduced ? 'auto' : 'smooth',
              })
            }
          >
            <ChevronLeft />
          </IconButton>
        )}
        {canScroll.right && (
          <IconButton
            className="village-turn right"
            title={t('Dešinėn', 'Right')}
            onClick={() =>
              lane.current!.scrollBy({
                left: lane.current!.clientWidth * 0.75,
                behavior: s.reduced ? 'auto' : 'smooth',
              })
            }
          >
            <ChevronRight />
          </IconButton>
        )}
        {toast > 0 && (
          <div className="village-toast" role="status">
            +{toast} ★
          </div>
        )}
      </section>
      <nav className="village-dock">
        <button onClick={() => show('index')}>
          <Compass />
          {indexLabel}
        </button>
        <button onClick={() => show('secret')}>
          <Music2 />
          {hiddenLabel}
          <b>{count}/7</b>
        </button>
        <button onClick={() => open('catalog')}>
          <BookOpen />
          {t('Instrumentai', 'Instruments')}
        </button>
        <button onClick={() => open('trophies')}>
          <Trophy />
          {t('Pasiekimai', 'Achievements')}
        </button>
        <button onClick={front}>
          <Home />
          {t('Pradžia', 'Home')}
        </button>
      </nav>
      {modal === 'index' && (
        <Modal wide title={indexLabel} onClose={dismiss}>
          <div className="village-index">
            {locations.map((id) => {
              const point = stops[id]
              return (
                <button key={id} onClick={() => visit(id)}>
                  <span
                    style={{
                      backgroundImage: 'url(' + picture + ')',
                      backgroundPosition:
                        percent(((point.x - 11) * 100) / 78) + ' ' + percent(((point.y - 24) * 100) / 74),
                    }}
                  />
                  {point.name[s.lang]}
                </button>
              )
            })}
            <button onClick={classic}>
              <LayoutGrid />
              {t('Klasikinis meniu', 'Classic menu')}
            </button>
          </div>
        </Modal>
      )}
      {modal === 'weather' && (
        <Modal title={worldLabel} onClose={dismiss}>
          <div className="weather-picker">
            <div className="village-seasons">
              {seasons.map(({ icon: Icon, lt, en }, i) => (
                <button
                  aria-pressed={i === weather.season}
                  key={i}
                  onClick={() => setWeather({ ...weather, season: i })}
                >
                  <Icon />
                  {t(lt, en)}
                </button>
              ))}
            </div>
            <div className="tabs">
              {[t('Pagal laikrodį', 'Local time'), t('Diena', 'Day'), t('Naktis', 'Night')].map(
                (label, i) => (
                  <button
                    key={i}
                    aria-pressed={weather.time === i}
                    onClick={() => setWeather({ ...weather, time: i })}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
            <div className="row-center">
              <button
                className={'btn' + (!weather.rain ? ' active' : '')}
                onClick={() => setWeather({ ...weather, rain: false })}
              >
                <CloudSun />
                {t('Giedra', 'Clear')}
              </button>
              <button
                className={'btn' + (weather.rain ? ' active' : '')}
                onClick={() => setWeather({ ...weather, rain: true })}
              >
                {winter ? <Snowflake /> : <CloudRain />}
                {winter ? t('Sniegas', 'Snow') : t('Lietus', 'Rain')}
              </button>
            </div>
            {!s.effects && (
              <p>
                {t(
                  'Kad matytum kritulius, nustatymuose įjunk vaizdo efektus.',
                  'Enable visual effects in Settings to see rain or snow.',
                )}
              </p>
            )}
            <button className="btn primary" onClick={dismiss}>
              <Check />
              {t('Grįžti į žemėlapį', 'Back to map')}
            </button>
          </div>
        </Modal>
      )}
      {modal === 'missions' && (
        <Modal title={missionLabel} onClose={dismiss}>
          <div className="village-quests">
            <p>
              {done.length === 3
                ? t(
                    'Užduotys įveiktos! Už jas gavai 3 papildomas žvaigždutes.',
                    'All done! You earned 3 extra stars.',
                  )
                : t(
                    'Įveik tris užduotis ir gauk 3 papildomas žvaigždutes. Rytoj lauks naujos užduotys.',
                    'Finish all three for 3 extra stars. Tomorrow brings new quests.',
                  )}
            </p>
            {quests(today).map((id) => {
              const spot = stops[id]
              return (
                <button key={id} onClick={() => visit(id)}>
                  <spot.icon />
                  <span>
                    <strong>{tasks[id][s.lang]}</strong>
                    {spot.name[s.lang]}
                  </span>
                  {done.includes(id) ? <Check /> : <ChevronRight />}
                </button>
              )
            })}
            <button className="btn primary" onClick={() => visit('cottage')}>
              <Star fill="currentColor" />
              {player.stars} · {t('Puošti namus', 'Decorate home')}
            </button>
          </div>
        </Modal>
      )}
      {modal === 'secret' && (
        <Modal title={hiddenLabel} onClose={dismiss}>
          <div className="village-quests">
            <p>
              {count === 7
                ? t(
                    'Suradai visas septynias natas! Pasiklausyk jų melodijos arba pagrok pats.',
                    'You found all seven notes! Listen to their melody or play them yourself.',
                  )
                : t(
                    'Žemėlapyje rask septynias auksines natas. Už kiekvieną gausi žvaigždutę. Surink visas ir išgirsi slaptą melodiją.',
                    'Find seven golden notes on the map. Each earns a star. Collect all seven for a secret tune.',
                  )}
            </p>
            <div className="secret-keys">
              {(remaining < 0 ? pitches : scale).map((pitch, i) => (
                <button
                  key={pitch}
                  className={sounding === i ? 'playing' : ''}
                  disabled={i < 7 && !solved(i)}
                  onClick={() => play(i)}
                >
                  {i === 7 ? 'DO↑' : solved(i) ? noteName(pitch, false, s.lang) : '?'}
                </button>
              ))}
            </div>
            {remaining < 0 ? (
              <>
                <button className="btn primary" onClick={() => play()}>
                  <Volume2 />
                  {t('Slapta melodija', 'Secret melody')}
                </button>
                <button className="btn" onClick={() => visit('composer', secretId)}>
                  <Piano />
                  {t('Keisti melodiją studijoje', 'Arrange in the studio')}
                </button>
              </>
            ) : (
              <>
                <p>{hiddenNotes[remaining][s.lang + 2]}</p>
                <button
                  className="btn primary"
                  onClick={() => {
                    dismiss()
                    reveal(remaining)
                    pan(hiddenNotes[remaining][0])
                  }}
                >
                  <Compass />
                  {t('Parodyk užuominą', 'Show a clue')}
                </button>
              </>
            )}
          </div>
        </Modal>
      )}
    </main>
  )
}
