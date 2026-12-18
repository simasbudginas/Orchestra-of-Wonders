import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleHelp,
  Download,
  FileMusic,
  Music2,
  Pause,
  Pen,
  Play,
  Plus,
  Repeat2,
  Save,
  SlidersHorizontal,
  Square,
  Trash2,
  Undo2,
  Redo2,
  WandSparkles,
  CloudRain,
  Sun,
  MoonStar,
  Stars,
  Minus,
  Disc3,
} from 'lucide-react'
import { Fullscreen, SoundButton, SettingsButton } from '../Menu'
import { IconButton, Modal, Slider, useGame } from '../ui'
import { instruments } from '../instruments'
import { asset } from '../assets'
import { secretId } from '../village/secret'
import Piano from '../academy/Piano'
import {
  type Piece,
  type Track,
  type Tone,
  beatsOf,
  keyName,
  chordOptions,
  moods,
  harmony,
  scaleFor,
} from './theory'
import {
  changeKey,
  fresh,
  flatKey,
  hasNotes,
  lengthOf,
  maxBeats,
  players,
  readShelf,
  writeShelf,
  draftShelf,
  savePiece,
  secretPiece,
  type Shelf,
} from './library'
import { saveMidi, saveWav, printSheet } from './exports'
import Score, { DurationIcon } from './Score'
import Players from './Players'
import useConcert from './useConcert'
import './composer.css'

type Props = {
  home?: () => void
  playerId: string
  loadId?: string
  blocked: boolean
  onSave: (title: string) => void
}
type Panel = 'shelf' | 'mixer' | 'help' | 'download' | 'delete'
const durationNames = [
  [0.5, 'Aštuntinė', 'Eighth note'],
  [1, 'Ketvirtinė', 'Quarter note'],
  [1.5, 'Ketvirtinė su tašku', 'Dotted quarter'],
  [2, 'Pusinė', 'Half note'],
  [3, 'Pusinė su tašku', 'Dotted half'],
  [4, 'Sveikoji', 'Whole note'],
] as const
const moodsArt = [Sun, CloudRain, MoonStar, Stars]
const scenes = ['spring', 'night', 'king', 'joy']
const voices = ['p', 'mp', 'mf', 'f']
const dynamics = [0.32, 0.52, 0.78, 1]
const keys = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']

function InstrumentSelect({
  value,
  choose,
  disabled,
  label,
}: {
  value: number
  choose: (id: number) => void
  disabled?: boolean
  label: string
}) {
  const { s } = useGame()
  return (
    <select
      disabled={disabled}
      aria-label={label}
      value={value}
      onChange={(e) => {
        choose(Number(e.target.value))
        e.currentTarget.blur()
      }}
    >
      {players.map((id) => (
        <option key={id} value={id}>
          {instruments[id].name[s.lang]}
        </option>
      ))}
    </select>
  )
}

export default function Composer(props: Props) {
  return <Studio key={props.playerId + '-' + (props.loadId || '')} {...props} />
}

function Studio({ home, playerId, loadId, blocked, onSave }: Props) {
  const { s, t, set } = useGame()
  const [shelf, setShelf] = useState(() => readShelf(playerId))
  const [piece, edit] = useState<Piece>(() => {
    if (loadId === secretId) return secretPiece(t('Slapta melodija', 'Secret melody'))
    if (loadId) return shelf.saved.find((item) => item.id === loadId) ?? fresh()
    return [...shelf.drafts, ...shelf.saved].find((item) => item.id === shelf.active) ?? fresh()
  })
  const [expanded, expand] = useState(false)
  const [history, past] = useState<Piece[]>([])
  const [future, ahead] = useState<Piece[]>([])
  const [part, switchPart] = useState(0)
  const [selected, select] = useState(-1)
  const [beats, duration] = useState(1)
  const [gain, dynamic] = useState(0.78)
  const [octave, register] = useState(4)
  const [panel, show] = useState<Panel>()
  const [removing, remove] = useState<{ item: Piece; draft: boolean }>()
  const [busy, working] = useState(false)
  const [failure, failed] = useState(false)
  const [warning, warn] = useState(false)
  const [message, notify] = useState('')
  const [flash, ring] = useState<number>()
  const release = useRef<number>(undefined)
  const alert = useRef<number>(undefined)
  const concert = useConcert(piece, blocked || !!panel)
  const { running, time, loop, repeat, events, preview, stop, play, audition } = concert
  const track = piece.tracks[part]
  const notes = track.notes
  const valid = hasNotes(piece)
  const disabled = blocked || !!panel || running
  const flats = flatKey(piece)
  const beat = (time * piece.tempo) / 60
  const total = beatsOf(piece)
  const chords = useMemo(() => (piece.auto ? harmony(piece) : []), [piece])
  const current = events.find((e) => e.track === part && e.time <= time && e.time + e.duration > time)
  const titles = [
    t('Melodija', 'Melody'),
    t('Antroji partija', 'Second part'),
    t('Trečioji partija', 'Third part'),
  ]
  const saved = shelf.saved.find((item) => item.id === piece.id)
  const published = saved && JSON.stringify(saved) === JSON.stringify(piece)
  const ensemble = [
    ...new Set([
      track.instrument,
      ...piece.tracks.filter((tr) => tr.notes.length).map((tr) => tr.instrument),
      ...(piece.auto ? [4, 2] : []),
    ]),
  ]
  if (ensemble.length >= 3)
    [ensemble[0], ensemble[Math.floor(ensemble.length / 2)]] = [
      ensemble[Math.floor(ensemble.length / 2)],
      ensemble[0],
    ]
  const titleText = t('Mano melodija', 'My melody')
  function say(msg: string) {
    notify(msg)
    window.clearTimeout(alert.current)
    alert.current = window.setTimeout(() => notify(''), 2600)
  }
  useEffect(
    () => () => {
      window.clearTimeout(alert.current)
      window.clearTimeout(release.current)
    },
    [],
  )
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !blocked && !panel) {
        if (running) stop()
        else if (selected >= 0) select(-1)
        else home?.()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  })
  function persist(next: Shelf) {
    setShelf(next)
    const success = writeShelf(playerId, next)
    warn(!success)
    return success
  }
  function change(next: Piece, record = true) {
    if (record) {
      past([...history.slice(-39), piece])
      ahead([])
    }
    edit(next)
    persist(draftShelf(shelf, next))
  }
  function openPiece(next: Piece) {
    stop()
    edit(next)
    persist({ ...shelf, active: next.id })
    past([])
    ahead([])
    select(-1)
    switchPart(0)
    duration(1)
    register(4)
    dynamic(0.78)
    notify('')
    show(undefined)
  }
  function save(copy = false) {
    if (!valid) return
    const next = { ...piece, title: piece.title.trim() || titleText, ...(copy ? { id: fresh().id } : {}) }
    const result = savePiece(shelf, next)
    if (!persist(result)) {
      setShelf(shelf)
      return
    }
    if (copy) {
      past([])
      ahead([])
    }
    edit(next)
    say(t('Kūrinys išsaugotas!', 'Piece saved!'))
    onSave(next.title)
  }
  function discard() {
    if (!removing) return
    const {
      item: { id },
      draft,
    } = removing
    const next = {
      ...shelf,
      saved: draft ? shelf.saved : shelf.saved.filter((p) => p.id !== id),
      drafts: shelf.drafts.filter((p) => p.id !== id),
    }
    if (piece.id === id) {
      const replacement = next.saved.find((p) => p.id === id) ?? fresh()
      edit(replacement)
      select(-1)
      switchPart(0)
      past([])
      ahead([])
      next.active = replacement.id
    }
    persist(next)
    remove(undefined)
    show('shelf')
  }
  function revise(index: number, patch: Partial<Track>) {
    change({ ...piece, tracks: piece.tracks.map((tr, i) => (i === index ? { ...tr, ...patch } : tr)) })
  }
  function choosePart(i: number) {
    switchPart(i)
    select(-1)
  }
  function writeNotes(next: Tone[]) {
    if (lengthOf(next) > maxBeats) {
      say(t('Partijoje telpa 16 taktų.', 'Each part can hold 16 bars.'))
      return false
    }
    revise(part, { notes: next })
    return true
  }
  function strike(tone: Tone) {
    const pitch = tone.pitch
    if (pitch === null) return
    void audition(pitch, track.instrument, (60 * tone.beats) / piece.tempo, tone.gain * track.volume)
    window.clearTimeout(release.current)
    ring(pitch)
    release.current = window.setTimeout(() => ring(undefined), 430)
  }
  function enter(pitch: number | null) {
    if (disabled) return
    const tone = { pitch, beats, gain }
    if (writeNotes(selected < 0 ? [...notes, tone] : notes.map((n, i) => (i === selected ? tone : n)))) {
      select(-1)
      strike(tone)
    }
  }
  function pick(index: number) {
    if (index === selected || index === -1) {
      select(-1)
      return
    }
    const target = notes[index]
    select(index)
    duration(target.beats)
    dynamic(target.gain)
    if (target.pitch !== null) register(Math.min(5, Math.floor(target.pitch / 12) - 1))
    strike(target)
  }
  function adjust(patch: Partial<Tone>) {
    if (selected >= 0 && !writeNotes(notes.map((n, i) => (i === selected ? { ...n, ...patch } : n)))) return
    if (patch.beats !== undefined) duration(patch.beats)
    if (patch.gain !== undefined) dynamic(patch.gain)
  }
  function travel(back: boolean) {
    const queue = back ? history : future
    const target = queue.at(-1)
    if (!target) return
    if (back) {
      past(queue.slice(0, -1))
      ahead([...future, piece])
    } else {
      ahead(queue.slice(0, -1))
      past([...history, piece])
    }
    select(-1)
    change({ ...target, title: piece.title }, false)
  }
  function example() {
    const scale = scaleFor(piece.key, piece.mood)
    const example = [0, 2, 4, 5, 4, 2, 1, 0].map((degree, i) => ({
      pitch: scale[degree],
      gain: 0.78,
      beats: [1, 0.5, 0.5, 2, 0.5, 0.5, 1, 2][i],
    }))
    writeNotes(example)
  }
  async function exportPiece(kind: 'wav' | 'midi' | 'pdf') {
    const item = { ...piece, title: piece.title.trim() || titleText }
    working(true)
    failed(false)
    try {
      if (kind === 'wav') await saveWav(item)
      if (kind === 'midi') saveMidi(item)
      if (kind === 'pdf') printSheet(item, s.lang)
    } catch {
      failed(true)
    } finally {
      working(false)
    }
  }
  const renderMixer = () => (
    <div className="cp-panel">
      <div className="cp-keyselect">
        <label>
          {t('Tonacija', 'Key')}{' '}
          <select value={piece.key} onChange={(e) => change(changeKey(piece, +e.target.value))}>
            {keys.map((name, i) => (
              <option key={i} value={i}>
                {name}
                {[1, 2].includes(piece.mood) ? 'm' : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Pritarimas', 'Backing')}{' '}
          <input
            type="checkbox"
            checked={piece.auto}
            onChange={() => change({ ...piece, auto: !piece.auto })}
          />
        </label>
      </div>
      <p>
        {t(
          'Tonacijos keitimas perkelia visas partijas ir akordus aukščiau arba žemiau.',
          'Changing key transposes every part and chord.',
        )}
      </p>
      <h3>{t('Mano partijos', 'My parts')}</h3>
      {piece.tracks.map((tr, i) => (
        <div key={i} className="cp-channel">
          <button
            className={'btn' + (part === i ? ' primary' : '')}
            aria-pressed={part === i}
            onClick={() => {
              choosePart(i)
              show(undefined)
            }}
          >
            <Pen />
            {titles[i]} · {tr.notes.length}
          </button>
          <InstrumentSelect
            label={titles[i]}
            value={tr.instrument}
            choose={(instrument) => revise(i, { instrument })}
          />
          <div>
            <Slider
              label={titles[i]}
              value={tr.volume}
              step={0.05}
              onChange={(volume) => revise(i, { volume })}
            />
            <span>{Math.round(tr.volume * 100)}%</span>
          </div>
        </div>
      ))}
      {piece.auto && (
        <>
          <h3>{t('Arfos ir violončelės akordai', 'Harp and cello chords')}</h3>
          {!total ? (
            <p>
              {t('Įrašyk kelias natas, tada pasirink akordus.', 'Write some notes before choosing chords.')}
            </p>
          ) : (
            <div className="cp-chords">
              {chords.map((name, i) => (
                <label key={i}>
                  {t('Taktas', 'Bar')} {i + 1}
                  <select
                    value={piece.chords[i] || ''}
                    onChange={(e) => {
                      const values = Array.from(
                        { length: Math.max(i + 1, piece.chords.length) },
                        (_, j) => piece.chords[j] || '',
                      )
                      values[i] = e.target.value
                      change({ ...piece, chords: values })
                    }}
                  >
                    {chordOptions.map((c) => (
                      <option key={c} value={c}>
                        {c || 'Auto · ' + name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
        </>
      )}
      <button className="btn primary" onClick={() => show(undefined)}>
        {t('Grįžti į studiją', 'Back to studio')}
      </button>
    </div>
  )
  const renderEntries = (items: Piece[], draft: boolean) =>
    items.map((item) => (
      <div key={item.id} className="cp-entry">
        <button onClick={() => openPiece(item)}>
          <FileMusic />{' '}
          <span>
            <strong>{item.title || titleText}</strong>
            <small>
              {moods[item.mood][s.lang]} · {item.tempo} BPM · {keyName(item)}
            </small>
          </span>
        </button>
        <IconButton
          title={
            (draft ? t('Ištrinti juodraštį', 'Delete draft') : t('Ištrinti', 'Delete')) +
            ' ' +
            (item.title || titleText)
          }
          onClick={() => {
            remove({ item, draft })
            show('delete')
          }}
        >
          <Trash2 />
        </IconButton>
      </div>
    ))
  const dialogs = {
    mixer: t('Partijos ir akordai', 'Parts and chords'),
    shelf: t('Mano kūriniai', 'My music'),
    help: t('Kaip kurti muziką?', 'How do I compose?'),
    download: t('Atsisiųsti kūrinį', 'Download piece'),
    delete: removing?.draft
      ? t('Ištrinti juodraštį?', 'Delete this draft?')
      : t('Ištrinti kūrinį?', 'Delete this piece?'),
  }
  const status = warning
    ? t('Naršyklė neleidžia išsaugoti. Atsisiųsk kūrinį.', 'Storage unavailable. Download your piece.')
    : concert.error
      ? t('Garso nepavyko paleisti. Bandyk vėl.', 'Could not play audio. Try again.')
      : message ||
        (running
          ? t('Skamba', 'Playing') + ' · ' + (piece.title || titleText)
          : selected >= 0
            ? t(
                'Keisk natą klavišu arba spausk +, kad tęstum.',
                'Play a key to replace the note or press + to continue.',
              )
            : notes.length
              ? t('Pasirink natą penklinėje ir pakeisk ją.', 'Select a note on the staff to change it.')
              : t('Sukurk savo melodiją!', 'Make your own melody!'))
  return (
    <main className="composer">
      <div
        className="cp-world"
        style={{ backgroundImage: 'url(' + asset('/worlds/' + scenes[piece.mood] + '.webp') + ')' }}
      />
      <header className="cp-head">
        <div className="row">
          {home ? (
            <IconButton title={t('Grįžti', 'Back')} onClick={home}>
              <ArrowLeft />
            </IconButton>
          ) : (
            <IconButton title={t('English', 'Lietuvių')} onClick={() => set({ lang: s.lang ? 0 : 1 })}>
              {s.lang ? 'EN' : 'LT'}
            </IconButton>
          )}
          <IconButton title={t('Pagalba', 'Help')} onClick={() => show('help')}>
            <CircleHelp />
          </IconButton>
        </div>
        <h1>{t('Kompozitoriaus studija', 'Composer’s Studio')}</h1>
        <div className="row">
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      <div className="cp-desk" data-simple={!expanded}>
        <div className="cp-book">
          <label>
            <Pen />
            <input
              aria-label={t('Kūrinio pavadinimas', 'Piece title')}
              value={piece.title}
              maxLength={54}
              disabled={running}
              placeholder={titleText}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  e.stopPropagation()
                  e.currentTarget.blur()
                }
              }}
              onChange={(e) => change({ ...piece, title: e.target.value }, false)}
            />
          </label>
          <button className="btn" onClick={() => openPiece(fresh())}>
            <Plus />
            {t('Naujas', 'New')}
          </button>
          <button className="btn" onClick={() => show('shelf')}>
            <BookOpen />
            {t('Mano kūriniai', 'My music')}
          </button>
          <button disabled={!valid || published || running} className="btn primary" onClick={() => save()}>
            {published ? <Check /> : <Save />}
            {published ? t('Išsaugota', 'Saved') : t('Išsaugoti', 'Save')}
          </button>
          <IconButton
            title={dialogs.download}
            disabled={!valid || busy}
            onClick={() => {
              failed(false)
              show('download')
            }}
          >
            <Download />
          </IconButton>
        </div>
        <div className="cp-paper">
          <Players
            ids={ensemble}
            events={events}
            time={time}
            playing={running}
            tempo={piece.tempo}
            preview={preview}
          />
          <div className="cp-manuscript">
            <div className="cp-meter">
              <strong>
                {titles[part]} · {keyName(piece)}
              </strong>
              {!notes.length && (
                <button disabled={running} onClick={example}>
                  <WandSparkles />
                  {t('Pavyzdys', 'Example')}
                </button>
              )}
              <span>
                {Math.ceil(lengthOf(notes) / 4)} / 16 {t('taktų', 'bars')}
              </span>
            </div>
            <Score
              notes={notes}
              onPick={pick}
              selected={selected}
              playing={running}
              beat={beat}
              chords={chords}
              flats={flats}
            />
          </div>
        </div>
        <div className="cp-transport">
          <button
            className="btn primary"
            disabled={!events.length}
            onClick={
              running
                ? stop
                : () => {
                    select(-1)
                    if (s.mute || !s.volume) set({ mute: false, volume: s.volume || 0.78 })
                    void play()
                  }
            }
          >
            {running ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
            {running ? t('Stabdyti', 'Stop') : t('Groti', 'Play')}
          </button>
          <IconButton
            title={t('Kartoti', 'Loop')}
            className={loop ? 'active' : ''}
            aria-pressed={loop}
            onClick={() => repeat(!loop)}
          >
            <Repeat2 />
          </IconButton>
          <label
            className="cp-speed"
            onPointerUp={(e) => {
              if (e.target instanceof HTMLInputElement) e.target.blur()
            }}
          >
            <Slider
              label={t('Tempas', 'Tempo')}
              min={48}
              max={180}
              value={piece.tempo}
              onChange={(tempo) => change({ ...piece, tempo })}
              disabled={running}
            />
            <b>{piece.tempo} BPM</b>
          </label>
          <div className="cp-moods" role="group" aria-label={t('Nuotaika', 'Mood')}>
            {moods.map((name, i) => {
              const Symbol = moodsArt[i]
              return (
                <button
                  key={i}
                  aria-pressed={i === piece.mood}
                  disabled={running}
                  onClick={() => {
                    if (piece.mood !== i) change({ ...piece, mood: i })
                  }}
                >
                  <Symbol />
                  {name[s.lang]}
                </button>
              )
            })}
          </div>
          <button
            className={'btn cp-auto' + (piece.auto ? ' active' : '')}
            disabled={running}
            aria-pressed={piece.auto}
            onClick={() => change({ ...piece, auto: !piece.auto })}
          >
            <WandSparkles />
            {t('Pritarimas', 'Backing')}
          </button>
        </div>
        <div className="cp-tools">
          <InstrumentSelect
            label={t('Instrumentas', 'Instrument')}
            value={track.instrument}
            disabled={running}
            choose={(instrument) => revise(part, { instrument })}
          />
          <button className="btn" onClick={() => show('mixer')} disabled={running}>
            <SlidersHorizontal />
            {t('Partijos', 'Parts')}
          </button>
          <div className="cp-durations" role="group" aria-label={t('Trukmė', 'Duration')}>
            {durationNames.map((row) => (
              <button
                key={row[0]}
                aria-label={row[s.lang + 1].toString()}
                title={row[s.lang + 1].toString()}
                disabled={running}
                aria-pressed={beats === row[0]}
                onClick={() => adjust({ beats: row[0] })}
              >
                <DurationIcon beats={row[0]} />
              </button>
            ))}
          </div>
          <button className="btn" disabled={running} onClick={() => enter(null)}>
            <Pause />
            {t('Pauzė', 'Rest')}
          </button>
          <select
            value={gain}
            disabled={running}
            aria-label={t('Dinamika', 'Dynamics')}
            className="cp-gain"
            onChange={(e) => {
              adjust({ gain: +e.target.value })
              e.currentTarget.blur()
            }}
          >
            {dynamics.map((v, i) => (
              <option key={v} value={v}>
                {voices[i]}
              </option>
            ))}
          </select>
          <div className="cp-edit">
            <IconButton
              disabled={!history.length || running}
              title={t('Atšaukti', 'Undo')}
              onClick={() => travel(true)}
            >
              <Undo2 />
            </IconButton>
            <IconButton
              disabled={!future.length || running}
              title={t('Grąžinti', 'Redo')}
              onClick={() => travel(false)}
            >
              <Redo2 />
            </IconButton>
            <IconButton
              disabled={!notes.length || running}
              title={t('Pašalinti natą', 'Remove note')}
              onClick={() => {
                writeNotes(notes.filter((_, i) => i !== (selected >= 0 ? selected : notes.length - 1)))
                select(-1)
              }}
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
        <div className="cp-hint">
          <span role="status">{status}</span>
          <button
            type="button"
            className="btn cp-more"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            <SlidersHorizontal />
            {expanded ? t('Mažiau', 'Less') : t('Daugiau', 'More')}
          </button>
          <label>
            {t('Oktava', 'Octave')}
            <button
              aria-label={t('Oktava žemiau', 'Octave down')}
              disabled={octave === 3 || running}
              onClick={() => register(octave - 1)}
            >
              <Minus />
            </button>
            {octave}
            <button
              aria-label={t('Oktava aukščiau', 'Octave up')}
              disabled={octave === 5 || running}
              onClick={() => register(octave + 1)}
            >
              <Plus />
            </button>
          </label>
        </div>
        <Piano
          low={(octave + 1) * 12}
          high={(octave + 2) * 12}
          onNote={enter}
          highlight={running ? current?.pitch : flash}
          disabled={disabled}
          labels
          colors
          flats={flats}
        />
      </div>
      {panel && (
        <Modal
          wide={panel === 'mixer'}
          title={dialogs[panel]}
          onClose={() => show(panel === 'delete' ? 'shelf' : undefined)}
        >
          {panel === 'mixer' && renderMixer()}
          {panel === 'shelf' && (
            <div className="cp-panel">
              <div className="row-center">
                <button className="btn" onClick={() => openPiece(fresh())}>
                  <Plus />
                  {t('Naujas', 'New')}
                </button>
                <button
                  disabled={!valid}
                  className="btn primary"
                  onClick={() => {
                    save(true)
                    show(undefined)
                  }}
                >
                  <Save />
                  {t('Išsaugoti kopiją', 'Save a copy')}
                </button>
              </div>
              <h3>{t('Išsaugoti kūriniai', 'Saved pieces')}</h3>
              {!shelf.saved.length && (
                <p>{t('Sukurk melodiją ir spausk „Išsaugoti“.', 'Make a melody and press Save.')}</p>
              )}
              {renderEntries(shelf.saved, false)}
              {!!shelf.drafts.length && (
                <>
                  <h3>{t('Juodraščiai', 'Drafts')}</h3>
                  {renderEntries(shelf.drafts, true)}
                </>
              )}
            </div>
          )}
          {panel === 'delete' && (
            <div className="cp-panel">
              <p>{removing?.item.title || titleText}</p>
              <p>
                {removing?.draft
                  ? t('Ištrinsi tik juodraštį.', 'Only the draft will be deleted.')
                  : t('Ištrinsi šį kūrinį ir jo juodraštį.', 'This removes the piece and its draft.')}
              </p>
              <div className="row-center">
                <button className="btn" onClick={() => show('shelf')}>
                  {t('Atšaukti', 'Cancel')}
                </button>
                <button className="btn primary" onClick={discard}>
                  {t('Ištrinti', 'Delete')}
                </button>
              </div>
            </div>
          )}
          {panel === 'download' && (
            <div className="cp-panel">
              <p>
                {piece.title || titleText} · {keyName(piece)} · {piece.tempo} BPM
              </p>
              <button
                className="btn primary"
                disabled={busy || !events.length}
                onClick={() => void exportPiece('wav')}
              >
                <Disc3 /> WAV · {t('Garso įrašas', 'Audio recording')}
              </button>
              <button
                className="btn"
                disabled={busy || !events.length}
                onClick={() => void exportPiece('midi')}
              >
                <Music2 /> MIDI · {t('Instrumentų partijos', 'Instrument parts')}
              </button>
              <button className="btn" disabled={busy} onClick={() => void exportPiece('pdf')}>
                <FileMusic /> PDF · {t('Natos', 'Sheet music')}
              </button>
              {busy && <p role="status">{t('Ruošiamas įrašas…', 'Rendering audio…')}</p>}
              {failure && (
                <p role="alert">
                  {t(
                    'Nepavyko sukurti failo. Patikrink garso leidimus.',
                    'Could not create file. Check audio permissions.',
                  )}
                </p>
              )}
            </div>
          )}
          {panel === 'help' && (
            <div className="cp-panel">
              <h3>{t('Pirmoji melodija', 'First melody')}</h3>
              <p>
                {t(
                  'Paliesk klavišus arba spausk A, S, D, F, G, H, J, K. Gali išbandyti „Pavyzdį“. Pasirink nuotaiką ir spausk „Groti“. Pritarimas prideda arfą ir violončelę.',
                  'Tap keys or use A, S, D, F, G, H, J, K. Try the Example, choose a mood and press Play. Backing adds harp and cello.',
                )}
              </p>
              <h3>{t('Keisk natas', 'Edit notes')}</h3>
              <p>
                {t(
                  'Pasirink natą penklinėje. Keisk trukmę, dinamiką nuo p iki f ar aukštį klavišu. Norėdamas tęsti, spausk + penklinėje. Pauzė prideda tylos.',
                  'Pick a note on the staff. Change its length, its dynamics from p to f or play a new pitch. Press + on the staff to append. Rest adds silence.',
                )}
              </p>
              <h3>{t('Suburk ansamblį', 'Build an ensemble')}</h3>
              <p>
                {t(
                  'Skiltyje „Partijos“ pasirink kitą instrumentą, pakeisk tonaciją arba akordus. Kiekviena partija prasideda tuo pačiu metu ir gali užimti 16 taktų.',
                  'In Parts, add an instrument or change the key and chords. Each part starts at the same time and can span 16 bars.',
                )}
              </p>
              <p>
                {t(
                  'Juodraščiai saugomi šioje naršyklėje. Spausk „Išsaugoti“, kad kūrinys patektų į „Mano kūrinius“.',
                  'Drafts stay in this browser. Press Save to add a piece to My music.',
                )}
              </p>
            </div>
          )}
        </Modal>
      )}
    </main>
  )
}
