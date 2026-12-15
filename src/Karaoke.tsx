import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MicVocal,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { asset } from './assets.ts'
import { audio } from './music'
import { carols, lyrics, lineAt } from './karaoke'
import { Fullscreen, SoundButton } from './Menu'
import { IconButton, modes, time, useGame } from './ui'
import './karaoke.css'

type Status = 'idle' | 'preparing' | 'playing' | 'paused' | 'finished' | 'error'

export default function Karaoke({ home }: { home: () => void }) {
  const { s, t } = useGame()
  const [song, choose] = useState(carols[0])
  const [lang, setLang] = useState(s.lang)
  const [guide, setGuide] = useState(true)
  const [status, setStatus] = useState<Status>('idle')
  const [position, setPosition] = useState(0)
  const version = useRef(0)
  const lines = useMemo(() => lyrics(song, lang), [song, lang])
  const now = position - s.delay / 1000
  const playing = status === 'playing'
  const preparing = status === 'preparing'
  const finished = status === 'finished'
  const index = lineAt(lines, now)
  const countdown = position < 0 ? Math.ceil(-position) : 0
  const active = lines[index]
  const next = lines[index + 1]
  const label = playing
    ? t('Pristabdyti', 'Pause')
    : status === 'paused'
      ? t('Tęsti', 'Resume')
      : finished
        ? t('Dar kartą', 'Sing again')
        : preparing
          ? t('Ruošiama…', 'Preparing…')
          : status === 'error'
            ? t('Bandyti dar kartą', 'Retry')
            : t('Dainuoti', 'Sing')

  function reset() {
    version.current++
    audio.stop()
    setPosition(0)
    setStatus('idle')
  }
  useEffect(
    () => () => {
      version.current++
      audio.stop()
    },
    [],
  )
  useEffect(() => {
    if (!playing) return
    for (const part of song.parts) {
      if (part.role === 'theme' || part.role === 'answer') audio.mix(part.id, guide ? 0.85 : 0)
    }
  }, [song, guide, playing])

  useEffect(() => {
    if (!playing) return
    let frame = 0,
      last = -Infinity
    function tick() {
      const at = audio.time()
      if (Math.abs(at - last) >= 1 / 30 || at >= song.duration) {
        setPosition(at)
        last = at
      }
      if (at >= song.duration) {
        audio.stop()
        setStatus('finished')
        return
      }
      frame = requestAnimationFrame(tick)
    }
    function pauseIfHidden() {
      if (document.hidden) pause()
    }
    frame = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', pauseIfHidden)
    window.addEventListener('blur', pause)
    pauseIfHidden()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pauseIfHidden)
    }
  }, [song, playing])

  function pause() {
    audio.pause()
    setPosition(audio.time())
    setStatus('paused')
  }
  async function toggle() {
    if (preparing) return
    if (playing) return pause()
    const ticket = ++version.current
    try {
      if (status !== 'paused') {
        setStatus('preparing')
        await audio.prepare(song)
        if (ticket !== version.current) return
      }
      const at = finished || (status !== 'paused' && !position) ? -3 : position
      audio.play(at)
      setPosition(at)
      setStatus('playing')
    } catch (error) {
      if (ticket !== version.current) return
      console.error(error)
      setStatus('error')
    }
  }
  function seek(value: number) {
    const at = Math.max(0, Math.min(value, song.duration - 0.01))
    if (preparing) return
    if (playing) audio.play(at)
    else if (finished) setStatus('idle')
    setPosition(at)
  }
  // Use the calibrated onset of the first syllable in the target line.
  function jump(direction: number) {
    const target = lines[Math.max(0, Math.min(lines.length - 1, index + direction))]
    seek(target.start + s.delay / 1000)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible'))
      ) {
        e.preventDefault()
        void toggle()
      }
      if (e.target instanceof HTMLInputElement) return
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault()
        jump(e.code === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [status, song, index, playing ? 0 : position])
  return (
    <main className="sing" style={{ backgroundImage: 'url(' + asset('/worlds/' + song.id + '.webp') + ')' }}>
      {s.effects && !s.reduced && <div className="snowfall" aria-hidden />}
      <header>
        <div className="row">
          <IconButton title={t('Grįžti į meniu', 'Back to menu')} onClick={home}>
            <ArrowLeft />
          </IconButton>
          <h1>
            <MicVocal />
            {modes[2][s.lang]}
          </h1>
        </div>
        <div className="row">
          <div className="tabs" role="group" aria-label={t('Dainos žodžių kalba', 'Lyrics language')}>
            {([0, 1] as const).map((n) => (
              <button
                key={n}
                aria-pressed={lang === n}
                onClick={() => setLang(n)}
                lang={n ? 'en' : 'lt'}
                title={n ? 'English' : 'Lietuvių'}
              >
                {n ? 'EN' : 'LT'}
              </button>
            ))}
          </div>
          <SoundButton />
          <Fullscreen />
        </div>
      </header>
      <div className="sing-stage" lang={lang ? 'en' : 'lt'}>
        <div className="carol-label">
          <Sparkles />
          {song.title[lang]}
          <Sparkles />
        </div>
        <div className="lyric-display">
          {finished ? (
            <h2>{lang ? 'Merry Christmas!' : 'Linksmų Kalėdų!'}</h2>
          ) : (
            <h2 aria-label={active.text}>
              {active.syllables.map((syllable, i) => (
                <span
                  key={i}
                  className={
                    now < syllable.start
                      ? ''
                      : now < (active.syllables[i + 1]?.start ?? song.duration)
                        ? 'on'
                        : 'sung'
                  }
                >
                  {syllable.text}
                </span>
              ))}
            </h2>
          )}
          <p>{finished ? song.title[lang] : (next?.text ?? '♫')}</p>
        </div>
        <div className="sing-indicator" role="status">
          {countdown > 0 ? (
            <strong>{countdown}</strong>
          ) : status === 'error' ? (
            <span role="alert">{t('Nepavyko įkelti garso.', 'Audio failed to load.')}</span>
          ) : (
            <>
              {lines.map((_, n) => (
                <i key={n} className={index === n ? 'current' : n < index ? 'past' : ''} />
              ))}
            </>
          )}
        </div>
      </div>
      <div className="sing-player">
        <div className="sing-position">
          <span>{time(Math.max(0, position))}</span>
          <input
            aria-label={t('Dainos vieta', 'Song position')}
            type="range"
            min={0}
            max={song.duration}
            step={0.01}
            disabled={preparing}
            value={Math.max(0, position)}
            onChange={(e) => seek(+e.target.value)}
          />
          <span>{time(song.duration)}</span>
        </div>
        <div className="sing-controls">
          <IconButton title={t('Į pradžią', 'Restart')} onClick={reset}>
            <RotateCcw />
          </IconButton>
          <div className="row">
            <IconButton
              title={t('Ankstesnė eilutė', 'Previous line')}
              onClick={() => jump(-1)}
              disabled={index === 0 || preparing}
            >
              <ChevronLeft />
            </IconButton>
            <button
              className="btn primary"
              disabled={preparing}
              aria-keyshortcuts="Space"
              onClick={() => void toggle()}
            >
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
              {label}
            </button>
            <IconButton
              title={t('Kita eilutė', 'Next line')}
              onClick={() => jump(1)}
              disabled={!next || preparing}
            >
              <ChevronRight />
            </IconButton>
          </div>
          <button
            className={'btn guide' + (guide ? ' active' : '')}
            title={t('Melodijos pagalba', 'Guide melody')}
            aria-label={t('Melodijos pagalba', 'Guide melody')}
            aria-pressed={guide}
            onClick={() => setGuide((g) => !g)}
          >
            <Music2 />
            <span>{t('Melodija', 'Melody')}</span>
          </button>
        </div>
        <div className="sing-songs" role="group" aria-label={t('Dainos', 'Songs')}>
          {carols.map((item) => (
            <button
              key={item.id}
              aria-pressed={item === song}
              onClick={() => {
                if (song !== item) {
                  reset()
                  choose(item)
                }
              }}
            >
              <img src={asset('/worlds/' + item.id + '.webp')} alt="" />
              <span lang={lang ? 'en' : 'lt'}>{item.title[lang]}</span>
              <small>{time(item.duration)}</small>
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}
