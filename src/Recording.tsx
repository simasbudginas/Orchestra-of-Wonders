import { useEffect, useRef, useState } from 'react'
import { Disc3, Pause, Play, RotateCcw } from 'lucide-react'
import library from './music/waves.json'
import { time, useGame } from './ui'
import { useTrack } from './useTrack'
import './recording.css'

const artists: Record<keyof typeof library, string> = {
  spring: 'John Harrison · Wichita State University Chamber Players',
  night: 'Advent Chamber Orchestra',
  joy: 'United States Navy Band',
  bells: 'Starlifter & Roots in Blue',
  wish: 'United States Navy Band',
  cancan: 'Musopen · Mono',
  king: 'Musopen Symphony Orchestra',
  tell: 'United States Marine Band',
  birthday: 'Tom Kincaid · Jazz Trio',
  fairy: 'Free Classical Music',
}

// An independent performance has its own clock, separate from the playable
// arrangement. Use its actual waveform so quiet introductions remain visible.
export default function Recording({ id, overlay }: { id: string; overlay: boolean }) {
  const song = id as keyof typeof library
  const { s, t } = useGame()
  const file = useTrack('/recordings/' + id + '.mp3')
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, play] = useState(false)
  const [position, seek] = useState(0)
  const [duration, setDuration] = useState<number>(library[song].duration)
  const [failed, error] = useState(false)

  useEffect(() => {
    const media = audio.current!
    return () => {
      media.pause()
      media.removeAttribute('src')
      media.load()
    }
  }, [])
  useEffect(() => {
    const media = audio.current!
    media.muted = s.mute || s.volume === 0
    media.volume = s.volume
    if (overlay) media.pause()
  }, [s.mute, s.volume, overlay])
  function toggle() {
    const media = audio.current!
    if (!media.paused) return media.pause()
    if (failed) media.load()
    if (media.ended) media.currentTime = 0
    error(false)
    void media.play().catch((e) => {
      if (e.name !== 'AbortError') error(true)
    })
  }
  const action = failed
    ? t('Bandyti dar kartą', 'Try again')
    : playing
      ? t('Pristabdyti įrašą', 'Pause recording')
      : position >= duration
        ? t('Pakartoti įrašą', 'Replay recording')
        : position > 0
          ? t('Tęsti įrašą', 'Resume recording')
          : t('Klausytis įrašo', 'Play recording')
  return (
    <section className="recording">
      <audio
        ref={audio}
        src={file}
        preload="none"
        onPlay={() => play(true)}
        onPause={() => play(false)}
        onEnded={() => play(false)}
        onError={() => error(true)}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onDurationChange={(e) => {
          const len = e.currentTarget.duration
          if (Number.isFinite(len) && len > 0) setDuration(len)
        }}
      />
      <button className="record-toggle" aria-label={action} onClick={toggle} disabled={!file}>
        <span>
          {playing ? <Pause fill="currentColor" /> : failed ? <RotateCcw /> : <Play fill="currentColor" />}
        </span>
        <span>
          <b>{action}</b>
          <small>{artists[song]}</small>
        </span>
      </button>
      <Disc3 className={playing ? 'spinning' : ''} aria-hidden />
      <div className="record-track">
        <time>{time(position)}</time>
        <div>
          {library[song].wave.map((h, i, wave) => (
            <i
              key={i}
              style={{ height: Math.max(9, h) + '%' }}
              className={i / wave.length < position / duration ? 'played' : ''}
            />
          ))}
          <input
            aria-label={t('Įrašo eiga', 'Recording position')}
            type="range"
            min={0}
            step={0.1}
            max={duration}
            value={position}
            disabled={!file}
            onChange={(e) => {
              const next = Number(e.currentTarget.value)
              audio.current!.currentTime = next
              seek(next)
            }}
          />
        </div>
        <time>{time(duration)}</time>
      </div>
    </section>
  )
}
