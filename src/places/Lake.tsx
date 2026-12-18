import { useEffect, useRef, useState } from 'react'
import { Check, Clock3, Headphones, LoaderCircle, Moon, Music2, Pause, Play, Waves } from 'lucide-react'
import Crossing from './Crossing'
import { LakeWater } from './LakeScene'
import { time, useGame } from '../ui'
import { NightPlayer, type Track } from './night'
import type { ActivityProps } from './Places'

function Player({
  blocked,
  track,
  waves,
  setWaves,
  limit,
  setLimit,
}: {
  blocked: boolean
  track: Track
  waves: number
  setWaves: (v: number) => void
  limit: number
  setLimit: (v: number) => void
}) {
  const { t, s } = useGame()
  const player = useRef<NightPlayer>(undefined)
  const generation = useRef(0)
  const [state, show] = useState<'ready' | 'playing' | 'loading' | 'paused' | 'error' | 'ended'>('ready')
  const [elapsed, seek] = useState(0)
  const active = state === 'playing'
  const starting = state === 'loading'
  const [start, setStart] = useState(0)
  const left = Math.max(0, limit * 60 + start - elapsed)
  const level = limit && left < 4 ? left / 4 : 1
  const volume = s.mute ? 0 : s.volume * level
  function dispose() {
    generation.current++
    player.current?.dispose()
    player.current = undefined
  }
  function pause() {
    if (!player.current) return
    generation.current++
    player.current.pause()
    show('paused')
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) pause()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      dispose()
    }
  }, [])
  useEffect(() => {
    if (blocked) pause()
  }, [blocked])
  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => {
      const now = player.current?.position ?? 0
      seek(now)
      if (limit && now >= start + limit * 60) {
        dispose()
        show('ended')
      }
    }, 250)
    return () => clearInterval(timer)
  }, [active, limit, start])
  useEffect(() => {
    player.current?.volume(volume, waves)
  }, [waves, volume])
  async function toggle() {
    if (blocked) return
    if (active || starting) return pause()
    show('loading')
    const ticket = ++generation.current
    try {
      if (!player.current) {
        player.current = new NightPlayer(track)
        seek(0)
        setStart(0)
      }
      player.current.volume(volume, waves)
      await player.current.play()
      if (ticket === generation.current) show('playing')
    } catch {
      if (ticket === generation.current) {
        dispose()
        show('error')
      }
    }
  }
  const timerText =
    state === 'ended'
      ? t('Laikas baigėsi', 'Timer finished')
      : state === 'error'
        ? t('Garso nepavyko paleisti', 'Couldn’t start audio')
        : state === 'loading'
          ? t('Ruošiama…', 'Loading…')
          : limit
            ? time(Math.ceil(left))
            : time(elapsed)
  const playText = active
    ? t('Pristabdyti', 'Pause')
    : starting
      ? t('Atšaukti', 'Cancel')
      : state === 'paused'
        ? t('Tęsti', 'Resume')
        : state === 'ended' || state === 'error'
          ? t('Dar kartą', 'Try again')
          : t('Klausytis', 'Listen')
  return (
    <div className="pl-transport">
      <button className="btn primary" onClick={toggle} disabled={blocked}>
        {starting ? <LoaderCircle /> : active ? <Pause /> : <Play />}
        {playText}
      </button>
      <div className="pl-length">
        <Clock3 size={18} />
        {timerText}
      </div>
      <label className="pl-timer">
        <Moon size={18} />
        <select
          aria-label={t('Miego laikmatis', 'Sleep timer')}
          value={limit}
          disabled={blocked}
          onChange={(e) => {
            setLimit(+e.currentTarget.value)
            setStart(elapsed)
          }}
        >
          <option value="0">{t('Be laikmačio', 'No timer')}</option>
          {[1, 5, 15, 30].map((n) => (
            <option key={n} value={n}>
              {n} min
            </option>
          ))}
        </select>
      </label>
      <label className="pl-tide">
        <Waves size={22} />
        <span>{t('Bangos', 'Waves')}</span>
        <input
          type="range"
          min="0"
          max="1"
          step=".05"
          value={waves}
          disabled={blocked}
          onChange={(e) => setWaves(+e.currentTarget.value)}
        />
      </label>
    </div>
  )
}

export default function Lake({ blocked, onComplete, continuePath }: ActivityProps) {
  const { s, t } = useGame()
  const [rest, setRest] = useState(false)
  const [track, choose] = useState<Track>('lullaby')
  const [waves, setWaves] = useState(0.27)
  const [limit, setLimit] = useState(0)
  const tracks = [
    {
      id: 'lullaby',
      title: t('Ežero lopšinė', 'Lakeside Lullaby'),
      artist: t('Arfa ir čelesta', 'Harp & celesta'),
      icon: Moon,
    },
    {
      id: 'fairy',
      title: t('Cukrinių slyvų fėjos šokis', 'Dance of the Sugar Plum Fairy'),
      artist: 'Free Classical Music',
      icon: Music2,
    },
    {
      id: 'night',
      title: t('Mažoji nakties muzika', 'Eine kleine Nachtmusik'),
      artist: 'Advent Chamber Orchestra',
      icon: Headphones,
    },
  ] as const
  return (
    <>
      <LakeWater />
      {s.effects && (
        <div className="pl-shimmer" aria-hidden>
          {Array.from({ length: 36 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 17.53) % 99) + '%',
                top: ((i * 14.77) % 100) + '%',
                animationDelay: -(i % 10) + 's',
              }}
            />
          ))}
        </div>
      )}
      <Crossing
        continuePath={continuePath}
        blocked={blocked}
        onComplete={onComplete}
        rest={rest}
        setRest={setRest}
      />
      {rest && (
        <section className="pl-frame pl-moon">
          <div className="pl-tracks">
            {tracks.map(({ id, title, artist, icon: Icon }) => (
              <button key={id} disabled={blocked} aria-pressed={track === id} onClick={() => choose(id)}>
                {track === id ? <Check /> : <Icon />}
                <span>
                  {title}
                  <small>{artist}</small>
                </span>
              </button>
            ))}
          </div>
          <Player key={track} {...{ track, blocked, waves, setWaves, limit, setLimit }} />
        </section>
      )}
    </>
  )
}
