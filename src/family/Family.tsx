import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Plus,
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
  Search,
  Trophy,
  Users,
  UserRound,
  Map,
  Volume2,
} from 'lucide-react'
import { asset } from '../assets'
import { Fullscreen, SettingsButton, SoundButton } from '../Menu'
import { IconButton, levels, useGame } from '../ui'
import { AcademySound } from '../academy/sound'
import Avatar from '../village/Avatar'
import { readBest, formatDate } from '../village/records'
import { cumulative, firstStage, nextStage, recordKey, saveSeries, type Encore } from './series'
import { historyFor, recordGame, soloGames, together, turns, type History } from './arcade'
import { blankScores, type GameId, type Player, type RoundProps } from './games'
import Duet from './Duet'
import Melody from './Melody'
import Rhythm from './Rhythm'
import Party from './Party'
import './family.css'

type Profile = Omit<Player, 'level'>
type Props = {
  dance: () => void
  initialGame?: GameId
  initialSolo?: boolean
  continuePath?: () => void
  home: () => void
  blocked: boolean
  playerId: string
  players: Profile[]
  onComplete: (ids: string[], game: string) => void
}
const catalog = {
  melody: {
    title: ['Melodijų dvikova', 'Melody duel'],
    intro: ['Klausykis ir atkartok melodiją pianinu.', 'Listen and play the tune back on the piano.'],
    icon: Piano,
    art: 3,
  },
  rhythm: {
    title: ['Ritmo mūšis', 'Rhythm battle'],
    intro: [
      'Perduok ritmą kitam arba plokite paeiliui.',
      'Copy, remix and pass the beat or take turns clapping.',
    ],
    icon: Drum,
    art: 'rabbit',
  },
  duet: {
    title: ['Šeimos duetas', 'Family duet'],
    intro: [
      'Grokite kartu! Kiekvienas turės savo instrumentą.',
      'Play together! Everyone gets their own instrument.',
    ],
    icon: HeartHandshake,
    art: 'fox',
  },
  guess: {
    title: ['Atspėk kūrinį', 'Name that tune'],
    intro: [
      'Ar atpažinsi kūrinį iš dviejų natų? Jei sunku, išgirsk daugiau!',
      'Can you name a tune in two notes? Ask for more if you need them!',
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
    intro: ['Pakartok melodiją ir pridėk vieną savo natą.', 'Repeat the tune and add a note.'],
    icon: PhoneCall,
    art: 1,
  },
  mistake: {
    title: ['Surask klaidą', 'Spot the mistake'],
    intro: ['Kuris muzikantas pakeitė vieną natą?', 'Which musician changed one note?'],
    icon: Search,
    art: 5,
  },
}
const emptySeat = (i: number): Player => ({ id: '', name: '', avatar: i, level: 0 })
function artStyle(art: number | string) {
  if (typeof art === 'string') return { backgroundImage: 'url(' + asset('/quick/' + art + '.webp') + ')' }
  return {
    backgroundImage: 'url(' + asset('/quick/cards.webp') + ')',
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

function gameInfo(id: GameId, solo: boolean) {
  const info = catalog[id]
  if (!solo) return info
  if (id === 'rhythm')
    return {
      ...info,
      title: ['Ritmo aidas', 'Rhythm echo'],
      intro: [
        'Išgirsk ir atkartok ritmą. Gali groti arba ploti.',
        'Echo the beat on instruments or clap along.',
      ],
    }
  if (id === 'melody') return { ...info, title: ['Melodijų aidas', 'Melody echo'] }
  return info
}
function Gallery({
  dance,
  playerId,
  solo,
  changeMode,
  choose,
}: {
  playerId: string
  solo: boolean
  changeMode: (solo: boolean) => void
  dance: () => void
  choose: (game: GameId) => void
}) {
  const { s, t, conduct } = useGame()
  function section(ids: GameId[], label: string) {
    return (
      <section className="fm-shelf">
        <h2>{label}</h2>
        <div>
          {ids.map((id) => {
            const { icon: Icon, title, art } = gameInfo(id, solo)
            const { plays } = historyFor(playerId, solo, id)
            return (
              <button key={id} data-game={id} onClick={() => choose(id)}>
                <span className="fm-cover">
                  <span className={typeof art === 'string' ? 'full' : ''} style={artStyle(art)} />
                </span>
                <span className="fm-card-title">
                  <Icon />
                  {title[s.lang]}
                </span>
                {plays > 0 && (
                  <span className="fm-badge" aria-hidden="true" title={t('Sužaista kartų', 'Times played')}>
                    <Check />
                    <span>{plays}</span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>
    )
  }
  return (
    <nav className="fm-lobby" aria-label={t('Žaidimai', 'Games')}>
      <div className="fm-mode tabs" role="group" aria-label={t('Kaip žaisi?', 'How will you play?')}>
        <button data-solo="true" aria-pressed={solo} onClick={() => changeMode(true)}>
          <UserRound />
          {t('Vienam', 'Solo')}
        </button>
        <button data-solo="false" aria-pressed={!solo} onClick={() => changeMode(false)}>
          <Users />
          {t('Su šeima', 'Together')}
        </button>
      </div>
      {!solo && (
        <p className="family-how">
          <Users size={18} />
          {t(
            '2–4 žaidėjai · vienas įrenginys · mikrofono nereikia',
            '2–4 players · one device · no microphone needed',
          )}
        </p>
      )}
      {solo ? (
        section(soloGames, t('Ką žaisi?', 'Pick a game'))
      ) : (
        <>
          {section(together, t('Kuriame kartu', 'Make music together'))}
          <div className="fm-ensemble">
            <button onClick={() => conduct('joy', true)}>
              {t('Šeimos ansamblis · plok ir niūniuok', 'Ensemble · clap and hum')}
            </button>
            <button onClick={dance}>
              {t('Šokite kartu · reikės vietos', 'Dance together · clear some space')}
            </button>
          </div>
          {section(turns, t('Žaidžiame paeiliui', 'Take turns'))}
        </>
      )}
    </nav>
  )
}

function Setup({
  profiles,
  selected,
  seats,
  change,
  count,
  resize,
  start,
}: {
  profiles: Profile[]
  selected: GameId
  seats: Player[]
  change: (i: number, p: Partial<Player>) => void
  count: number
  resize: (n: number) => void
  start: () => void
}) {
  const { s, t } = useGame()
  const solo = count === 1
  const meta = gameInfo(selected, solo)
  const record = solo && readBest(seats[0].id, recordKey(true, selected))
  const best = solo ? historyFor(seats[0].id, true, selected).best[seats[0].level] : undefined
  return (
    <div className="fm-panel fm-setup">
      <div className="fm-hero">
        <span className={typeof meta.art === 'number' ? 'album' : ''} style={artStyle(meta.art)} />
        <div role="status">
          <h2 className="fm-title">
            {solo ? <UserRound /> : <Users />}
            {solo ? t('Vienam', 'Solo') : t('Su šeima', 'Together')}
          </h2>
          <p>{meta.intro[s.lang]}</p>
        </div>
      </div>
      <div className="fm-roster">
        {solo ? (
          <div className="fm-solist seat-0">
            <strong>
              <Badge player={seats[0]} />
              {seats[0].name}
            </strong>
            <div className="tabs" role="group" aria-label={t('Sunkumas', 'Difficulty')}>
              {levels.map((label, j) => (
                <button
                  key={j}
                  aria-pressed={seats[0].level === j}
                  onClick={() => change(0, { level: j as Player['level'] })}
                >
                  {label[s.lang]}
                </button>
              ))}
            </div>
            {record ? (
              <span>
                <Trophy /> {t('Rekordas', 'Best')} {record.score} · {formatDate(record.at, s.lang)}
              </span>
            ) : (
              best !== undefined && (
                <span>
                  <Trophy /> {t('Rekordas', 'Best')} {best} / 200
                </span>
              )
            )}
          </div>
        ) : (
          <>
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
            <p>
              {t(
                'Profilis saugo pažangą. Svečiai gali žaisti iškart.',
                'Profiles save progress. Guests can play right away.',
              )}
            </p>
          </>
        )}
      </div>
      <button className="btn primary fm-start" onClick={start}>
        <Play fill="currentColor" />
        {t('Žaisti', 'Play')}
      </button>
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

export default function Family({
  dance,
  home,
  blocked,
  players: profiles,
  playerId,
  onComplete,
  initialGame,
  initialSolo = false,
  continuePath,
}: Props) {
  const { s, t, set } = useGame()
  const [selected, select] = useState<GameId>(initialGame ?? 'rhythm')
  const [gallery, browse] = useState(!initialGame)
  const [solo, changeMode] = useState(initialSolo && (!initialGame || soloGames.includes(initialGame)))
  const [groupSize, resize] = useState(2)
  const [soloLevel, setSoloLevel] = useState<Player['level']>(0)
  const [history, updateHistory] = useState<(History | undefined)[]>([])
  const count = solo ? 1 : groupSize
  const available = profiles.map((p, i) => ({
    id: p.id,
    name: p.name || t('Muzikantas ', 'Musician ') + (i + 1),
    avatar: p.avatar,
  }))
  const [seats, edit] = useState<Player[]>(() => {
    // Only the person who entered the game opted in. Additional seats are
    // guests until their players choose to save results to a profile.
    const host = available.find((p) => p.id === playerId)
    return Array.from({ length: 4 }, (_, i) => (i === 0 ? { ...emptySeat(i), ...host } : emptySeat(i)))
  })
  const [playing, show] = useState(false)
  const [totals, score] = useState<number[]>([])
  const [series, setSeries] = useState(() => firstStage(count))
  const [carry, handoff] = useState<Encore>({})
  const [records, mark] = useState<boolean[]>([])
  const [target, setTarget] = useState<number>()
  const bank = cumulative(series, totals)
  const [active, focus] = useState(-1)
  const [finished, finish] = useState(false)
  const [hidden, hide] = useState(document.hidden)
  const [sound] = useState(() => new AcademySound())
  const completed = useRef(false)
  const soloist = available.find((p) => p.id === playerId) ?? available[0]
  const players = solo
    ? [{ ...soloist, level: soloLevel }]
    : seats.slice(0, count).map((seat, i) => {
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
  const team = together.includes(selected)
  const tied = new Set(bank).size === 1
  const top = Math.max(...bank)
  const challenge =
    solo &&
    (selected === 'melody'
      ? series.extra < 2
      : (selected === 'guess' || selected === 'mistake') && soloLevel < 2)
  const bests = finished ? players.map(({ id }) => readBest(id, recordKey(solo, selected))) : []
  const title = gallery ? t('Muzikos žaidimai', 'Music games') : gameInfo(selected, solo).title[s.lang]
  function choose(id: GameId) {
    select(id)
    browse(false)
    window.scrollTo(0, 0)
  }
  function change(i: number, next: Partial<Player>) {
    if (solo) return setSoloLevel(next.level ?? 0)
    edit((old) =>
      old.map((p, j) => (j === i ? { ...p, ...next } : next.id && p.id === next.id ? emptySeat(j) : p)),
    )
  }
  function back() {
    sound.stop()
    if (gallery) return home()
    browse(true)
    finish(false)
    show(false)
    window.scrollTo(0, 0)
  }
  function start() {
    restart(firstStage(count))
  }
  function another(harder = false) {
    if (harder && selected !== 'melody' && soloLevel < 2) setSoloLevel(soloLevel === 0 ? 1 : 2)
    restart(nextStage(series, totals, carry, series.extra + Number(harder && selected === 'melody')))
  }
  function restart(next: typeof series) {
    completed.current = false
    setSeries(next)
    handoff({})
    mark([])
    setTarget(solo ? readBest(playerId, recordKey(true, selected))?.score : undefined)
    sound.stop()
    if (selected !== 'karaoke') void sound.unlock().catch(() => {})
    score(blankScores(count))
    focus(-1)
    finish(false)
    show(true)
    window.scrollTo(0, 0)
  }
  function onLap(scores: number[], round: number) {
    if (completed.current) return
    const improved = saveSeries(players, selected, cumulative(series, scores), round)
    if (improved.some(Boolean)) mark((old) => improved.map((value, i) => value || old[i]))
  }
  function onFinish(scores: number[], next: Encore = {}) {
    if (completed.current) return
    onLap(scores, next.rhythm?.rounds ?? series.stage)
    handoff(next)
    completed.current = true
    sound.stop()
    score(scores)
    finish(true)
    updateHistory(recordGame(players, selected, scores, next.guessing?.draws ?? next.practiceDraws))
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
    <main className={'fm-root' + (gallery ? ' browsing' : '') + (solo ? ' single' : '')}>
      <div className="fm-bkg" style={{ backgroundImage: 'url(' + asset('/worlds/cancan.webp') + ')' }} />
      <header className="fm-head">
        <IconButton
          title={gallery ? t('Grįžti', 'Back') : t('Grįžti į žaidimus', 'Back to games')}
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
              <b>{bank[i]}</b>
              {solo && target !== undefined && (
                <span className="fm-target" title={t('Rekordas', 'Best')}>
                  <Trophy aria-label={t('Rekordas', 'Best')} size={16} /> {target}
                </span>
              )}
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
        {gallery ? (
          <Gallery {...{ dance, playerId, solo, changeMode, choose }} />
        ) : !playing ? (
          <Setup
            {...{
              profiles: available,
              seats: solo ? players : seats,
              selected,
              change,
              count,
              resize,
              start,
            }}
          />
        ) : finished ? (
          <section className="fm-panel fm-board fm-results">
            <Trophy size={58} />
            <h2 className="fm-title">
              {solo
                ? totals[0] === 200 && selected !== 'rhythm'
                  ? t('Puikiai!', 'Perfect!')
                  : t('Baigta!', 'You did it!')
                : team
                  ? t('Grojome kartu!', 'We played together!')
                  : tied
                    ? t('Lygiosios!', 'It’s a tie!')
                    : t('Rezultatai', 'Results')}
            </h2>
            <p>
              {t('Etapas', 'Stage')} {series.stage} ·{' '}
              {solo ? t('Iš viso', 'Total') : t('Šeimos taškai', 'Family total')}{' '}
              {bank.reduce((a, b) => a + b, 0)}
            </p>
            {players.map((player, i) => (
              <div key={i} className={'fm-result seat-' + i}>
                <Badge player={player} />
                <div>
                  <strong>
                    {player.name} {series.stage > 1 && <span>+{totals[i]}</span>}
                  </strong>
                  {bests[i] && (
                    <small className={records[i] ? 'fm-new' : 'fm-best'}>
                      {records[i]
                        ? t('Naujas rekordas!', 'New best!')
                        : t('Rekordas', 'Best') + ' ' + bests[i].score}{' '}
                      · <time dateTime={bests[i].at}>{formatDate(bests[i].at, s.lang)}</time>
                    </small>
                  )}
                  {history[i] && (
                    <small>
                      {t('Sužaista kartų', 'Times played')} {history[i].plays}
                      {history[i].best[player.level] !== undefined && (
                        <>
                          {' '}
                          · {t('Geriausias etapas', 'Best stage')} {history[i].best[player.level]}
                        </>
                      )}
                    </small>
                  )}
                </div>
                {!team && !tied && bank[i] === top && <Trophy />}
                <b>{bank[i]}</b>
              </div>
            ))}
            <div className="fm-flow fm-more">
              <button className="btn primary" onClick={() => another()}>
                {selected === 'karaoke'
                  ? t('Kita daina', 'Next carol')
                  : selected === 'duet'
                    ? t('Kitas kūrinys', 'Next piece')
                    : t('Tęsti', 'Continue') + ' · ' + (series.stage + 1)}
                <ArrowRight />
              </button>
              {challenge && (
                <button className="btn" onClick={() => another(true)}>
                  <Plus />
                  {selected === 'melody' ? t('Viena nata', 'One note') : levels[soloLevel + 1][s.lang]}
                </button>
              )}
              {continuePath && (
                <button className="btn" onClick={continuePath}>
                  <Map /> {t('Mano kelias', 'My journey')}
                </button>
              )}
              <button className="btn" onClick={back}>
                <Music2 />
                {t('Kitas žaidimas', 'Other games')}
              </button>
            </div>
          </section>
        ) : (
          <Round
            game={selected}
            {...{ players, sound, blocked: paused, onScores, onFinish, onLap, series }}
          />
        )}
      </div>
    </main>
  )
}
