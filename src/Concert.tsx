import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  Home,
  Info,
  ListMusic,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { asset } from './assets'
import { audio, type Song } from './music'
import { families, instruments } from './instruments'
import Stage from './Stage'
import type { StageProps } from './stage/concert'
import { IconButton, Slider, time, useGame } from './ui'
import { Fullscreen, SettingsButton, SoundButton } from './Menu'
import './concert.css'

const angles = ['front', 'eyes', 'top', 'orbit', 'cinema'] as const
const flip = (list: number[], id: number) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id]

export default function Concert({
  song,
  back,
  home,
  overlay,
}: {
  song: Song
  back: () => void
  home: () => void
  overlay: boolean
}) {
  const { s, t, open, p, update, reward } = useGame()
  const l = s.lang
  const [phase, setPhase] = useState<StageProps['phase']>(s.reduced ? 'idle' : 'intro')
  const [camera, angle] = useState<StageProps['camera']>('front')
  const [cameras, showCameras] = useState(false)
  const [mixer, showMixer] = useState(false)
  const [pick, select] = useState<number>()
  const [quiet, mute] = useState<number[]>([])
  const [solo, isolate] = useState<number>()
  const [vol, volume] = useState([1, 1, 1, 1, 1])
  const [silent, hush] = useState<number[]>([])
  const [at, position] = useState(0)
  const [level, setLevel] = useState(1)
  const autoResume = useRef(false)
  const names = [
    t('Scena', 'Stage'),
    t('Dirigento akimis', 'Conductor'),
    t('Iš viršaus', 'Overhead'),
    t('Laisva kamera', 'Orbit'),
    t('Kino režimas', 'Cinema'),
  ]
  const playing = phase === 'play'
  const muted = song.parts
    .filter(({ id }) => {
      const f = instruments[id].family
      return solo != null ? solo !== id : quiet.includes(id) || silent.includes(f) || !vol[f]
    })
    .map((a) => a.id)
  useEffect(() => {
    vol.forEach((v, f) => audio.group(f, level * (solo != null ? 1 : silent.includes(f) ? 0 : v)))
    song.parts.forEach(({ id }) => audio.mix(id, solo != null ? +(solo === id) : +!quiet.includes(id)))
  }, [vol, silent, solo, quiet, song, level])
  useEffect(() => {
    if (phase === 'intro') {
      audio.tuning()
      const timer = setTimeout(() => setPhase('idle'), 4200)
      return () => {
        clearTimeout(timer)
        audio.stop()
      }
    }
  }, [phase])
  useEffect(() => () => audio.stop(), [])
  function toggle() {
    if (playing) {
      audio.pause()
      position(audio.time())
      setPhase('pause')
    } else {
      audio.play(phase === 'pause' ? audio.time() : 0)
      setPhase('play')
    }
  }
  useEffect(() => {
    if (overlay) {
      autoResume.current = playing
      if (playing) toggle()
      if (phase === 'intro') setPhase('idle')
    } else if (autoResume.current) {
      autoResume.current = false
      if (phase === 'pause') toggle()
    }
  }, [overlay])
  useEffect(() => {
    if (!playing) return
    const handle = setInterval(() => {
      const now = audio.time()
      position(now)
      if (now >= song.duration) {
        clearInterval(handle)
        setPhase('end')
        audio.applause()
        reward('orchestra', song.id)
        if (!p.concerts.includes(song.id)) update({ concerts: [...p.concerts, song.id] })
      }
    }, 80)
    return () => clearInterval(handle)
  }, [playing])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (overlay || e.repeat) return
      if (e.key === 'Escape') {
        if (cameras) showCameras(false)
        else if (pick != null) select(undefined)
        else if (mixer) showMixer(false)
        else if (playing) toggle()
        else back()
      }
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        if (phase === 'intro') setPhase('idle')
        else toggle()
      }
    }
    function blur() {
      if (playing && !overlay) toggle()
    }
    function visibility() {
      if (document.hidden) blur()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', visibility)
    }
  })
  function choose(id: number) {
    showCameras(false)
    showMixer(false)
    if (phase === 'idle' || phase === 'intro') open(id)
    else select(id === pick ? undefined : id)
  }
  function restart() {
    position(0)
    audio.play()
    setPhase('play')
  }
  return (
    <main className="concert">
      <Stage
        {...{
          song,
          phase,
          camera,
          muted,
          overlay,
          lang: l,
          quality: s.quality,
          effects: s.effects,
          reduced: s.reduced,
        }}
        onPick={choose}
        onOrbit={() => {
          angle('orbit')
          showCameras(false)
        }}
      />
      <header className="concert-header">
        <div className="row">
          <IconButton title={t('Grįžti į kūrinius', 'Back to songs')} onClick={back}>
            <ArrowLeft />
          </IconButton>
          <div className="song-label">
            <h2>{song.title[l]}</h2>
            <span>{song.world[l]}</span>
          </div>
        </div>
        <div className="row">
          <div className="angles">
            <button
              className="btn"
              aria-expanded={cameras}
              title={t('Kamera', 'Camera')}
              onClick={() => showCameras(!cameras)}
            >
              <Camera />
              <span>{names[angles.indexOf(camera)]}</span>
              <ChevronDown />
            </button>
            {cameras && (
              <div className="pop">
                {angles.map((a, i) => (
                  <button
                    key={a}
                    onClick={() => {
                      angle(a)
                      showCameras(false)
                    }}
                  >
                    {names[i]}
                    {a === camera && <Check size={18} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <IconButton title={t('Instrumentai', 'Instruments')} onClick={() => open('catalog')}>
            <BookOpen />
          </IconButton>
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      {phase === 'end' ? (
        <div className="encore">
          <div className="sheet finish">
            <h2>{t('Bravo!', 'Bravo!')}</h2>
            <p>{song.title[l]}</p>
            <div className="row-center">
              <IconButton title={t('Meniu', 'Menu')} onClick={home}>
                <Home />
              </IconButton>
              <button className="btn" onClick={back}>
                <ListMusic />
                {t('Kūriniai', 'Songs')}
              </button>
              <button className="btn primary" onClick={restart}>
                <RotateCcw />
                {t('Pakartoti', 'Replay')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {mixer && (
            <section className="mixcard">
              <div className="row">
                <h3>{t('Garsas', 'Mixer')}</h3>
                <IconButton title={t('Uždaryti', 'Close')} onClick={() => showMixer(false)}>
                  <X />
                </IconButton>
              </div>
              {families.map((name, f) => {
                const enabled = song.parts.some(({ id }) => instruments[id].family === f)
                return (
                  <div key={f} className={'row family' + (!enabled ? ' inactive' : '')}>
                    <IconButton
                      title={name[l]}
                      disabled={!enabled || solo != null}
                      aria-pressed={silent.includes(f)}
                      onClick={() => hush(flip(silent, f))}
                    >
                      {silent.includes(f) || !vol[f] || !enabled ? <VolumeX /> : <Volume2 />}
                    </IconButton>
                    <label>
                      {name[l]}
                      <Slider
                        label={name[l]}
                        disabled={!enabled || solo != null}
                        value={enabled ? vol[f] : 0}
                        onChange={(v) => volume(vol.map((x, i) => (i === f ? v : x)))}
                      />
                    </label>
                  </div>
                )
              })}
              <div className="chips">
                {song.parts.map(({ id }) => (
                  <button key={id} onClick={() => choose(id)}>
                    {muted.includes(id) && <VolumeX size={15} />}
                    {instruments[id].name[l]}
                  </button>
                ))}
              </div>
            </section>
          )}
          <div className="console">
            {(playing || phase === 'pause') && !mixer && pick == null && solo == null && (
              <div
                className="concert-picker"
                role="group"
                aria-label={t('Paliesk instrumentą', 'Tap an instrument')}
              >
                {song.parts.map(({ id }) => (
                  <button
                    key={id}
                    aria-label={instruments[id].name[l]}
                    title={instruments[id].name[l]}
                    onClick={() => choose(id)}
                  >
                    <img alt="" src={asset('/thumbs/' + id + '.webp')} />
                    {muted.includes(id) && <VolumeX />}
                  </button>
                ))}
              </div>
            )}
            {pick != null ? (
              <div className="dock part">
                <strong>{instruments[pick].name[l]}</strong>
                <button className="btn" disabled={solo != null} onClick={() => mute(flip(quiet, pick))}>
                  {quiet.includes(pick) ? (
                    <>
                      <VolumeX />
                      {t('Įjungti', 'Unmute')}
                    </>
                  ) : (
                    <>
                      <Volume2 />
                      {t('Nutildyti', 'Mute')}
                    </>
                  )}
                </button>
                <button
                  className={'btn' + (solo === pick ? ' active' : '')}
                  aria-pressed={solo === pick}
                  onClick={() => isolate(solo === pick ? undefined : pick)}
                >
                  Solo
                </button>
                <IconButton title={t('Apie instrumentą', 'About instrument')} onClick={() => open(pick)}>
                  <Info />
                </IconButton>
                <IconButton title={t('Uždaryti', 'Close')} onClick={() => select(undefined)}>
                  <X />
                </IconButton>
              </div>
            ) : solo != null ? (
              <button className="btn active" onClick={() => isolate(undefined)}>
                Solo · {instruments[solo].name[l]} <X />
              </button>
            ) : (
              phase === 'idle' && (
                <span className="tip">
                  {t('Paliesk muzikantą ir susipažink!', 'Tap a musician to meet them!')}
                </span>
              )
            )}
            {phase === 'intro' ? (
              <button className="btn" onClick={() => setPhase('idle')}>
                {t('Praleisti įžangą', 'Skip intro')}
                <SkipForward />
              </button>
            ) : (
              <div className={'dock transport state-' + phase}>
                <IconButton
                  title={t('Garso pultas', 'Mixer')}
                  className={mixer ? 'active' : ''}
                  onClick={() => {
                    showMixer(!mixer)
                    select(undefined)
                  }}
                >
                  <SlidersHorizontal />
                </IconButton>
                {phase === 'idle' ? (
                  <button className="btn primary" onClick={toggle}>
                    <Play fill="currentColor" />
                    {t('Pradėti koncertą', 'Start concert')}
                  </button>
                ) : (
                  <>
                    <IconButton title={t('Iš naujo', 'Restart')} onClick={restart}>
                      <RotateCcw />
                    </IconButton>
                    <IconButton
                      className="primary"
                      title={playing ? t('Pristabdyti', 'Pause') : t('Tęsti', 'Resume')}
                      onClick={toggle}
                    >
                      {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                    </IconButton>
                    <span>{time(at)}</span>
                    <Slider
                      label={t('Kūrinio eiga', 'Position')}
                      value={at}
                      max={song.duration}
                      onChange={(v) => {
                        audio.play(v)
                        if (!playing) audio.pause()
                        position(v)
                      }}
                    />
                    <span>{time(song.duration)}</span>
                  </>
                )}
                <div className="row master">
                  <Volume2 size={20} />
                  <Slider label={t('Garsumas', 'Volume')} value={level} onChange={setLevel} />
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </main>
  )
}
