import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Drum,
  Headphones,
  HeartHandshake,
  MicVocal,
  Music2,
  PhoneCall,
  Piano,
  Play,
  RotateCcw,
  Search,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react'
import { asset } from '../assets'
import { Fullscreen, SettingsButton, SoundButton } from '../Menu'
import { IconButton, levels, useGame } from '../ui'
import { AcademySound } from '../academy/sound'
import Avatar from '../village/Avatar'
import { blankScores, games, type GameId, type Player, type RoundProps } from './games'
import Duet from './Duet'
import Melody from './Melody'
import Rhythm from './Rhythm'
import Party from './Party'
import './family.css'

type Profile = Omit<Player, 'level'>
type Props = {
  home: () => void
  blocked: boolean
  playerId: string
  players: Profile[]
  onComplete: (ids: string[], game: string) => void
}
const catalog = {
  melody: {
    title: ['Melodijų dvikova', 'Melody duel'],
    intro: [
      'Išklausyk ir atkartok melodiją. Kuo sunkesnis lygis, tuo daugiau natų.',
      'Listen and play the tune back. Higher levels add more notes.',
    ],
    icon: Piano,
    art: 2,
  },
  rhythm: {
    title: ['Ritmo mūšis', 'Rhythm battle'],
    intro: [
      'Atkartok ritmą, pakeisk jį ir perduok kitam. Žaiskite kelis ratus arba be pabaigos.',
      'Copy, remix and pass the beat. Pick a number of rounds or keep playing.',
    ],
    icon: Drum,
    art: 'rabbit',
  },
  duet: {
    title: ['Šeimos duetas', 'Family duet'],
    intro: [
      'Pasirinkite kūrinį, pasipraktikuokite ir surenkite koncertą. Gaukite papildomų taškų už darnų grojimą kartu.',
      'Pick a tune, rehearse and give a concert. Earn a bonus for playing in sync.',
    ],
    icon: HeartHandshake,
    art: 'fox',
  },
  guess: {
    title: ['Atspėk kūrinį', 'Name that tune'],
    intro: [
      'Iš kelių sekundžių įrašo atpažink orkestro kūrinį.',
      'Identify the piece from a short orchestral recording.',
    ],
    icon: Headphones,
    art: 4,
  },
  karaoke: {
    title: ['Šeimos karaokė', 'Family karaoke'],
    intro: [
      'Dainuokite kalėdines dainas paeiliui arba duetais. Mikrofono nereikia.',
      'Sing carols in turns or in pairs. No microphone needed.',
    ],
    icon: MicVocal,
    art: 'carol',
  },
  telephone: {
    title: ['Muzikinis telefonas', 'Musical telephone'],
    intro: [
      'Pakartok melodiją ir pridėk vieną savo natą. Kaip skambės visa daina?',
      'Repeat the tune and add a note. Hear your family composition grow!',
    ],
    icon: PhoneCall,
    art: 1,
  },
  mistake: {
    title: ['Surask klaidą', 'Spot the mistake'],
    intro: [
      'Visi muzikantai kartoja tą pačią melodiją. Kuris pakeitė vieną natą?',
      'The musicians echo a piano phrase. Who changed one note?',
    ],
    icon: Search,
    art: 5,
  },
}
const emptySeat = (i: number): Player => ({ id: '', name: '', avatar: i, level: 0 })
function artStyle(art: number | string) {
  if (typeof art === 'string') return { backgroundImage: 'url(' + asset('/' + art + '.webp') + ')' }
  return {
    backgroundImage: 'url(' + asset('/academy/cards.webp') + ')',
    backgroundSize: '306% 204%',
    backgroundPosition: [1, 50, 99][art % 3] + '% ' + (art < 3 ? 1 : 99) + '%',
  }
}
function Badge({ player }: { player: Player }) {
  return (
    <span className="fm-avatar">
      <Avatar avatar={player.avatar} />
    </span>
  )
}

function Lobby({
  profiles,
  selected,
  select,
  seats,
  change,
  count,
  resize,
  start,
}: {
  profiles: Profile[]
  selected: GameId
  select: (game: GameId) => void
  seats: Player[]
  change: (i: number, p: Partial<Player>) => void
  count: number
  resize: (n: number) => void
  start: () => void
}) {
  const { s, t } = useGame()
  const meta = catalog[selected]
  return (
    <div className="fm-lobby">
      <nav className="fm-panel fm-catalog" aria-label={t('Žaidimai', 'Games')}>
        {games.map((id) => {
          const game = catalog[id]
          const Icon = game.icon
          return (
            <button key={id} data-game={id} aria-pressed={selected === id} onClick={() => select(id)}>
              <Icon />
              <strong>{game.title[s.lang]}</strong>
              {selected === id && <Check />}
            </button>
          )
        })}
      </nav>
      <div className="fm-panel fm-setup">
        <div className="fm-hero">
          <span style={artStyle(meta.art)} />
          <div role="status">
            <h2 className="fm-title">{meta.title[s.lang]}</h2>
            <p>{meta.intro[s.lang]}</p>
          </div>
        </div>
        <div className="fm-roster">
          <div className="fm-player-count">
            <strong>
              <Users />
              {t('Žaidėjai', 'Players')}
            </strong>
            <div className="tabs" role="group" aria-label={t('Žaidėjų skaičius', 'Number of players')}>
              {[2, 3, 4].map((n) => (
                <button key={n} aria-pressed={n === count} onClick={() => resize(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          {seats.slice(0, count).map((seat, i) => {
            const guest = t('Svečias ', 'Guest ') + (i + 1)
            const label = t('Žaidėjas ', 'Player ') + (i + 1)
            return (
              <div key={i} className={'fm-seat seat-' + i}>
                <Badge player={seat} />
                <div className={'fm-select' + (seat.id ? '' : ' guest')}>
                  {!seat.id && (
                    <input
                      maxLength={18}
                      autoComplete="off"
                      placeholder={guest}
                      aria-label={guest}
                      value={seat.name}
                      onChange={(e) => change(i, { name: e.target.value })}
                    />
                  )}
                  <select
                    aria-label={label}
                    value={seat.id}
                    onChange={(e) => {
                      const next = profiles.find((p) => p.id === e.target.value)
                      change(
                        i,
                        next
                          ? { id: next.id, name: next.name, avatar: next.avatar }
                          : { ...emptySeat(i), level: seat.level },
                      )
                    }}
                  >
                    {profiles.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        disabled={seats.slice(0, count).some((other, j) => i !== j && other.id === p.id)}
                      >
                        {p.name}
                      </option>
                    ))}
                    <option value="">{t('Svečias', 'Guest')}</option>
                  </select>
                  <ChevronDown />
                </div>
                {selected !== 'karaoke' && (
                  <div className="fm-select">
                    <select
                      aria-label={t('Sunkumas', 'Difficulty') + ' · ' + label}
                      value={seat.level}
                      onChange={(e) => change(i, { level: +e.target.value as Player['level'] })}
                    >
                      {levels.map((pair, j) => (
                        <option key={j} value={j}>
                          {pair[s.lang]}
                        </option>
                      ))}
                    </select>
                    <ChevronDown />
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <button className="btn primary fm-start" onClick={start}>
          <Play fill="currentColor" />
          {t('Žaisti', 'Play')}
        </button>
      </div>
    </div>
  )
}
function Round({ game, ...props }: RoundProps & { game: GameId }) {
  switch (game) {
    case 'melody':
    case 'telephone':
      return <Melody {...props} telephone={game === 'telephone'} />
    case 'rhythm':
      return <Rhythm {...props} />
    case 'duet':
      return <Duet {...props} />
    default:
      return <Party {...props} game={game} />
  }
}

export default function Family({ home, blocked, players: profiles, playerId, onComplete }: Props) {
  const { s, t, set } = useGame()
  const [selected, select] = useState<GameId>('melody')
  const [count, resize] = useState(2)
  const available = profiles.map((p, i) => ({
    id: p.id,
    name: p.name || t('Muzikantas ', 'Musician ') + (i + 1),
    avatar: p.avatar,
  }))
  const [seats, edit] = useState<Player[]>(() => {
    const all = [...available].sort((a, b) => Number(b.id === playerId) - Number(a.id === playerId))
    return Array.from({ length: 4 }, (_, i) => ({ ...emptySeat(i), ...all[i] }))
  })
  const [playing, show] = useState(false)
  const [totals, score] = useState<number[]>([])
  const [active, focus] = useState(-1)
  const [finished, finish] = useState(false)
  const [hidden, hide] = useState(document.hidden)
  const [sound] = useState(() => new AcademySound())
  const completed = useRef(false)
  const players = seats.slice(0, count).map((seat, i) => {
    const profile = available.find((p) => p.id === seat.id)
    return { ...seat, name: profile?.name || seat.name.trim() || t('Svečias ', 'Guest ') + (i + 1) }
  })
  const onScores = useCallback((scores: number[], index: number) => {
    score(scores)
    focus(index)
  }, [])
  // Pause listening rounds before a silent phrase can count as heard.
  const needsAudio = selected !== 'karaoke' && (s.mute || !s.volume)
  const paused = blocked || hidden || needsAudio
  const team = selected === 'karaoke' || selected === 'duet' || selected === 'telephone'
  const tied = new Set(totals).size === 1
  const top = Math.max(...totals)
  const title = playing ? catalog[selected].title[s.lang] : t('Šeimos žaidimai', 'Family games')
  function change(i: number, next: Partial<Player>) {
    edit((old) =>
      old.map((p, j) => (j === i ? { ...p, ...next } : next.id && p.id === next.id ? emptySeat(j) : p)),
    )
  }
  function back() {
    sound.stop()
    if (!playing) return home()
    finish(false)
    show(false)
    window.scrollTo(0, 0)
  }
  function start() {
    completed.current = false
    sound.stop()
    if (selected !== 'guess' && selected !== 'karaoke') void sound.unlock().catch(() => {})
    score(blankScores(count))
    focus(-1)
    finish(false)
    show(true)
    window.scrollTo(0, 0)
  }
  function onFinish(scores: number[]) {
    if (completed.current) return
    completed.current = true
    sound.stop()
    score(scores)
    finish(true)
    onComplete(players.map((p) => p.id).filter(Boolean), selected)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    sound.options(s)
  }, [sound, s])
  useEffect(() => {
    if (paused) sound.stop()
  }, [sound, paused])
  useEffect(() => {
    const onHide = () => hide(document.hidden)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      sound.dispose()
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [sound])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !blocked && !e.defaultPrevented) back()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  })
  return (
    <main className="fm-root">
      <div className="fm-bkg" style={{ backgroundImage: 'url(' + asset('/worlds/cancan.webp') + ')' }} />
      <header className="fm-head">
        <IconButton
          title={playing ? t('Grįžti į šeimos žaidimus', 'Back to family games') : t('Grįžti', 'Back')}
          onClick={back}
        >
          <ArrowLeft />
        </IconButton>
        <h1>{title}</h1>
        <div className="row">
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      {playing && !finished && (
        <div className="fm-scores">
          {players.map((player, i) => (
            <div
              key={i}
              className={'seat-' + i + (i === active ? ' active' : '')}
              aria-current={i === active}
            >
              <Badge player={player} />
              <strong>{player.name}</strong>
              <b>{totals[i]}</b>
            </div>
          ))}
        </div>
      )}
      {playing && !finished && needsAudio && (
        <button className="btn primary" onClick={() => set({ mute: false, volume: s.volume || 0.78 })}>
          <Volume2 />
          {t('Įjungti garsą', 'Unmute')}
        </button>
      )}
      <div className="fm-content">
        {!playing ? (
          <Lobby {...{ profiles: available, seats, selected, select, change, count, resize, start }} />
        ) : finished ? (
          <section className="fm-panel fm-board fm-results">
            <Trophy size={58} />
            <h2 className="fm-title">
              {team
                ? t('Grojome kartu!', 'We played together!')
                : tied
                  ? t('Lygiosios!', 'It’s a tie!')
                  : t('Rezultatai', 'Results')}
            </h2>
            <p>
              {t('Visos šeimos taškai', 'Family total')} · {totals.reduce((a, b) => a + b, 0)}
              {selected !== 'rhythm' && ' / ' + players.length * 200}
            </p>
            {players.map((player, i) => (
              <div key={i} className={'fm-result seat-' + i}>
                <Badge player={player} />
                <strong>{player.name}</strong>
                {!team && !tied && totals[i] === top && <Trophy />}
                <b>{totals[i]}</b>
              </div>
            ))}
            <div className="fm-flow">
              <button className="btn" onClick={back}>
                <Music2 />
                {t('Kitas žaidimas', 'Choose another game')}
              </button>
              <button className="btn primary" onClick={start}>
                <RotateCcw />
                {t('Dar kartą', 'Play again')}
              </button>
            </div>
          </section>
        ) : (
          <Round game={selected} {...{ players, sound, blocked: paused, onScores, onFinish }} />
        )}
      </div>
    </main>
  )
}
