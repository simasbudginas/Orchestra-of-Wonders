import { useEffect, useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Ear, LibraryBig, Play, Square, Star } from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { asset } from '../assets'
import { instruments } from '../instruments'
import { AcademySound } from '../academy/sound'
import useSequence from '../family/useSequence'
import { availableWorks, collectionProgress, melodyFor, works, type Work } from './works'
import './collection.css'

const tones = [25, 5, 26]
const task = (work: Work) => 'listen-' + work.id
const scale = [0.72, 1, 1.18]

export default function Collection({
  blocked,
  browse,
}: {
  blocked: boolean
  browse?: (query: string) => void
}) {
  const { player, s, t, reward } = useGame()
  const available = availableWorks(player)
  const { remaining } = collectionProgress(player)
  const heard = (work: Work) => !!player.earned['library:' + task(work)]
  const [selected, choose] = useState(() =>
    Math.max(
      0,
      available.findIndex((w) => !heard(w)),
    ),
  )
  const work = available[selected] ?? available[0]
  const [instrument, timbre] = useState(25)
  const [speed, tempo] = useState(1)
  const [soft, hush] = useState(false)
  const [sound] = useState(() => new AcademySound())
  const { playing, stop, play, step, error } = useSequence(sound, blocked)
  useEffect(() => {
    sound.options(s)
  }, [sound, s])
  useEffect(() => {
    function hide() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      sound.dispose()
    }
  }, [sound, stop])

  function go(index: number) {
    stop()
    choose((index + available.length) % available.length)
  }
  const time = 60 / work.bpm / scale[speed]
  // Listen to a short coherent phrase from the lead voice. Keep each
  // attack on the same timeline regardless of the chosen instrument.
  const length = Math.min(32, Math.ceil(work.total))
  function listen() {
    if (playing) return stop()
    const notes = melodyFor(work)
    // Transpose the full phrase together to preserve the intervals on flute.
    const bottom = Math.min(...notes.map((n) => n.pitch))
    const shift = instrument === 5 ? Math.max(0, Math.ceil((60 - bottom) / 12)) * 12 : 0
    void play(
      length,
      time,
      (beat, delay) => {
        if (beat) return
        notes.forEach((note, i) => {
          if (work.notes[i].at >= length) return
          const at = note.at / scale[speed]
          const duration = Math.min(length * time - at, (note.length / scale[speed]) * 0.94)
          sound.note(note.pitch + shift, instrument, duration, delay + at, soft ? 0.38 : 0.86)
        })
      },
      () => reward('library', task(work), 1),
      [instrument],
    )
  }
  const lang = s.lang
  const status = t('Atrakinta', 'Unlocked') + ' ' + available.length + ' / ' + works.length
  return (
    <article className="listening-room">
      <div
        className="listening-cover"
        style={{ backgroundImage: 'url(' + asset('/worlds/' + work.art + '.webp') + ')' }}
      >
        <div className="listening-shelf">
          <IconButton title={t('Ankstesnis kūrinys', 'Previous work')} onClick={() => go(selected - 1)}>
            <ChevronLeft />
          </IconButton>
          <label>
            <LibraryBig size={18} />
            {selected + 1} / {available.length}
            <select
              aria-label={t('Pasirink kūrinį', 'Select piece')}
              value={selected}
              onChange={(e) => go(+e.target.value)}
            >
              {available.map((item, i) => (
                <option value={i} key={item.id}>
                  {heard(item) ? '★ ' : ''}
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <IconButton title={t('Kitas kūrinys', 'Next work')} onClick={() => go(selected + 1)}>
            <ChevronRight />
          </IconButton>
        </div>
        <div className="listening-title" aria-live="polite">
          <h2>
            {heard(work) && <Star size={20} fill="currentColor" />} {work.title}
          </h2>
          <p>{work.composer === 'Traditional' ? t('Liaudies melodija', 'Traditional') : work.composer}</p>
          <small>
            {work.reference ? work.reference + ' · ' : ''}
            {t('Solo ištrauka', 'Solo excerpt')}
          </small>
        </div>
      </div>
      <div className="listening-lesson">
        <strong>{work.intro[lang]}</strong>
        <p>
          <Ear size={20} />
          {work.cue[lang]}
        </p>
        <div className="listening-controls">
          {tones.map((id) => (
            <button
              key={id}
              aria-pressed={instrument === id}
              onClick={() => {
                stop()
                timbre(id)
              }}
            >
              <img alt="" src={asset('/thumbs/' + id + '.webp')} />
              {instruments[id].name[lang]}
            </button>
          ))}
        </div>
        <div className="listening-controls">
          {[t('Lėčiau', 'Slower'), t('Įprastai', 'Normal'), t('Greičiau', 'Faster')].map((label, i) => (
            <button
              key={i}
              aria-pressed={speed === i}
              onClick={() => {
                stop()
                tempo(i)
              }}
            >
              {label}
            </button>
          ))}
          <button
            aria-pressed={soft}
            onClick={() => {
              stop()
              hush(!soft)
            }}
          >
            {t('Tyliau', 'Softer')}
          </button>
        </div>
        <button className="btn primary" disabled={blocked} onClick={listen}>
          {playing ? (
            <>
              <Square />
              {t('Stabdyti', 'Stop')}
            </>
          ) : (
            <>
              <Play fill="currentColor" />
              {t('Klausytis', 'Listen')}
            </>
          )}
        </button>
        {playing && <progress value={step + 1} max={length} aria-label={t('Ištrauka', 'Excerpt')} />}
        {error && (
          <small role="alert">
            {t('Garso įkelti nepavyko. Bandyk vėl.', 'The sound could not load. Try again.')}
          </small>
        )}
        {browse && (
          <button
            className="btn"
            onClick={() => {
              stop()
              browse(work.title)
            }}
          >
            <BookOpen />
            {t('Kūrinio istorijos', 'Stories for this piece')}
          </button>
        )}
        <details key={work.id}>
          <summary>{t('Sužinok daugiau', 'Discover more')}</summary>
          <p>{work.context[lang]}</p>
        </details>
        <small role="status">
          {status} ·{' '}
          {remaining
            ? t('Iki kito rinkinio liko užduočių', 'New tasks until the next pack') + ' · ' + remaining
            : t('Visi rinkiniai tavo!', 'All packs unlocked!')}
        </small>
        {!!remaining && (
          <small>
            {t(
              'Išklausyk naują ištrauką iki galo arba įveik naują užduotį.',
              'Finish a new excerpt or complete a new activity.',
            )}
          </small>
        )}
      </div>
    </article>
  )
}
