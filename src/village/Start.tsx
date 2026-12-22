import { storyCount } from '../places/storyCount'
import { useState, useEffect, type CSSProperties } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Map,
  Medal,
  Play,
  Route,
  Star,
  Trophy,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { asset } from '../assets'
import { IconButton, Modal, useGame } from '../ui'
import { Language, SettingsButton, SoundButton } from '../Menu'
import { encoreChoices, journey, route, type Entry } from './path'
import type { Player } from './players'
import Avatar from './Avatar'
import Guide from './Guide'
import { preloadArt, sceneArt } from './readiness'
import { Guitar, MicVocal, Footprints, Drum, MoonStar, Music, Waves } from 'lucide-react'
import './start.css'

type Item = { title: readonly [string, string]; entry: Entry; art: number | string }
const groups: { name: [string, string]; items: Item[] }[] = [
  {
    name: ['Žaisk', 'Play'],
    items: [
      route[8],
      route[3],
      {
        title: ['Atspėk kūrinį', 'Name that tune'],
        entry: { place: 'family', game: 'guess', solo: true },
        art: 'worlds/tell',
      },
      {
        title: ['Melodijų aidas', 'Melody echo'],
        entry: { place: 'family', game: 'melody', solo: true },
        art: 2,
      },
      {
        title: ['Surask klaidą', 'Find the mistake'],
        entry: { place: 'family', game: 'mistake', solo: true },
        art: 4,
      },
      { title: ['Ritmo nuotykis', 'Rhythm adventure'], entry: { place: 'beat' }, art: 'rhythm' },
      route[1],
    ],
  },
  {
    name: ['Mokykis', 'Learn'],
    items: [
      { title: ['Natų akademija', 'Note Academy'], entry: { place: 'academy' }, art: 0 },
      route[2],
      route[5],
      { title: ['Pelytės fortepijonas', 'Mouse’s piano'], entry: { place: 'academy', lesson: 2 }, art: 2 },
      { title: ['Pagauk natą', 'Catch a note'], entry: { place: 'academy', lesson: 3 }, art: 'worlds/fairy' },
      route[4],
    ],
  },
  {
    name: ['Kurk', 'Create'],
    items: [
      {
        title: ['Kompozitoriaus studija', 'Composer’s studio'],
        entry: { place: 'composer' },
        art: 'worlds/joy',
      },
      route[6],
      { title: ['Muzikanto namai', 'Musician’s home'], entry: { place: 'cottage' }, art: 'rooms/0' },
    ],
  },
  {
    name: ['Scena', 'Stage'],
    items: [
      { title: ['Magiškasis orkestras', 'Magical orchestra'], entry: { place: 'orchestra' }, art: 'fox' },
      route[7],
      { title: ['Diriguok', 'Conduct'], entry: { place: 'library', conduct: 'joy' }, art: 'worlds/joy' },
      { title: ['Kalėdinė karaokė', 'Christmas karaoke'], entry: { place: 'karaoke' }, art: 'carol' },
      { title: ['Šokių studija', 'Dance Studio'], entry: { place: 'studio' }, art: 'dancer' },
    ],
  },
]
const tiles = [
  { name: ['Vienam', 'Solo'], image: 2, icon: UserRound, color: '#077f89' },
  { name: ['Su šeima', 'Together'], image: 'fox', icon: UsersRound, color: '#a73e55' },
  { name: ['Istorijos', 'Stories'], image: 4, icon: BookOpen, color: '#6542ab' },
  { name: ['Žemėlapis', 'Map'], image: 'village/valley', icon: Map, color: '#33753e' },
]
const featured = [
  { icon: Footprints, entry: route[8].entry, name: route[8].title },
  { icon: MoonStar, entry: route[1].entry, name: route[1].title },
  { icon: Drum, entry: route[9].entry, name: route[9].title },
  { icon: Waves, entry: { place: 'family', game: 'rhythm' }, name: ['Ritmas dviese', 'Rhythm for two'] },
  { icon: Music, entry: { place: 'studio', solo: false }, name: ['Šokime kartu', 'Dance together'] },
] as const
function artStyle(id: number | string): CSSProperties {
  if (typeof id === 'string' && ['fox', 'rabbit', 'carol', 'dancer', 'village/valley'].includes(id))
    id = 'quick/' + id.split('/').pop()
  return typeof id === 'string'
    ? { backgroundImage: 'url(' + asset('/' + id + '.webp') + ')' }
    : {
        backgroundImage: 'url(' + asset('/quick/cards.webp') + ')',
        backgroundSize: '303% auto',
        backgroundPosition: [0, 50, 100][id % 3] + '% ' + (id < 3 ? '1%' : '99%'),
      }
}
type Props = {
  player: Player & { stars: number }
  anonymous: boolean
  blocked: boolean
  launch: (entry: Entry, guided?: boolean) => void
  map: () => void
  category: number
  choose: (n: number) => void
}
export default function Start({ player, anonymous, launch, map, blocked, category, choose }: Props) {
  const { s, t, open } = useGame()
  const [path, show] = useState(false)
  const { current: lesson, done, count, next } = journey(player)
  const [offset, suggest] = useState(0)
  const ideas = next === -1 ? encoreChoices(player) : []
  const current = ideas.length ? ideas[offset % ideas.length] : lesson
  const heard = Object.keys(player.earned).filter(
    (k) => k.startsWith('library:story-') && player.earned[k] > 0,
  ).length
  const mysteries = heard >= storyCount && current.voice === 'story' && next === -1
  const group = groups[category]
  const lang = s.lang
  const trail = t('Mano kelias', 'My journey')
  useEffect(() => {
    // Defer a single next scene until the shell has settled. Respect
    // metered connections and avoid extra work in the offline edition.
    const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
      .connection
    if (
      category >= 0 ||
      'orchestraAssets' in globalThis ||
      network?.saveData ||
      /2g/.test(network?.effectiveType ?? '')
    )
      return
    const picture =
      current.entry.place === 'academy' && current.entry.lesson === 0
        ? '/worlds/spring.webp'
        : sceneArt[current.entry.place]
    if (!picture) return
    const timer = setTimeout(() => void preloadArt(picture).catch(() => {}), 2500)
    return () => clearTimeout(timer)
  }, [category, current])
  function navigate(i: number) {
    if (i === 0) choose(0)
    if (i === 1) launch({ place: 'family' })
    if (i === 2) launch({ place: 'library' })
    if (i === 3) map()
  }
  useEffect(() => {
    const back = (e: KeyboardEvent) => {
      if (!blocked && !path && group && e.key === 'Escape') choose(-1)
    }
    window.addEventListener('keydown', back)
    return () => window.removeEventListener('keydown', back)
  }, [blocked, path, group, choose])
  return (
    <main className="start8">
      <header>
        <button className="start8-id" onClick={() => open('musicians')}>
          <span>
            <Avatar avatar={player.avatar} />
          </span>
          <div>
            <strong>{anonymous ? t('Mano profilis', 'My profile') : player.name}</strong>
            <b>
              <Star size={16} fill="currentColor" /> {player.stars}
            </b>
          </div>
          <ChevronRight size={18} />
        </button>
        <h1>
          <img
            src={asset(lang ? '/quick/english.webp' : '/quick/logo.webp')}
            alt={t('Stebuklų orkestras', 'Orchestra of Wonders')}
          />
        </h1>
        <div className="start8-settings">
          <Language />
          <SoundButton />
          <SettingsButton />
        </div>
      </header>
      {group ? (
        <section className="solo8">
          <div className="solo8-line">
            <IconButton title={t('Į pradžią', 'Home')} onClick={() => choose(-1)}>
              <ArrowLeft />
            </IconButton>
            <h2>{t('Vienam', 'Solo')}</h2>
          </div>
          <nav>
            {groups.map(({ name }, i) => (
              <button key={i} aria-pressed={category === i} onClick={() => choose(i)}>
                {name[lang]}
              </button>
            ))}
          </nav>
          <div className="solo8-list">
            {category === 1 &&
              (['guitar', 'voice', 'catalog'] as const).map((id, i) => (
                <button className="sound-door" key={id} onClick={() => open(id)}>
                  <div style={artStyle(['village/workshop', 'carol', 'fox'][i])} />
                  <strong>
                    {i === 0 ? <Guitar /> : i === 1 ? <MicVocal /> : <Music />}
                    {[t('Gitara', 'Guitar'), t('Balsas', 'Voice'), t('Instrumentai', 'Instruments')][i]}
                  </strong>
                </button>
              ))}
            {group.items.map(({ title, art, entry }) => (
              <button
                key={title[0]}
                data-place={entry.place}
                data-game={entry.game}
                onClick={() => launch(entry)}
              >
                <div
                  data-row={typeof art === 'number' && art > 2 ? 'bottom' : undefined}
                  style={artStyle(art)}
                />
                <strong>
                  {title[lang]}
                  <ChevronRight />
                </strong>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <section className={'start8-feature step-' + current.voice}>
            <div className="start8-scene" style={artStyle(current.art)} />
            <div className="start8-step">
              <button className="start8-route" onClick={() => show(true)}>
                <Route />
                {trail}{' '}
                <span>
                  {count} / {route.length}
                </span>
                <ChevronRight size={17} />
              </button>
              <div className="start8-progress" aria-hidden>
                {done.map((checked, i) => (
                  <i key={i} className={checked ? 'done' : i === next ? 'now' : ''}>
                    {checked ? <Check size={14} /> : i + 1}
                  </i>
                ))}
              </div>
              <h2>{mysteries ? t('Pelėdos mįslės', 'Owl’s riddles') : current.title[lang]}</h2>
              <p>
                {mysteries
                  ? t('Įsiklausyk ir išspręsk mįslę.', 'Listen and solve the riddle.')
                  : current.hint[lang]}
              </p>
              <div className="start8-actions">
                <button
                  className="btn primary"
                  data-step={current.voice}
                  onClick={() => launch(current.entry, next !== -1)}
                >
                  <Play fill="currentColor" />
                  {next === -1 ? t('Žaisti', 'Play') : count ? t('Tęsti', 'Continue') : t('Pradėti', 'Start')}
                </button>
                {next === -1 ? (
                  <button className="guide-voice" onClick={() => suggest(offset + 1)}>
                    {t('Kita idėja', 'Another idea')} <ArrowRight size={18} />
                  </button>
                ) : (
                  <Guide voice={current.voice} blocked={path || blocked} />
                )}
              </div>
            </div>
          </section>
          <nav className="start8-tiles">
            {tiles.map(({ image, name, icon: Icon, color }, i) => (
              <button
                key={i}
                style={{ '--tile': color } as CSSProperties}
                data-door={i}
                onClick={() => navigate(i)}
              >
                <div style={artStyle(image)} />
                {i === 2 && (
                  <span className="owl-count" aria-hidden>
                    {heard < storyCount ? heard + ' / ' + storyCount : '✓ ' + storyCount}
                  </span>
                )}
                <strong>
                  <Icon />
                  {name[lang]}
                </strong>
              </button>
            ))}
          </nav>
          <nav className="favorites9" aria-label={t('Išbandyk', 'Try these')}>
            {featured.map(({ icon: Icon, name, entry }) => (
              <button key={name[0]} onClick={() => launch(entry)}>
                <Icon />
                {name[lang]}
              </button>
            ))}
          </nav>
        </>
      )}
      <footer>
        <button onClick={() => open('trophies')}>
          <Trophy />
          {t('Pasiekimai', 'Awards')}
        </button>
        <button onClick={() => launch({ place: 'cottage' })}>
          <Medal />
          {t('Mano namai', 'My home')}
        </button>
        <button onClick={() => open('help')}>
          <CircleHelp />
          {t('Pagalba', 'Help')}
        </button>
      </footer>
      {path && (
        <Modal title={trail + ' · ' + count + ' / ' + route.length} onClose={() => show(false)}>
          <div className="path8-list">
            {route.map((step, i) => (
              <button
                key={step.voice}
                aria-current={i === next ? 'step' : undefined}
                onClick={() => launch(step.entry, true)}
              >
                <b>{done[i] ? <Check /> : i + 1}</b>
                <span>
                  <strong>{step.title[lang]}</strong>
                  {step.hint[lang]}
                </span>
                {done[i] ? <Star fill="currentColor" /> : <ArrowRight />}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </main>
  )
}
