import { useEffect, useRef, useState } from 'react'
import { Speech, Square } from 'lucide-react'
import { asset } from '../assets'
import { useGame } from '../ui'
import Avatar from './Avatar'
import prompts from '../content/prompts.json'

export default function Guide({
  voice,
  blocked = false,
}: {
  voice: keyof typeof prompts
  blocked?: boolean
}) {
  const { s, t, set } = useGame()
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, show] = useState(false)
  const [error, warn] = useState(false)
  useEffect(() => {
    const el = ref.current!
    const stop = () => {
      if (document.hidden) el.pause()
    }
    document.addEventListener('visibilitychange', stop)
    return () => {
      el.pause()
      document.removeEventListener('visibilitychange', stop)
    }
  }, [])
  useEffect(() => {
    const el = ref.current!
    el.pause()
    show(false)
    warn(false)
  }, [voice, s.lang, blocked])
  useEffect(() => {
    const el = ref.current!
    if (s.mute || !s.voice) el.pause()
    el.volume = s.voice
    el.playbackRate = s.voiceSpeed
  }, [s.voice, s.voiceSpeed, s.mute])
  function toggle() {
    const el = ref.current!
    if (playing) return el.pause()
    if (s.mute || !s.voice) set({ mute: false, voice: s.voice || 0.88 })
    el.currentTime = 0
    warn(false)
    void el.play().catch((e) => {
      if (e.name !== 'AbortError') warn(true)
    })
  }
  return (
    <>
      <audio
        ref={ref}
        src={asset('/stories/guide-' + voice + '-' + (s.lang ? 'en' : 'lt') + '.mp3')}
        preload="none"
        onPlaying={() => show(true)}
        onPause={() => show(false)}
      />
      <button
        type="button"
        className="guide-voice"
        disabled={blocked}
        aria-pressed={playing}
        onClick={toggle}
        title={prompts[voice][s.lang]}
      >
        {playing ? (
          <Square fill="currentColor" />
        ) : voice === 'profile' ? (
          <Speech />
        ) : (
          <span className="maestra">
            <Avatar avatar={0} />
          </span>
        )}
        <span className="maestra-label">
          {voice !== 'profile' && <small>{t('Dirigentė Rūta', 'Maestra Rūta')}</small>}
          {playing ? t('Stabdyti', 'Stop') : t('Paaiškink', 'Explain')}
        </span>
      </button>
      {error && <small role="alert">{t('Garso paleisti nepavyko.', 'Audio could not start.')}</small>}
    </>
  )
}
