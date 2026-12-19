import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Disc3,
  Heart,
  LibraryBig,
  Music2,
  Pause,
  PencilLine,
  Play,
  Plus,
  RotateCw,
  Sparkles,
  Undo2,
} from 'lucide-react'
import { noteColor, noteName, scale } from '../academy/notes'
import type { Piece } from '../composer/theory'
import { IconButton, Modal, useGame } from '../ui'
import { stock } from './decor'
import { instruments, roomNames, soloists, type SoloInstrument, type Draft, maxNotes } from './house'
import { makePiece, pieceTune, type Tune } from './music'
import type { usePerformance } from './usePerformance'
import Craft from './Craft'

type Performer = { avatar: number; instrument: SoloInstrument }
type Player = ReturnType<typeof usePerformance>

export function Transport({
  current,
  instrument,
  avatar,
  performance,
  open,
  compose,
}: Performer & {
  current: Tune
  performance: Player
  open: () => void
  compose: (id?: string) => void
}) {
  const { t, s, set } = useGame()
  const { status, stop, play } = performance
  const playing = status.state === 'playing' && status.target === 'room'
  const loading = status.state === 'loading'
  const retry = status.state === 'failed'
  const action = playing
    ? t('Pristabdyti', 'Pause')
    : loading
      ? t('Atšaukti', 'Cancel')
      : retry
        ? t('Bandyti dar kartą', 'Try again')
        : status.state === 'paused'
          ? t('Tęsti', 'Resume')
          : t('Groti', 'Play')
  const muted = s.mute || !s.volume
  const performer = soloists[avatar][s.lang] + ' · ' + stock[instrument].name[s.lang]
  const swap = t('Keisti muzikantą ar instrumentą', 'Change musician or instrument')
  return (
    <div className="home-transport">
      <IconButton
        title={action}
        className="primary"
        disabled={!current.notes.length}
        onClick={() => {
          if (loading || playing) stop(playing)
          else {
            if (muted) set({ mute: false, volume: s.volume || 0.6 })
            void play('room', instrument, current.notes, true, muted)
          }
        }}
      >
        {playing ? (
          <Pause fill="currentColor" />
        ) : loading || retry ? (
          <RotateCw className={loading ? 'spinning' : undefined} />
        ) : (
          <Play fill="currentColor" />
        )}
      </IconButton>
      <div>
        <strong title={current.title} role="status">
          {loading
            ? t('Ruošiamasi…', 'Getting ready…')
            : retry
              ? t('Garsas neįkeltas', 'Could not load sound')
              : current.title}
        </strong>
        <small>{current.notes.length ? performer : t('Tyli partija', 'Silent part')}</small>
        <span aria-hidden>
          <i style={{ width: (status.target === 'room' ? status.fraction * 100 : 0) + '%' }} />
        </span>
      </div>
      {current.edit && (
        <IconButton
          title={t('Atverti kompozitoriaus studijoje', 'Open in Composer’s Studio')}
          onClick={() => compose(current.edit)}
        >
          <PencilLine />
        </IconButton>
      )}
      <button className="home-soloist" aria-label={swap} title={swap} onClick={open}>
        <Craft id="velvet" avatar={avatar} />
        <ChevronDown />
      </button>
    </div>
  )
}

export function PerformerPicker({
  avatar,
  instrument,
  change,
  close,
}: Performer & {
  change: (choice: Partial<Performer>) => void
  close: () => void
}) {
  const { t, s } = useGame()
  return (
    <Modal title={t('Kas gros?', 'Who will play?')} onClose={close}>
      <div className="home-players">
        <div>
          {soloists.map((name, i) => (
            <button key={i} aria-pressed={i === avatar} onClick={() => change({ avatar: i })}>
              <Craft id="velvet" avatar={i} />
              <span>{name[s.lang]}</span>
            </button>
          ))}
        </div>
        <h3>{t('Rinkis instrumentą', 'Pick an instrument')}</h3>
        <div>
          {instruments.map((id) => (
            <button key={id} aria-pressed={id === instrument} onClick={() => change({ instrument: id })}>
              <Craft id={id} avatar={avatar} />
              {stock[id].name[s.lang]}
            </button>
          ))}
        </div>
        <p>
          {t(
            'Čia girdi vieną melodiją. Visos tavo kūrinio partijos lieka studijoje.',
            'Hear a solo here. All your parts stay in the Studio.',
          )}
        </p>
        <button className="btn primary" onClick={close}>
          <Check />
          {t('Pasirinkau', 'Done')}
        </button>
      </div>
    </Modal>
  )
}

export function QuickComposer({
  instrument,
  count,
  save,
  close,
  performance,
  draft,
  edit,
}: {
  draft: Draft
  edit: (values: Partial<Draft>) => void
  instrument: SoloInstrument
  count: number
  save: (piece: Piece) => boolean
  close: () => void
  performance: Player
}) {
  const { t, s } = useGame()
  const { pitches, title } = draft
  const record = (pitches: number[]) => edit({ pitches })
  const [error, failed] = useState(false)
  const { play, status, stop } = performance
  const placeholder = t('Mano daina ', 'My song ') + (count + 1)
  const ready = () => makePiece(title.trim() || placeholder, pitches, instrument)
  const length = maxNotes
  const running = status.target === 'keyboard' && (status.state === 'playing' || status.state === 'loading')
  return (
    <Modal title={t('Sukurk dainą', 'Write a song')} onClose={close}>
      <div className="home-quick">
        <p>
          {t(
            'Paliesk natas. Sukūręs dainą, išsaugok ją kambaryje!',
            'Tap the notes. Save your song to play it in this room!',
          )}
        </p>
        <div className="home-phrase">
          {Array.from({ length }, (_, i) => {
            const pitch = pitches[i]
            return (
              <span key={i} style={{ backgroundColor: pitch ? noteColor(pitch) : undefined }}>
                {pitch ? noteName(pitch, false, s.lang) : i + 1}
              </span>
            )
          })}
        </div>
        <div className="home-keyboard">
          {scale.map((pitch) => (
            <button
              key={pitch}
              style={{ backgroundColor: noteColor(pitch) }}
              disabled={pitches.length === length}
              onClick={() => {
                record([...pitches, pitch])
                void play('keyboard', instrument, [{ pitch, at: 0, length: 0.5 }])
              }}
            >
              {noteName(pitch, false, s.lang)}
            </button>
          ))}
        </div>
        <div className="home-audition">
          <IconButton
            title={t('Panaikinti natą', 'Undo note')}
            disabled={!pitches.length}
            onClick={() => {
              stop()
              record(pitches.slice(0, -1))
            }}
          >
            <Undo2 />
          </IconButton>
          <button
            className="btn"
            disabled={!pitches.length || s.mute || !s.volume}
            onClick={() => void play('keyboard', instrument, pieceTune(ready(), s.lang).notes)}
          >
            <Play />
            {t('Klausytis', 'Listen')}
          </button>
          {running && (
            <IconButton title={t('Stabdyti', 'Stop')} onClick={() => stop()}>
              <Pause />
            </IconButton>
          )}
        </div>
        <input
          aria-label={t('Dainos pavadinimas', 'Song title')}
          placeholder={placeholder}
          value={title}
          onChange={(e) => edit({ title: e.target.value })}
          maxLength={40}
        />
        {error && (
          <p role="alert">
            {t('Nepavyko išsaugoti. Patikrink naršyklės atmintį.', 'Could not save. Check browser storage.')}
          </p>
        )}
        {status.state === 'failed' && (
          <p role="alert">{t('Nepavyko įkelti garso. Pabandyk vėl.', 'Could not load sound. Try again.')}</p>
        )}
        <button className="btn primary" disabled={!pitches.length} onClick={() => failed(!save(ready()))}>
          <Check />
          {t('Išsaugoti kambaryje', 'Save in this room')}
        </button>
      </div>
    </Modal>
  )
}

export function MusicShelf({
  tunes,
  current,
  favorites,
  favorite,
  select,
  create,
  active,
  listen,
  highlight,
}: {
  highlight?: string
  tunes: Tune[]
  current: Tune
  favorites: string[]
  favorite: (id: string) => void
  select: (tune: Tune) => void
  create: () => void
  active: number
  listen: () => void
}) {
  const { t, s } = useGame()
  const [onlyHearts, filter] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = list.current
    const selected =
      box?.querySelector<HTMLDivElement>('.discovery') ?? box?.querySelector<HTMLDivElement>('.selected')
    if (!box || !selected) return
    const delta = selected.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (delta < 0 || delta + selected.clientHeight > box.clientHeight) box.scrollTop += delta
  }, [current.id, onlyHearts, highlight])
  const songs = onlyHearts ? tunes.filter((tune) => favorites.includes(tune.id)) : tunes
  const hearts = t('Tik mėgstamos', 'Favorites only')
  return (
    <>
      <div className="home-create">
        <button
          className="btn primary"
          aria-label={t('Sukurk dainą', 'Write a song')}
          onClick={() => {
            filter(false)
            create()
          }}
        >
          <Plus />
          <span>{t('Sukurk dainą', 'Write a song')}</span>
          <span>{t('Kurk', 'Write')}</span>
        </button>
        <IconButton title={hearts} aria-pressed={onlyHearts} onClick={() => filter(!onlyHearts)}>
          {onlyHearts ? <LibraryBig /> : <Heart />}
        </IconButton>
      </div>
      <p className="home-hint">
        {roomNames[active][s.lang]} ·{' '}
        {t('Paliesk dainą, kad ji čia skambėtų.', 'Tap a song to set it for this room.')}
      </p>
      <div
        className="home-list"
        ref={list}
        key={String(onlyHearts)}
        role="group"
        aria-label={t('Kambario muzika', 'Room music')}
      >
        {songs.length === 0 && (
          <p>{t('Paliesk širdelę prie mėgstamos dainos.', 'Tap the heart beside a favorite song.')}</p>
        )}
        {songs.map((tune) => {
          const liked = favorites.includes(tune.id)
          const chosen = current.id === tune.id
          const Icon = chosen
            ? Check
            : tune.kind === 'piece'
              ? Music2
              : tune.kind === 'discovery'
                ? Sparkles
                : Disc3
          return (
            <div
              key={tune.id}
              className={tune.id === highlight ? 'discovery' : chosen ? 'selected' : undefined}
            >
              <button onClick={() => select(tune)} aria-pressed={chosen} data-tune={tune.id}>
                <Icon />
                <span>
                  {tune.title}
                  <small>
                    {tune.id === highlight
                      ? t('Radai! Paliesk ir klausykis.', 'Found it! Tap to listen.')
                      : tune.source}
                  </small>
                </span>
              </button>
              <button
                aria-pressed={liked}
                aria-label={t('Mėgstama', 'Favorite') + ' · ' + tune.title}
                onClick={() => favorite(tune.id)}
              >
                <Heart fill={liked ? 'currentColor' : 'none'} />
              </button>
            </div>
          )
        })}
        {!onlyHearts && (
          <button className="btn" onClick={listen}>
            <Music2 />
            {t('Mėnulio ežeras', 'Moon Lake')}
          </button>
        )}
      </div>
    </>
  )
}
