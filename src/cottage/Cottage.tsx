import { memo, useMemo, useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import {
  ArrowLeft,
  Castle,
  Flower2,
  MoonStar,
  Armchair,
  Award,
  Check,
  FlipHorizontal2,
  LibraryBig,
  LockKeyhole,
  Minus,
  Move,
  Music2,
  PawPrint,
  Plus,
  Shirt,
  Star,
  Trees,
  Undo2,
  Archive,
  Volume2,
} from 'lucide-react'
import Avatar from '../village/Avatar'
import { IconButton, useGame } from '../ui'
import { Fullscreen, SettingsButton, SoundButton } from '../Menu'
import { asset } from '../assets'
import { read, save } from '../save'
import { readShelf, savePiece, writeShelf } from '../composer/library'
import { roomNames, amendRoom, restoreHouse, toggleFavorite, type Room as RoomSettings } from './house'
import { homeTunes, pieceTune, selectedTune, type Tune } from './music'
import { usePerformance } from './usePerformance'
import { MusicShelf, PerformerPicker, QuickComposer, Transport } from './MusicShelf'
import RoomArt from './RoomArt'
import {
  stock,
  sections,
  ids,
  addItem,
  move,
  isOutfit,
  dimension,
  type Item,
  type Layout,
  type Position,
  type Section,
} from './decor'
import Drawing from './Craft'
import './cottage.css'
const Craft = memo(Drawing)
type Player = { id: string; name: string; avatar: number; stars: number }
type Props = {
  home: () => void
  blocked: boolean
  player: Player
  profiles: () => void
  compose: (id?: string) => void
  listen: () => void
  discovery?: string
}
const categories = {
  furniture: Armchair,
  music: Music2,
  pets: PawPrint,
  holiday: Trees,
  dress: Shirt,
  awards: Award,
}
type Drag = { id: Item; pointer: number; start: Position; x: number; y: number; rect: DOMRect }

// Absolute item positions are percentages of the inside of the frame.
function roomBounds(element: HTMLDivElement) {
  const { x, y } = element.getBoundingClientRect()
  return new DOMRect(x + element.clientLeft, y + element.clientTop, element.clientWidth, element.clientHeight)
}

export default function Cottage(props: Props) {
  return <Room key={props.player.id} {...props} />
}

function Room({ home, blocked, player, profiles, compose, listen, discovery }: Props) {
  const { t, s, player: participant, reward } = useGame()
  const storage = 'room.' + player.id
  const [house, update] = useState(() => restoreHouse(read(storage, {}), player.stars))
  const { active, rooms, favorites, draft } = house
  const { layout, soundtrack, instrument, avatar: assigned } = rooms[active]
  const avatar = assigned ?? player.avatar
  const [history, setHistory] = useState<Layout[]>([])
  const [section, browse] = useState<Section>('furniture')
  const [selected, select] = useState<Item>()
  const [books, shelf] = useState(true)
  const [highlight, focusTune] = useState(discovery)
  const [dialog, show] = useState<'performer' | 'compose'>()
  const [songs, setSongs] = useState(() => readShelf(player.id).saved)
  const tunes = useMemo(() => homeTunes(participant, songs, s.lang), [participant.earned, songs, s.lang])
  const current = selectedTune(tunes, soundtrack, active)
  const performance = usePerformance(blocked)
  const { status, stop: silence } = performance
  const playing = status.state === 'playing'
  const room = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>(undefined)
  const [preview, setPreview] = useState<Position>()
  const pos = selected && layout[selected]
  const label = (key: Item) => stock[key].name[s.lang]

  function change(values: Partial<RoomSettings>) {
    update((prior) => amendRoom(prior, values))
  }
  function setLayout(layout: Layout) {
    change({ layout })
  }
  function cancel() {
    drag.current = undefined
    setPreview(undefined)
  }
  function switchRoom(next: number) {
    if (next === active) return
    cancel()
    silence()
    select(undefined)
    setHistory([])
    focusTune(undefined)
    update((prior) => ({ ...prior, active: next }))
  }
  function chooseTune(tune: Tune) {
    focusTune(undefined)
    change({ soundtrack: tune.id })
    void performance.play('room', instrument, tune.notes)
  }
  function close() {
    silence()
    show(undefined)
  }
  function pickPerformer() {
    silence()
    show('performer')
  }
  useEffect(() => {
    if (blocked) cancel()
  }, [blocked])
  useEffect(() => {
    window.addEventListener('blur', cancel)
    return () => window.removeEventListener('blur', cancel)
  }, [])
  useEffect(() => {
    function leave(event: globalThis.KeyboardEvent) {
      if (blocked || dialog || event.key !== 'Escape') return
      if (drag.current) cancel()
      else if (!books) {
        select(undefined)
        shelf(true)
      } else home()
    }
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [home, books, blocked, dialog])
  useEffect(() => {
    save(storage, house)
  }, [storage, house])

  function play(id: Item) {
    if (stock[id].sound === undefined) return
    const melody =
      id === 'drum'
        ? [60, 60, 60, 60]
        : id === 'violin'
          ? [76, 74, 72, 67]
          : id === 'harp'
            ? [60, 64, 67, 72, 76]
            : [60, 64, 67, 72]
    void performance.play(
      id,
      id,
      melody.map((pitch, i) => ({ pitch, at: i * 0.23, length: 0.47 })),
    )
  }
  function choose(id: Item) {
    if (books) silence()
    browse(stock[id].group)
    shelf(false)
    select(id)
  }

  function commit(next: Layout) {
    if (next === layout) return
    setHistory((old) => [...old.slice(-29), layout])
    setLayout(next)
  }
  function undo() {
    const prev = history.at(-1)
    if (!prev) return
    cancel()
    silence()
    select(undefined)
    setHistory((entries) => entries.slice(0, -1))
    setLayout(prev)
  }
  function remove(id: Item) {
    if (isOutfit(id)) return
    const next = { ...layout }
    delete next[id]
    silence()
    commit(next)
    select(undefined)
  }
  function adjust(id: Item, change: Partial<Position>) {
    const before = layout[id]
    if (!before) return
    const after = move(id, { ...before, ...change })
    if (
      before.x !== after.x ||
      before.y !== after.y ||
      before.size !== after.size ||
      before.flipped !== after.flipped
    )
      commit({ ...layout, [id]: after })
  }
  function start(e: PointerEvent<HTMLButtonElement>, id: Item) {
    if (blocked || !room.current || e.button !== 0 || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      id,
      pointer: e.pointerId,
      start: layout[id]!,
      x: e.clientX,
      y: e.clientY,
      rect: roomBounds(room.current),
    }
    if (!books || !isOutfit(id)) choose(id)
  }
  function dragged(e: PointerEvent<HTMLButtonElement>, finish = false) {
    const d = drag.current
    if (!d || d.pointer !== e.pointerId) return
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y
    const moved = Math.abs(dx) + Math.abs(dy) > 4
    const point = move(d.id, {
      ...d.start,
      x: d.start.x + (dx / d.rect.width) * 100,
      y: d.start.y + (dy / d.rect.height) * 100,
    })
    if (!finish) {
      if (moved && books) choose(d.id)
      setPreview(moved ? point : undefined)
    } else {
      cancel()
      if (moved) adjust(d.id, point)
      else if (books && isOutfit(d.id)) pickPerformer()
      else play(d.id)
    }
  }
  function keys(e: KeyboardEvent<HTMLButtonElement>, id: Item) {
    if (blocked || drag.current) return
    const point = layout[id]!
    const step = e.shiftKey ? 6 : 1
    const deltas: Record<string, [number, number]> = {
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      remove(id)
    } else if (deltas[e.key]) {
      e.preventDefault()
      choose(id)
      const [x, y] = deltas[e.key]
      adjust(id, { x: point.x + x, y: point.y + y })
    }
  }
  const names = sections[section]
  const placed = ids.filter((id) => layout[id])
  const controls = !!pos && !!selected
  return (
    <main className="cottage">
      <header className="cottage-top">
        <div>
          <IconButton title={t('Grįžti', 'Back')} onClick={home}>
            <ArrowLeft />
          </IconButton>
          <button
            className="btn cottage-person"
            title={t('Keisti profilį', 'Switch profile')}
            aria-label={
              t('Keisti profilį', 'Switch profile') + ' · ' + player.name + ' · ' + player.stars + ' ★'
            }
            onClick={profiles}
          >
            <span>
              <Avatar avatar={player.avatar} />
            </span>
            <span>{player.name}</span>
            <b>
              <Star size={16} fill="currentColor" />
              {player.stars}
            </b>
          </button>
        </div>
        <h1>{t('Muzikanto namai', 'Musician’s Home')}</h1>
        <div>
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      <div className="cottage-main">
        <div className="cottage-space">
          <nav className="home-rooms" aria-label={t('Kambariai', 'Rooms')}>
            {roomNames.map((name, i) => {
              const Icon = [Castle, Flower2, MoonStar][i]
              return (
                <button key={i} data-room={i} aria-pressed={i === active} onClick={() => switchRoom(i)}>
                  <Icon />
                  {name[s.lang]}
                </button>
              )
            })}
          </nav>
          <div
            ref={room}
            className="cottage-room"
            data-interior={active}
            role="group"
            aria-label={t('Mano kambarys', 'My room')}
            style={{ backgroundImage: 'url(' + asset('/village/room.webp') + ')' }}
            onClick={(e) => {
              if (e.currentTarget !== e.target || !controls || blocked) return
              const rect = roomBounds(e.currentTarget)
              adjust(selected, {
                x: ((e.clientX - rect.x) / rect.width) * 100,
                y: ((e.clientY - rect.y) / rect.height) * 100 + dimension(selected, pos.size).height / 2,
              })
            }}
          >
            <RoomArt key={active} active={active} />
            {active === 0 && s.effects && !s.reduced && <span className="cottage-fire" />}
            {placed.map((id) => {
              const active = selected === id
              const performing =
                playing && (status.target === id || (isOutfit(id) && status.target === 'room'))
              const p = (active && preview) || layout[id]!
              const { width, height } = dimension(id, p.size)
              const hangs = ['medal', 'diploma', 'kite'].includes(id)
              return (
                <button
                  key={id}
                  className={
                    'cottage-object' +
                    (active ? ' picked' : '') +
                    (hangs ? ' wall' : '') +
                    (performing ? ' playing' : '')
                  }
                  aria-label={books && isOutfit(id) ? t('Keisti atlikėją', 'Change performer') : label(id)}
                  aria-pressed={active}
                  data-item={id}
                  style={{
                    left: p.x - width / 2 + '%',
                    top: p.y - height + '%',
                    width: width + '%',
                    height: height + '%',
                    zIndex: active && preview ? 1100 : id === 'rug' ? 1 : Math.round(p.y * 10) + 2,
                  }}
                  onPointerDown={(e) => start(e, id)}
                  onPointerMove={(e) => dragged(e)}
                  onPointerUp={(e) => dragged(e, true)}
                  onLostPointerCapture={cancel}
                  onPointerCancel={cancel}
                  onKeyDown={(e) => keys(e, id)}
                  onClick={(e) => {
                    if (!e.detail) {
                      if (books && isOutfit(id)) pickPerformer()
                      else {
                        choose(id)
                        play(id)
                      }
                    }
                  }}
                >
                  <span style={{ transform: p.flipped ? 'scaleX(-1)' : undefined }}>
                    <Craft
                      id={id}
                      avatar={avatar}
                      solo={isOutfit(id) ? instrument : undefined}
                      pitch={performing && !s.reduced ? status.pitch : undefined}
                    />
                  </span>
                  {performing && <b aria-hidden>♫</b>}
                </button>
              )
            })}
          </div>
          {books ? (
            <Transport {...{ current, instrument, avatar, performance, compose }} open={pickPerformer} />
          ) : (
            <div className="cottage-tools">
              <IconButton
                title={t('Atšaukti keitimą', 'Undo change')}
                disabled={!history.length}
                onClick={undo}
              >
                <Undo2 />
              </IconButton>
              {controls ? (
                <>
                  <span className="cottage-title">
                    <Move />
                    {label(selected)}
                  </span>
                  {stock[selected].sound !== undefined && (
                    <IconButton
                      title={t('Pagroti', 'Play')}
                      disabled={s.mute}
                      onClick={() => void play(selected)}
                    >
                      <Volume2 />
                    </IconButton>
                  )}
                  <IconButton
                    title={t('Sumažinti daiktą', 'Shrink item')}
                    disabled={pos.size <= 0.7}
                    onClick={() => adjust(selected, { size: +(pos.size - 0.1).toFixed(1) })}
                  >
                    <Minus />
                  </IconButton>
                  <IconButton
                    title={t('Padidinti daiktą', 'Enlarge item')}
                    disabled={pos.size >= 1.5}
                    onClick={() => adjust(selected, { size: +(pos.size + 0.1).toFixed(1) })}
                  >
                    <Plus />
                  </IconButton>
                  <IconButton
                    title={t('Apsukti', 'Flip')}
                    aria-pressed={pos.flipped}
                    onClick={() => adjust(selected, { flipped: !pos.flipped })}
                  >
                    <FlipHorizontal2 />
                  </IconButton>
                  {!isOutfit(selected) && (
                    <IconButton
                      title={t('Padėti į lentyną', 'Return to shelf')}
                      onClick={() => remove(selected)}
                    >
                      <Archive />
                    </IconButton>
                  )}
                  <IconButton
                    title={t('Baigti tvarkyti', 'Finish editing')}
                    onClick={() => select(undefined)}
                    className="primary"
                  >
                    <Check />
                  </IconButton>
                </>
              ) : (
                <span className="cottage-tip">
                  <Move />
                  {t(
                    'Pasirink daiktą ir nutempk jį į norimą vietą.',
                    'Choose an item and drag it into place.',
                  )}
                </span>
              )}
            </div>
          )}
        </div>
        <aside className="cottage-wardrobe">
          <nav className="home-modes" aria-label={t('Ką veiksi?', 'What will you do?')}>
            <button
              aria-pressed={books}
              onClick={() => {
                shelf(true)
                select(undefined)
              }}
            >
              <LibraryBig />
              {t('Mano muzika', 'My music')}
            </button>
            <button
              aria-pressed={!books}
              onClick={() => {
                silence()
                shelf(false)
              }}
            >
              <Armchair />
              {t('Puošti', 'Decorate')}
            </button>
          </nav>
          {books ? (
            <MusicShelf
              {...{ tunes, current, favorites, active, listen, highlight }}
              favorite={(id) => update((prior) => toggleFavorite(prior, id))}
              create={() => {
                silence()
                show('compose')
              }}
              select={chooseTune}
            />
          ) : (
            <>
              <nav className="cottage-tabs" aria-label={t('Daiktų grupės', 'Item categories')}>
                {(Object.keys(categories) as Section[]).map((key) => {
                  const Icon = categories[key]
                  return (
                    <button
                      key={key}
                      aria-label={sections[key][s.lang]}
                      title={sections[key][s.lang]}
                      aria-pressed={key === section}
                      onClick={() => {
                        browse(key)
                        select(undefined)
                      }}
                    >
                      <Icon />
                    </button>
                  )
                })}
              </nav>
              <div className="cottage-heading">
                <h2>{names[s.lang]}</h2>
                <span>
                  <Star fill="currentColor" size={16} />
                  {player.stars}
                </span>
              </div>
              <div key={section} className="cottage-choices">
                {ids
                  .filter((id) => stock[id].group === section)
                  .map((id) => {
                    const owned = player.stars >= stock[id].stars
                    const here = !!layout[id]
                    const cost = stock[id].stars
                    const name = label(id) + (owned ? '' : t(' · reikia ', ' · requires ') + cost + ' ★')
                    return (
                      <button
                        key={id}
                        disabled={!owned}
                        title={name}
                        aria-label={name}
                        aria-pressed={selected === id}
                        data-decor={id}
                        onClick={() => {
                          if (blocked) return
                          commit(addItem(layout, id, player.stars))
                          choose(id)
                          void play(id)
                        }}
                      >
                        <Craft id={id} avatar={avatar} />
                        <span>{label(id)}</span>
                        {here ? (
                          <b aria-hidden>
                            <Check />
                          </b>
                        ) : (
                          !owned && (
                            <b aria-hidden>
                              <LockKeyhole />
                              {cost}★
                            </b>
                          )
                        )}
                      </button>
                    )
                  })}
              </div>
              <p>
                {t(
                  'Rink žvaigždutes žaisdamas ir kurdamas muziką.',
                  'Earn stars by playing and making music.',
                )}
              </p>
            </>
          )}
        </aside>
      </div>
      {dialog === 'performer' && <PerformerPicker {...{ avatar, instrument, close }} change={change} />}
      {dialog === 'compose' && (
        <QuickComposer
          {...{ instrument, performance, close, draft }}
          count={songs.length}
          edit={(values) => update((prior) => ({ ...prior, draft: { ...prior.draft, ...values } }))}
          save={(piece) => {
            const next = savePiece(readShelf(player.id), piece)
            if (!writeShelf(player.id, next)) return false
            close()
            setSongs(next.saved)
            update((prior) => ({ ...prior, draft: { pitches: [], title: '' } }))
            chooseTune(pieceTune(piece, s.lang))
            reward('composer', 'piece')
            return true
          }}
        />
      )}
    </main>
  )
}
