import {
  useState,
  useMemo,
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
  type CSSProperties,
} from 'react'
import {
  Armchair,
  Castle,
  Flower2,
  Maximize,
  Mic,
  MicOff,
  MoonStar,
  Music,
  PencilLine,
  Play,
  RotateCw,
  Settings2,
  SkipForward,
  Square,
  UsersRound,
  VolumeX,
} from 'lucide-react'
import { Modal, useGame, IconButton } from '../ui'
import { SoundButton } from '../Menu'
import { asset } from '../assets'
import { readShelf, savePiece, writeShelf } from '../composer/library'
import { roomNames, amendRoom, toggleFavorite, type House } from './house'
import { homeTunes, pieceTune, selectedTune, type Tune } from './music'
import { usePerformance } from './usePerformance'
import { MusicShelf, QuickComposer } from './MusicShelf'
import { useEnsemble } from './ensembleAudio'
import { useRoomMic } from './listenRoom'
import { animals, bandFor, choices, position, walkingOrder } from './band'
import Artist from './Artist'
import BandPicker from './BandPicker'
import { dimension, ids, isOutfit, type Layout } from './decor'
import Drawing from './Craft'
import './living.css'

type Props = {
  house: House
  update: Dispatch<SetStateAction<House>>
  blocked: boolean
  decorate: () => void
  compose: (id?: string) => void
  listen: () => void
  highlight?: string
  clearHighlight: () => void
  switchRoom: (index: number) => void
  home: () => void
}
type Sheet = 'band' | 'songs' | 'compose' | 'mic'

// Furniture stays behind the performers. The optional concert view leaves
// the floor clear without moving anything in the saved layout.
function Furnishings({ layout }: { layout: Layout }) {
  return (
    <div className="salon-decor" aria-hidden>
      {ids.map((id) => {
        const p = layout[id]
        if (!p || isOutfit(id)) return null
        const width = dimension(id, p.size).width
        return (
          <span
            key={id}
            style={{
              width: width + '%',
              left: p.x + '%',
              bottom: 100 - p.y + '%',
              transform: 'translateX(-50%) scaleX(' + (p.flipped ? -1 : 1) + ')',
              zIndex: id === 'rug' ? 0 : Math.round(p.y),
            }}
          >
            <Drawing id={id} avatar={0} />
          </span>
        )
      })}
    </div>
  )
}

export default function LivingRoom({
  house,
  update,
  blocked,
  decorate,
  compose,
  listen,
  highlight,
  clearHighlight,
  switchRoom,
  home,
}: Props) {
  const { s, t, player, reward } = useGame()
  const { active, rooms, draft, favorites } = house
  const room = rooms[active]
  const members = useMemo(() => bandFor(room, player.avatar), [room, player.avatar])
  const [songs, setSongs] = useState(() => readShelf(player.id).saved)
  const tunes = useMemo(() => homeTunes(player, songs, s.lang), [player.earned, songs, s.lang])
  const current = selectedTune(tunes, room.soundtrack, active)
  const [sheet, open] = useState<Sheet | undefined>(highlight ? 'songs' : undefined)
  const [seat, pick] = useState(0)
  const [quiet, mute] = useState<number[]>([])
  const [theatre, expand] = useState(false)
  const [portrait, orient] = useState(false)
  const [tick, advance] = useState(0)
  const [moving, move] = useState(false)
  const [soundOff, notice] = useState(false)
  const backing = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const mic = useRoomMic(blocked)
  const ensemble = useEnsemble(blocked)
  const performance = usePerformance(blocked)
  const playing = ensemble.playing
  const hearing = mic.status === 'on'
  const asking = mic.status === 'asking'
  const stopped = !hearing && !playing && !asking && !ensemble.loading
  const reduced = s.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const calm = reduced || blocked || !!sheet
  const muted = s.mute || !s.volume
  const quietMode = hearing || asking
  const [loud, signal] = useState(false)
  const immersive = useRef(false)
  const playLabel = playing
    ? t('Stabdyti', 'Stop')
    : ensemble.loading
      ? t('Atšaukti', 'Cancel')
      : t('Groti', 'Play')
  const musicLabel = t('Mano muzika', 'My music')
  const micLabel = t('Šok pagal muziką', 'Dance to music')
  const playersLabel = t('Kas gros?', 'Who will play?')
  const leaveLabel = t('Rodyti mygtukus', 'Show controls')
  const change = (values: Partial<typeof room>) => update((prior) => amendRoom(prior, values))
  function clear() {
    ensemble.stop()
    performance.stop()
    mic.stop()
    mute([])
    ensemble.setMuted([])
    notice(false)
  }
  function close() {
    if (sheet === 'songs') clearHighlight()
    clear()
    open(undefined)
  }
  function edit(index: number) {
    clear()
    pick(index)
    open('band')
  }
  function play(tune: Tune) {
    clear()
    if (!tune.notes.length) return
    if (muted) {
      notice(true)
      return
    }
    ensemble.play(tune, members, true)
  }
  function choose(tune: Tune) {
    clearHighlight()
    change({ soundtrack: tune.id })
    open(undefined)
    play(tune)
  }
  function mix(index: number) {
    if (!playing) {
      edit(index)
      return
    }
    const next = quiet.includes(index) ? quiet.filter((i) => i !== index) : [...quiet, index]
    mute(next)
    ensemble.setMuted(next)
  }
  function cinema() {
    expand(true)
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      immersive.current = true
      void document.documentElement.requestFullscreen().catch(() => {
        immersive.current = false
      })
    }
  }
  function normal() {
    expand(false)
    if (immersive.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    immersive.current = false
  }
  useEffect(() => {
    function changed() {
      if (!document.fullscreenElement) {
        expand(false)
        immersive.current = false
      }
    }
    document.addEventListener('fullscreenchange', changed)
    return () => {
      document.removeEventListener('fullscreenchange', changed)
      if (immersive.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    }
  }, [])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (blocked || sheet || e.key !== 'Escape') return
      if (theatre) normal()
      else if (quietMode) clear()
      else home()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [blocked, sheet, theatre, quietMode, home])
  useEffect(() => {
    const size = new ResizeObserver(([entry]) =>
      orient(entry.contentRect.width < entry.contentRect.height * 1.03),
    )
    size.observe(stage.current!)
    return () => size.disconnect()
  }, [])
  // Walk to different marks in pairs, wave and silently rehearse while idle.
  useEffect(() => {
    if (!stopped || calm) {
      move(false)
      if (!stopped) advance(0)
      return
    }
    let finish = 0
    const walk = () => {
      advance((n) => n + 1)
      move(true)
      finish = window.setTimeout(() => move(false), 2350)
    }
    const first = window.setTimeout(walk, 3200)
    const cycle = window.setInterval(walk, 8800)
    return () => {
      clearTimeout(first)
      clearTimeout(finish)
      clearInterval(cycle)
    }
  }, [stopped, calm])
  useEffect(() => {
    const root = backing.current!
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('.salon-actor'))
    if (!playing && !hearing) {
      root.style.removeProperty('--beat')
      signal(false)
      nodes.forEach((node) => node.style.removeProperty('--pulse'))
      return
    }
    let frame = 0,
      previous = 0,
      until = 0,
      active = false
    function showBeat(now: number) {
      frame = requestAnimationFrame(showBeat)
      if (now - previous < 40) return
      previous = now
      const meter = mic.meter.current
      if (hearing) {
        if (meter.level > 0.045 || meter.pulse > 0.55) until = now + 750
        if (active !== until > now) {
          active = until > now
          signal(active)
        }
        root.style.setProperty('--level', meter.level.toFixed(2))
      }
      root.style.setProperty('--beat', (hearing ? meter.interval : ensemble.beatSeconds) + 's')
      if (!calm)
        nodes.forEach((node, i) => {
          const strength = hearing ? meter.pulse : ensemble.pulse(i)
          node.style.setProperty('--pulse', strength.toFixed(2))
        })
    }
    frame = requestAnimationFrame(showBeat)
    return () => cancelAnimationFrame(frame)
  }, [playing, hearing, members.length, calm, ensemble.pulse, ensemble.beatSeconds])
  const roam = stopped && !blocked && !reduced
  const order = walkingOrder(members.length, roam ? tick : 0, portrait)
  const lastOrder = walkingOrder(members.length, Math.max(0, tick - 1), portrait)
  const error =
    mic.status === 'denied'
      ? t(
          'Mikrofonas išjungtas. Leisk jį naudoti naršyklėje.',
          'Microphone denied. Allow it in your browser.',
        )
      : mic.status === 'unavailable'
        ? t(
            'Mikrofonas nepasiekiamas. Pabandyk atverti žaidimą naršyklėje.',
            'Microphone unavailable. Try opening the game in a browser.',
          )
        : ensemble.error
          ? t('Garsas neįkeltas. Bandyk dar kartą.', 'Sound unavailable. Try again.')
          : soundOff && muted
            ? t('Įjunk garsą viršuje.', 'Turn on sound above.')
            : ''
  const tip =
    error ||
    (!current.notes.length && !quietMode
      ? t('Tylus kūrinys. Pasirink kitą.', 'Silent piece. Choose another.')
      : '') ||
    (asking
      ? t('Laukiame leidimo…', 'Waiting for permission…')
      : hearing
        ? loud
          ? t('Girdžiu ritmą!', 'I hear the beat!')
          : t('Suplok arba paleisk muziką', 'Clap or play music')
        : playing
          ? t(
              'Paliesk muzikantą, kad nutildytum arba vėl išgirstum.',
              'Tap a player to mute or bring them back.',
            )
          : t('Paliesk draugą ir išrink jam instrumentą.', 'Tap a friend and choose an instrument.'))
  return (
    <main
      className={'salon' + (theatre ? ' cinema' : '') + (s.reduced ? ' calm' : '')}
      ref={stage}
      data-interior={active}
    >
      <div
        className="salon-world"
        ref={backing}
        style={{ backgroundImage: 'url(' + asset('/rooms/' + active + '.webp') + ')' }}
      >
        {!calm && s.effects && (
          <div className="salon-dust" aria-hidden>
            {Array.from({ length: 28 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + '%',
                  top: ((i * 19) % 73) + '%',
                  animationDelay: -i * 0.71 + 's',
                  animationDuration: 6 + (i % 8) + 's',
                }}
              />
            ))}
          </div>
        )}
        {room.furnished && <Furnishings layout={room.layout} />}
        <div className="salon-players">
          {members.map((_, i) => {
            const spot = position(i, members.length, portrait)
            const firstInRow = !i || position(i - 1, members.length, portrait).row !== spot.row
            return firstInRow && spot.rows > 1 && spot.row !== spot.rows - 1 ? (
              <div key={i} className="salon-riser" style={{ top: spot.y - 9 + '%' }} />
            ) : null
          })}
          {members.map((m, i) => {
            const spot = position(order[i], members.length, portrait)
            const still = quiet.includes(i)
            const name = m.name.trim() || animals[m.animal][s.lang]
            const label = name + ' · ' + choices[m.instrument].name[s.lang]
            const walking = roam && moving && (members.length === 1 || lastOrder[i] !== order[i])
            const soloX = roam && members.length === 1 ? [0, 18, 0, -18][tick % 4] : 0
            const x = spot.x + soloX
            const y = spot.y + (spot.rows === 1 ? Math.sin(i * 1.8) * 2 : 0)
            const left = members.length === 1 ? tick % 4 === 2 || tick % 4 === 3 : order[i] < lastOrder[i]
            const action = playing
              ? still
                ? 'idle'
                : 'play'
              : hearing
                ? loud
                  ? 'play'
                  : 'idle'
                : walking
                  ? 'walk'
                  : (tick + i) % 5 === 3
                    ? 'wave'
                    : (tick + i) % 4 === 0 || !tick
                      ? 'play'
                      : 'idle'
            return (
              <button
                className={
                  'salon-actor' +
                  (still ? ' silent' : '') +
                  (spot.rows > 1 ? ' dense' : '') +
                  (walking ? ' busy' : '')
                }
                key={i}
                data-member={i}
                aria-label={
                  playing ? (still ? t('Įjungti', 'Unmute') : t('Nutildyti', 'Mute')) + ' · ' + label : label
                }
                aria-pressed={playing ? !still : undefined}
                disabled={quietMode || theatre}
                onClick={() => mix(i)}
                style={
                  {
                    left: x + '%',
                    top: y + '%',
                    width: spot.width + '%',
                    zIndex: Math.round(y) + (walking && !left ? 1 : 0),
                    '--height-limit': spot.limit + 'cqh',
                  } as CSSProperties
                }
              >
                <span className="salon-figure" style={{ transform: walking && left ? 'scaleX(-1)' : '' }}>
                  <Artist {...m} action={action} reduced={calm} />
                </span>
                <span className="salon-tag">
                  {still && <VolumeX size={14} />}
                  {name}
                </span>
              </button>
            )
          })}
        </div>
        {hearing && (
          <span className="salon-meter" aria-hidden>
            <Mic />
            <i />
          </span>
        )}
      </div>
      {theatre ? (
        <button className="salon-return" aria-label={leaveLabel} onClick={normal}>
          <span>{leaveLabel}</span>
        </button>
      ) : (
        <>
          <header className="salon-head">
            <div>
              <IconButton title={t('Puošti', 'Decorate')} onClick={decorate}>
                <Armchair />
              </IconButton>
              <IconButton
                title={t('Rodyti baldus', 'Show furniture')}
                aria-pressed={!!room.furnished}
                onClick={() => change({ furnished: !room.furnished })}
              >
                <Settings2 />
              </IconButton>
            </div>
            <nav aria-label={t('Kambariai', 'Rooms')}>
              {roomNames.map((name, i) => {
                const Icon = [Castle, Flower2, MoonStar][i]
                return (
                  <button
                    key={i}
                    data-room={i}
                    aria-label={name[s.lang]}
                    aria-pressed={active === i}
                    onClick={() => {
                      clearHighlight()
                      switchRoom(i)
                    }}
                  >
                    <Icon />
                    <span>{name[s.lang]}</span>
                  </button>
                )
              })}
            </nav>
            <div>
              {!quietMode && <SoundButton />}
              <IconButton title={t('Visas ekranas', 'Full screen')} onClick={cinema}>
                <Maximize />
              </IconButton>
            </div>
          </header>
          <footer className="salon-panel">
            <div className="salon-tip" role="status">
              {tip}
            </div>
            <div className="salon-bar">
              {!quietMode && (
                <>
                  <IconButton
                    className="primary"
                    title={playLabel}
                    disabled={!current.notes.length}
                    onClick={() => {
                      if (!stopped) clear()
                      else play(current)
                    }}
                  >
                    {playing ? (
                      <Square fill="currentColor" />
                    ) : ensemble.loading ? (
                      <RotateCw className="spinning" />
                    ) : (
                      <Play fill="currentColor" />
                    )}
                  </IconButton>
                  <button
                    className="salon-song"
                    aria-label={musicLabel}
                    onClick={() => {
                      clear()
                      open('songs')
                    }}
                  >
                    <small>
                      <Music />
                      {musicLabel}
                    </small>
                    <strong>{current.title}</strong>
                  </button>
                  {current.edit && (
                    <IconButton
                      title={t('Atverti kompozitoriaus studijoje', 'Open in Composer’s Studio')}
                      onClick={() => compose(current.edit)}
                    >
                      <PencilLine />
                    </IconButton>
                  )}
                  <IconButton
                    title={t('Kitas kūrinys', 'Next piece')}
                    onClick={() => {
                      const start = tunes.indexOf(current) + 1
                      const next = [...tunes.slice(start), ...tunes.slice(0, start)].find(
                        (tune) => tune.notes.length,
                      )
                      if (next) choose(next)
                    }}
                  >
                    <SkipForward />
                  </IconButton>
                  <button className="salon-edit" onClick={() => edit(0)} aria-label={playersLabel}>
                    <UsersRound />
                    <span>{playersLabel}</span>
                  </button>
                </>
              )}
              <button
                className="salon-mic"
                aria-pressed={quietMode}
                onClick={() => {
                  clear()
                  if (!quietMode) open('mic')
                }}
                aria-label={quietMode ? t('Išjungti mikrofoną', 'Stop microphone') : micLabel}
              >
                {quietMode ? <MicOff /> : <Mic />}
                <span>
                  {quietMode ? t('Išjungti mikrofoną', 'Stop microphone') : t('Mikrofonas', 'Microphone')}
                </span>
              </button>
            </div>
          </footer>
        </>
      )}
      {sheet === 'mic' && (
        <Modal title={micLabel} onClose={close}>
          <div className="salon-permission">
            <Mic size={42} />
            <p>
              {t(
                'Paleisk muziką per kolonėlę arba suplok. Draugai judės pagal ritmą. Žaidimas tuo metu tylės.',
                'Play music through a speaker or clap. Friends move to the beat while the game stays silent.',
              )}
            </p>
            <p>
              {t(
                'Mikrofonas matuoja garsumą ir ritmą tik šiame įrenginyje. Garso neįrašome ir nesiunčiame.',
                'The microphone checks volume and rhythm on this device. No sound is saved or sent.',
              )}
            </p>
            <button
              className="btn primary"
              onClick={() => {
                open(undefined)
                void mic.start()
              }}
            >
              {t('Įjungti mikrofoną', 'Start microphone')}
            </button>
          </div>
        </Modal>
      )}
      {sheet === 'band' && (
        <BandPicker
          members={members}
          initial={seat}
          close={close}
          update={(band) => change({ band })}
          preview={ensemble.preview}
        />
      )}
      {sheet === 'songs' && (
        <Modal title={musicLabel} onClose={close}>
          <div className="salon-shelf">
            <MusicShelf
              {...{ tunes, current, favorites, active, listen, highlight }}
              favorite={(id) => update((h) => toggleFavorite(h, id))}
              select={choose}
              create={() => open('compose')}
            />
          </div>
        </Modal>
      )}
      {sheet === 'compose' && (
        <QuickComposer
          instrument={room.instrument}
          {...{ performance, close, draft }}
          count={songs.length}
          edit={(values) => update((h) => ({ ...h, draft: { ...h.draft, ...values } }))}
          save={(piece) => {
            const next = savePiece(readShelf(player.id), piece)
            if (!writeShelf(player.id, next)) return false
            setSongs(next.saved)
            update((h) => ({ ...h, draft: { title: '', pitches: [] } }))
            choose(pieceTune(piece, s.lang))
            reward('composer', 'piece')
            return true
          }}
        />
      )}
    </main>
  )
}
