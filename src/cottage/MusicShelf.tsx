import { useEffect, useRef, useState } from 'react'
import { Check, Disc3, Heart, LibraryBig, Music2, Pause, Play, Plus, Sparkles, Undo2 } from 'lucide-react'
import { noteColor, noteName, scale } from '../academy/notes'
import type { Piece } from '../composer/theory'
import { IconButton, Modal, useGame } from '../ui'
import { roomNames, type SoloInstrument, type Draft, maxNotes } from './house'
import { makePiece, pieceTune, type Tune } from './music'
import type { usePerformance } from './usePerformance'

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
  performance: ReturnType<typeof usePerformance>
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
  const [query, search] = useState('')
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
  const songs = tunes.filter(
    (tune) =>
      (!onlyHearts || favorites.includes(tune.id)) &&
      (tune.title + ' ' + tune.source).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )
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
      <input
        type="search"
        value={query}
        aria-label={t('Dainų paieška', 'Search songs')}
        placeholder={t('Ieškok kūrinio ar autoriaus', 'Search by title or composer')}
        onChange={(e) => search(e.target.value)}
      />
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
          <p>
            {query
              ? t('Nieko neradome.', 'No matches.')
              : t('Paliesk širdelę prie mėgstamos dainos.', 'Tap the heart beside a favorite song.')}
          </p>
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
