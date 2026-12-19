import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Languages,
  MicVocal,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Repeat1,
  Turtle,
} from 'lucide-react'
import { useTrack } from './useTrack'
import { carols, lyrics, lineAt, carolTrack, countIn, languages } from './carols'
import { Fullscreen, SoundButton } from './Menu'
import { IconButton, modes, time, useGame } from './ui'
import Songbook, { LyricPicker, useSongScene } from './Songbook'
import './karaoke.css'

type Status = 'idle' | 'preparing' | 'playing' | 'paused' | 'finished' | 'error'

export default function Karaoke({ home }: { home?: () => void }) {
  const { s, t, set, reward } = useGame()
  const [song, choose] = useState(carols[0])
  const [lang, setLang] = useState(song.original)
  const [guide, setGuide] = useState(true)
  const [slow, setSlow] = useState(false)
  const [loop, setLoop] = useState<number>()
  const speed = slow ? 0.8 : 1
  const [status, setStatus] = useState<Status>('idle')
  const intro = countIn(song)
  const [position, setPosition] = useState(-intro)
  const guided = useRef<HTMLAudioElement>(null)
  const backing = useRef<HTMLAudioElement>(null)
  const track = guide ? guided : backing
  const guidedSource = useTrack(carolTrack(song, true))
  const backingSource = useTrack(carolTrack(song, false))
  const scene = useSongScene(song)
  const sourceReady = Boolean(scene && (guide ? guidedSource : backingSource))
  const version = useRef(0)
  const delay = Number.isFinite(s.delay) ? s.delay / 1000 : 0
  const volume = Number.isFinite(s.volume) ? Math.min(1, Math.max(0, s.volume)) : 0.78
  const lines = useMemo(() => lyrics(song, lang), [song, lang])
  const now = position - delay
  const playing = status === 'playing'
  const preparing = status === 'preparing'
  const finished = status === 'finished'
  // The media clock can land just before a boundary after a seek. Keep the
  // chosen line visible through rewinds, even with display latency enabled.
  const index = loop ?? lineAt(lines, now)
  const countdown = position < 0 && (playing || status === 'paused') ? Math.ceil((-3 * position) / intro) : 0
  const loopStart = loop === undefined ? undefined : lines[loop].start
  const loopEnd = loop === undefined ? undefined : (lines[loop + 1]?.start ?? song.duration)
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

  // Both mixes share the same count-in, arrangement and duration. Start a
  // native media element directly in the user gesture, including on iOS.
  useEffect(() => {
    for (const element of [guided.current!, backing.current!]) {
      element.muted = s.mute || !volume
      element.volume = volume
      element.defaultPlaybackRate = speed
      element.playbackRate = speed
      element.preservesPitch = true
    }
  }, [s.mute, volume, speed, guidedSource, backingSource])

  useEffect(() => {
    const elements = [guided.current!, backing.current!]
    return () => {
      version.current++
      for (const player of elements) player.pause()
    }
  }, [])

  function reset(to = song) {
    version.current++
    track.current!.pause()
    setLoop(undefined)
    setPosition(-countIn(to))
    setStatus('idle')
    if (to !== song) setLang(to.original)
    choose(to)
  }

  function pause() {
    version.current++
    const player = track.current!
    player.pause()
    setPosition(player.currentTime - intro)
    setStatus('paused')
  }

  function fail() {
    version.current++
    track.current!.pause()
    setStatus('error')
  }

  async function start(player: HTMLAudioElement, at: number) {
    const ticket = ++version.current
    setStatus('preparing')
    setPosition(at)
    try {
      // A stalled request can time out with no media error. Retry must
      // cancel that transfer and start a fresh one in the same gesture.
      if (player.error || status === 'error') player.load()
      const target = Math.max(0, at + intro)
      if (target !== player.currentTime) player.currentTime = target
      await player.play()
      if (ticket === version.current) setStatus('playing')
    } catch {
      if (ticket === version.current) fail()
    }
  }

  useEffect(() => {
    if (!preparing && !playing) return
    const player = track.current!
    let frame = 0
    let last = -Infinity
    function tick() {
      const at = player.currentTime - intro
      if (loopEnd !== undefined && loopStart !== undefined && (player.ended || at >= loopEnd)) {
        // Use the media clock for the boundaries even at practice speed.
        const ended = player.ended
        player.currentTime = intro + loopStart
        setPosition(loopStart)
        last = loopStart
        if (ended) void player.play().catch(fail)
      } else if (player.ended || at >= song.duration) {
        version.current++
        player.pause()
        setPosition(song.duration)
        setStatus('finished')
        reward('karaoke', song.id)
        return
      } else if (Math.abs(at - last) >= 1 / 30) {
        setPosition(at)
        last = at
      }
      frame = requestAnimationFrame(tick)
    }
    function onVisibilityChange() {
      if (document.hidden) pause()
    }
    function onPause() {
      // An interruption such as a phone call should offer Resume.
      if (player.paused && !player.ended && !player.error && player.currentTime < intro + song.duration)
        pause()
    }
    // A media request may remain pending without rejecting its play promise.
    const timeout = preparing ? window.setTimeout(fail, 12000) : undefined
    if (playing) {
      frame = requestAnimationFrame(tick)
      player.addEventListener('pause', onPause)
    }
    player.addEventListener('error', fail)
    document.addEventListener('visibilitychange', onVisibilityChange)
    onVisibilityChange()
    return () => {
      clearTimeout(timeout)
      cancelAnimationFrame(frame)
      player.removeEventListener('pause', onPause)
      player.removeEventListener('error', fail)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [song, track, playing, preparing, loopStart, loopEnd])

  function toggle() {
    if (preparing || !sourceReady) return
    if (playing) return pause()
    void start(track.current!, finished ? -intro : position)
  }

  function toggleGuide() {
    const nextTrack = guide ? backing : guided
    if (playing || preparing) {
      const player = track.current!
      const at = player.currentTime - intro
      player.pause()
      void start(nextTrack.current!, at)
    }
    setGuide(!guide)
  }

  function seek(value: number, keepLoop = false) {
    if (preparing) return
    if (!keepLoop) setLoop(undefined)
    const at = Math.max(0, Math.min(value, song.duration - 0.05))
    if (playing) track.current!.currentTime = at + intro
    else if (finished) setStatus('idle')
    setPosition(at)
  }
  function jump(direction: number) {
    const target = lines[Math.max(0, Math.min(lines.length - 1, index + direction))]
    seek(target.start + delay + 0.001)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      if (!home && e.code === 'Escape' && playing) pause()
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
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
  }, [status, song, index, track, sourceReady, delay, playing ? 0 : position])
  return (
    <main
      className={'sing' + (playing || preparing || status === 'paused' ? ' performing' : '')}
      style={{ backgroundImage: scene ? 'url(' + scene + ')' : undefined }}
    >
      <audio ref={guided} src={guidedSource} preload="auto" />
      <audio ref={backing} src={backingSource} preload="auto" />
      {s.effects && !s.reduced && <div className="snowfall" aria-hidden />}
      <header>
        <div className="row">
          {home ? (
            <IconButton title={t('Grįžti į meniu', 'Back to menu')} onClick={home}>
              <ArrowLeft />
            </IconButton>
          ) : (
            <IconButton
              title={t('English interface', 'Lietuviška sąsaja')}
              onClick={() => set({ lang: s.lang ? 0 : 1 })}
            >
              <Languages />
            </IconButton>
          )}
          <h1>
            <MicVocal />
            {modes[2][s.lang]}
          </h1>
        </div>
        <div className="row">
          <LyricPicker
            song={song}
            lang={lang}
            choose={(n) => {
              setLang(n)
              setLoop(undefined)
            }}
          />
          {volume ? (
            <SoundButton />
          ) : (
            <button type="button" className="btn" onClick={() => set({ mute: false, volume: 0.78 })}>
              {t('Įjungti garsą', 'Unmute')}
            </button>
          )}
          <Fullscreen />
        </div>
      </header>
      <div className="sing-stage" lang={languages[lang]}>
        <div className="carol-label" lang={languages[song.original]}>
          <Sparkles />
          {song.name}
          <Sparkles />
        </div>
        <small className="lyric-credit" lang={s.lang ? 'en' : 'lt'}>
          {lang === song.original
            ? t('Originalo kalba', 'Original language')
            : song.versions[lang].rights === 'project-lyrics'
              ? t('Žaidimo žodžiai', 'Game lyrics')
              : t('Vertimas', 'Translation')}{' '}
          ·{' '}
          {song.versions[lang].credit === 'Traditional'
            ? t('Tradicinė daina', 'Traditional song')
            : song.versions[lang].credit}
        </small>
        <div className="lyric-display">
          {finished ? (
            <h2>{t('Linksmų Kalėdų!', 'Merry Christmas!')}</h2>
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
          <p>{finished ? song.name : (next?.text ?? '♫')}</p>
        </div>
        <div className="sing-indicator" lang={s.lang ? 'en' : 'lt'} role="status">
          {preparing || !sourceReady ? (
            <span>{t('Ruošiama daina…', 'Loading song…')}</span>
          ) : countdown > 0 ? (
            <strong>{countdown}</strong>
          ) : status === 'error' ? (
            <span role="alert">
              {t('Patikrink garso leidimus ir bandyk dar kartą.', 'Check audio permissions and try again.')}
            </span>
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
          <div className="sing-training">
            <IconButton title={t('Į pradžią', 'Restart')} onClick={() => reset()}>
              <RotateCcw />
            </IconButton>
            <IconButton
              title={t('Lėčiau · 80 %', 'Slow down · 80%')}
              aria-pressed={slow}
              onClick={() => setSlow(!slow)}
            >
              {slow ? t('0,8×', '0.8×') : <Turtle />}
            </IconButton>
          </div>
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
              disabled={preparing || !sourceReady}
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
          <div className="sing-training">
            <IconButton
              title={t('Kartoti eilutę', 'Loop line')}
              aria-pressed={loop !== undefined}
              disabled={preparing || finished}
              onClick={() => {
                if (loop !== undefined) setLoop(undefined)
                else {
                  setLoop(index)
                  if (position >= 0) seek(active.start, true)
                }
              }}
            >
              <Repeat1 />
            </IconButton>
            <button
              className={'btn guide' + (guide ? ' active' : '')}
              title={t('Melodijos pagalba', 'Guide melody')}
              aria-label={t('Melodijos pagalba', 'Guide melody')}
              aria-pressed={guide}
              disabled={!guidedSource || !backingSource}
              onClick={toggleGuide}
            >
              <Music2 />
              <span>{t('Melodija', 'Melody')}</span>
            </button>
          </div>
        </div>
        <Songbook song={song} choose={(i) => reset(carols[i])} />
      </div>
    </main>
  )
}
