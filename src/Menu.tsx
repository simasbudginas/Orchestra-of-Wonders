import { asset } from './assets.ts'
import { useEffect, useRef, useState } from 'react'
import {
  Map,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Maximize,
  Minimize,
  Play,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { IconButton, modes, useGame } from './ui'

export function SoundButton() {
  const { s, set, t } = useGame()
  return (
    <IconButton
      title={s.mute ? t('Įjungti garsą', 'Unmute') : t('Išjungti garsą', 'Mute')}
      onClick={() => set({ mute: !s.mute })}
    >
      {s.mute ? <VolumeX /> : <Volume2 />}
    </IconButton>
  )
}
export function Fullscreen() {
  const { t } = useGame()
  const [full, setFull] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  if (!document.fullscreenEnabled) return null
  return (
    <IconButton
      title={full ? t('Sumažinti', 'Exit full screen') : t('Visas ekranas', 'Full screen')}
      onClick={() =>
        void (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})
      }
    >
      {full ? <Minimize /> : <Maximize />}
    </IconButton>
  )
}
export function SettingsButton() {
  const { open, t } = useGame()
  return (
    <IconButton title={t('Nustatymai', 'Settings')} onClick={() => open('settings')}>
      <Settings />
    </IconButton>
  )
}
export function Language() {
  const { s, set, t } = useGame()
  const [show, toggle] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) toggle(false)
    }
    window.addEventListener('pointerdown', outside)
    return () => window.removeEventListener('pointerdown', outside)
  }, [])
  return (
    <div
      className="langs"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false)
      }}
    >
      <button
        className="round lang"
        aria-label={t('Kalba', 'Language')}
        aria-expanded={show}
        onClick={() => toggle(!show)}
      >
        <span className={'flag f' + s.lang} />
        {s.lang ? 'EN' : 'LT'}
        <ChevronDown size={18} />
      </button>
      {show && (
        <div className="pop">
          {(['Lietuvių', 'English'] as const).map((text, index) => (
            <button
              key={text}
              onClick={() => {
                set({ lang: index as 0 | 1 })
                toggle(false)
              }}
            >
              <span className={'flag f' + index} />
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
export function Menu({
  world,
  choose,
  karaoke,
  studio,
  academy,
}: {
  world: () => void
  choose: (rhythm: boolean) => void
  karaoke: () => void
  studio: () => void
  academy: () => void
}) {
  const { s, t, open } = useGame()
  return (
    <main className="menu">
      <div className="top">
        <button className="btn primary" onClick={world}>
          <Map />
          {t('Žemėlapis', 'Map')}
        </button>
        <div className="row">
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </div>
      <h1 className="logo">
        <img
          alt={t('Stebuklų orkestras', 'Orchestra of Wonders')}
          src={asset(s.lang ? '/english.webp' : '/logo.webp')}
          draggable={false}
        />
      </h1>
      <div className="choices">
        {modes.map((mode, i) => (
          <button
            className={'choice mode' + i}
            key={i}
            onClick={[() => choose(false), () => choose(true), karaoke, studio, academy][i]}
          >
            <span className="cover">
              {i === 4 ? (
                <span
                  className="owl"
                  style={{ backgroundImage: 'url(' + asset('/academy/cards.webp') + ')' }}
                />
              ) : (
                <img
                  draggable={false}
                  src={asset(['/fox.webp', '/rabbit.webp', '/carol.webp', '/dancer.webp'][i])}
                  alt=""
                />
              )}
            </span>
            <span className="caption">
              <span>
                <strong>{mode[s.lang]}</strong>
                <span>
                  {
                    [
                      t('Diriguok orkestrui!', 'Conduct the orchestra!'),
                      t('Pagauk ritmą!', 'Catch the beat!'),
                      t('Dainuok kartu!', 'Sing along!'),
                      t('Pažink baleto judesius!', 'Learn ballet moves!'),
                      t('Išgirsk ir atpažink!', 'Listen and learn!'),
                    ][i]
                  }
                </span>
              </span>
              <span className="play">
                <Play fill="currentColor" strokeWidth="3" />
              </span>
            </span>
            <i className="glint" />
            <i className="glint" />
          </button>
        ))}
      </div>
      <nav>
        <button onClick={() => open('catalog')}>
          <BookOpen />
          {t('Instrumentai', 'Instruments')}
        </button>
        <button onClick={() => open('trophies')}>
          <Trophy />
          {t('Pasiekimai', 'Achievements')}
        </button>
        <button onClick={() => open('help')}>
          <CircleHelp />
          {t('Pagalba', 'Help')}
        </button>
      </nav>
    </main>
  )
}
