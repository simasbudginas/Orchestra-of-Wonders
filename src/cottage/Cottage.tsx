import { memo, useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import {
  ArrowLeft,
  Armchair,
  Award,
  Check,
  Disc3,
  FlipHorizontal2,
  Headphones,
  LibraryBig,
  LockKeyhole,
  Minus,
  Move,
  Music2,
  PawPrint,
  PencilLine,
  Plus,
  Shirt,
  Star,
  Trees,
  Undo2,
  X,
  Archive,
  Volume2,
} from 'lucide-react'
import Avatar from '../village/Avatar'
import { IconButton, useGame } from '../ui'
import { Fullscreen, SettingsButton, SoundButton } from '../Menu'
import { asset } from '../assets'
import { read, save } from '../save'
import { AcademySound } from '../academy/sound'
import { library } from '../composer/library'
import {
  stock,
  sections,
  ids,
  starter,
  restore,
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

function Room({ home, blocked, player, profiles, compose, listen }: Props) {
  const { t, s } = useGame()
  const storage = 'room.' + player.id
  const [layout, setLayout] = useState<Layout>(() =>
    restore(read(storage, { layout: starter }).layout, player.stars),
  )
  const [history, setHistory] = useState<Layout[]>([])
  const [section, browse] = useState<Section>('furniture')
  const [selected, select] = useState<Item>()
  const [books, shelf] = useState(false)
  const [tune, setTune] = useState<Item>()
  const [sound] = useState(() => new AcademySound())
  const [songs] = useState(() => library(player.id))
  const room = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>(undefined)
  const [preview, setPreview] = useState<Position>()
  const playId = useRef(0)
  const end = useRef<number>(undefined)
  const pos = selected && layout[selected]
  const label = (key: Item) => stock[key].name[s.lang]

  function silence() {
    playId.current++
    clearTimeout(end.current)
    sound.stop()
    setTune(undefined)
  }
  function cancel() {
    drag.current = undefined
    setPreview(undefined)
  }
  useEffect(() => {
    sound.options(s)
  }, [sound, s])
  useEffect(() => {
    if (blocked) {
      cancel()
      silence()
    }
  }, [blocked])
  useEffect(() => {
    function blur() {
      cancel()
      silence()
    }
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('blur', blur)
      playId.current++
      clearTimeout(end.current)
      sound.dispose()
    }
  }, [sound])
  useEffect(() => {
    function leave(event: globalThis.KeyboardEvent) {
      if (blocked || event.key !== 'Escape') return
      if (drag.current) cancel()
      else if (books) shelf(false)
      else home()
    }
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [home, books, blocked])
  useEffect(() => {
    save(storage, { layout })
  }, [storage, layout])

  async function play(id: Item) {
    silence()
    const instrument = stock[id].sound
    if (blocked || s.mute || instrument === undefined) return
    const ticket = playId.current
    try {
      await Promise.all([sound.unlock(), sound.prepare([instrument])])
      if (ticket !== playId.current) return
      setTune(id)
      const melody =
        id === 'drum'
          ? [60, 60, 60, 60]
          : id === 'violin'
            ? [76, 74, 72, 67]
            : id === 'harp'
              ? [60, 64, 67, 72, 76]
              : [60, 64, 67, 72]
      melody.forEach((pitch, i) => sound.note(pitch, instrument, 0.47, i * 0.23))
      end.current = window.setTimeout(() => setTune(undefined), melody.length * 230 + 410)
    } catch {
      /* Objects can still be placed when playback is unavailable. */
    }
  }

  function choose(id: Item) {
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
    choose(id)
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
    if (!finish) setPreview(moved ? point : undefined)
    else {
      cancel()
      if (moved) adjust(d.id, point)
      else void play(d.id)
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
          <IconButton title={t('Grįžti į žemėlapį', 'Back to map')} onClick={home}>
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
        <h1>{t('Muzikanto namai', 'Musician’s Cottage')}</h1>
        <div>
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      <div className="cottage-main">
        <div className="cottage-space">
          <div
            ref={room}
            className="cottage-room"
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
            {s.effects && !s.reduced && <span className="cottage-fire" />}
            {placed.map((id) => {
              const active = selected === id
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
                    (tune === id ? ' playing' : '')
                  }
                  aria-label={label(id)}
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
                      choose(id)
                      void play(id)
                    }
                  }}
                >
                  <span style={{ transform: p.flipped ? 'scaleX(-1)' : undefined }}>
                    <Craft id={id} avatar={player.avatar} />
                  </span>
                  {tune === id && <b aria-hidden>♫</b>}
                </button>
              )
            })}
          </div>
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
                {t('Pasirink daiktą ir nutempk jį į norimą vietą.', 'Choose an item and drag it into place.')}
              </span>
            )}
          </div>
        </div>
        <aside className="cottage-wardrobe">
          {books ? (
            <>
              <div className="cottage-heading">
                <h2>{t('Mano kūriniai', 'My music')}</h2>
                <IconButton title={t('Uždaryti biblioteką', 'Close library')} onClick={() => shelf(false)}>
                  <X />
                </IconButton>
              </div>
              <div className="cottage-songs">
                {!songs.length ? (
                  <div>
                    <LibraryBig />
                    {t(
                      'Išsaugok melodiją kompozitoriaus studijoje. Ją rasi čia.',
                      'Save a tune in the Composer’s Studio to find it here.',
                    )}
                  </div>
                ) : (
                  songs.map((song) => (
                    <button key={song.id} onClick={() => compose(song.id)}>
                      <Disc3 />
                      <span>
                        {song.title}
                        <small>{song.tempo} BPM</small>
                      </span>
                      <PencilLine />
                    </button>
                  ))
                )}
              </div>
              <button className="btn primary" onClick={() => compose()}>
                <Music2 />
                {t('Kurti muziką', 'Compose music')}
              </button>
              <button className="btn" onClick={listen}>
                <Headphones />
                {t('Mėnulio ežeras', 'Moon Lake')}
              </button>
            </>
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
                        <Craft id={id} avatar={player.avatar} />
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
              <button
                className="btn primary"
                onClick={() => {
                  select(undefined)
                  shelf(true)
                }}
              >
                <LibraryBig />
                {t('Mano muzika', 'My music')}
                {!!songs.length && ' · ' + songs.length}
              </button>
            </>
          )}
        </aside>
      </div>
    </main>
  )
}
