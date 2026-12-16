import { useEffect, useRef, useState } from 'react'
import { AudioLines, Mic, MicOff, Piano, X } from 'lucide-react'
import { useGame } from '../ui'
import { noteName } from './notes'
import { createPitchDetector, createPitchJudge, tolerance, type pitchReading } from './pitch'
import './mic.css'

type Props = {
  target: number
  disabled: boolean
  onMatch: () => void
  onActivate: () => void
  onListening?: (listening: boolean) => void
  flats?: boolean
}
type Phase = 'closed' | 'ready' | 'request' | 'live' | 'unsupported' | 'denied' | 'error'

export default function Microphone({ target, disabled, onMatch, onActivate, onListening, flats }: Props) {
  const { t, s } = useGame()
  const [phase, setPhase] = useState<Phase>('closed')
  const [voice, sing] = useState(true)
  const [reading, show] = useState<ReturnType<typeof pitchReading> | null>(null)
  const session = useRef<() => void>(undefined)
  const answer = useRef(onMatch)
  answer.current = onMatch
  const active = phase === 'request' || phase === 'live'

  useEffect(() => {
    onListening?.(active)
  }, [active, onListening])

  function stop(next: Phase = 'closed') {
    session.current?.()
    show(null)
    setPhase(next)
  }

  useEffect(() => {
    stop()
    function hide() {
      if (document.hidden) stop()
    }
    function exit() {
      stop()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', exit)
    return () => {
      session.current?.()
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', exit)
    }
  }, [target, disabled])

  async function start() {
    if (disabled || session.current) return
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined')
      return stop('unsupported')
    onActivate()
    setPhase('request')
    let ctx: AudioContext | undefined
    let stream: MediaStream | undefined
    let timer: number | undefined
    const release = () => {
      session.current = undefined
      window.clearInterval(timer)
      stream?.getTracks().forEach((track) => track.stop())
      void ctx?.close().catch(() => {})
    }
    session.current = release
    try {
      ctx = new AudioContext()
      await ctx.resume()
      if (session.current !== release) return
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
        video: false,
      })
      // Permission may arrive after leaving the lesson or cancelling.
      if (session.current !== release) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      stream.getAudioTracks()[0].onended = () => {
        if (session.current === release) stop('error')
      }
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2 ** Math.ceil(Math.log2(0.07 * ctx.sampleRate))
      // No connection to the speakers and no recording. Reuse one local frame.
      ctx.createMediaStreamSource(stream).connect(analyser)
      const frame = new Float32Array(analyser.fftSize)
      const detect = createPitchDetector(ctx.sampleRate, frame.length)
      const judge = createPitchJudge(target, voice)
      const startTime = performance.now()
      setPhase('live')
      timer = window.setInterval(() => {
        const elapsed = performance.now() - startTime
        if (elapsed < 220) return
        if (elapsed > 60000) return stop('ready')
        analyser.getFloatTimeDomainData(frame)
        const next = judge(detect(frame))
        if (next?.matched) {
          stop()
          answer.current()
        } else show(next)
      }, 40)
    } catch (error) {
      if (session.current !== release) return
      stop(error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'error')
    }
  }

  if (phase === 'closed')
    return (
      <button
        type="button"
        className="ak-mic-button"
        aria-expanded={false}
        onClick={() => setPhase('ready')}
        disabled={disabled}
      >
        <Mic size={17} />
        {t('Mikrofonas', 'Microphone')}
      </button>
    )

  function hint() {
    switch (phase) {
      case 'unsupported':
        return t(
          'Šiame puslapyje mikrofonas nepasiekiamas. Gali groti ekrane.',
          'Microphone unavailable here. You can play on screen.',
        )
      case 'denied':
        return t(
          'Trūksta leidimo. Leisk naršyklei naudoti mikrofoną arba grok ekrane.',
          'Allow microphone access in your browser or play on screen.',
        )
      case 'error':
        return t('Patikrink mikrofoną arba grok ekrane.', 'Check your microphone or play on screen.')
      case 'request':
        return t('Laukiama leidimo…', 'Waiting for permission…')
      case 'ready':
        return t(
          'Garsas tikrinamas tik šiame įrenginyje. Jis neįrašomas ir niekur nesiunčiamas.',
          'Sound is analysed on this device only. Nothing is recorded or sent.',
        )
    }
    if (!reading)
      return voice
        ? t('Padainuok natą bet kurioje oktavoje.', 'Sing the note in any octave.')
        : t('Sugrok vieną natą nurodytoje oktavoje.', 'Play a single note in the written octave.')
    if (reading.inTune) return t('Puiku! Išlaikyk garsą…', 'In tune! Hold it…')
    return reading.cents < 0
      ? t('Per žemai. Pamėgink aukščiau.', 'Too low. Go higher.')
      : t('Per aukštai. Pamėgink žemiau.', 'Too high. Go lower.')
  }

  // The green band occupies 11% on either side of the centre.
  const offset = reading ? (11 * reading.cents) / tolerance(voice) : 0
  return (
    <section className="ak-mic" aria-label={t('Mikrofonas', 'Microphone')}>
      <div className="ak-mic-actions">
        <button type="button" aria-pressed={voice} disabled={active} onClick={() => sing(true)}>
          <AudioLines size={16} />
          {t('Dainuoju', 'Singing')}
        </button>
        <button type="button" aria-pressed={!voice} disabled={active} onClick={() => sing(false)}>
          <Piano size={16} />
          {t('Groju', 'Playing')}
        </button>
        <button
          type="button"
          className="ak-mic-close"
          aria-label={t('Uždaryti mikrofoną', 'Close microphone')}
          onClick={() => stop()}
        >
          <X size={18} />
        </button>
      </div>
      {phase === 'live' && (
        <div className={'ak-mic-display' + (reading?.inTune ? ' tuned' : '')}>
          <strong>
            {reading ? noteName(reading.note, flats, s.lang) + (Math.floor(reading.note / 12) - 1) : '…'}
          </strong>
          <div className="ak-gauge" aria-hidden="true">
            {reading && <i style={{ left: 50 + Math.max(-48, Math.min(48, offset)) + '%' }} />}
          </div>
          <span>{reading ? (reading.cents > 0 ? '+' : '') + reading.cents + ' ¢' : '–'}</span>
        </div>
      )}
      <small role="status">{hint()}</small>
      {phase !== 'unsupported' &&
        (active ? (
          <button type="button" className="ak-mic-stop" onClick={() => stop('ready')}>
            <MicOff size={16} />
            {t('Išjungti mikrofoną', 'Turn off microphone')}
          </button>
        ) : (
          <button type="button" className="ak-mic-on" disabled={disabled} onClick={start}>
            <Mic size={16} />
            {t('Įjungti mikrofoną', 'Turn on microphone')}
          </button>
        ))}
    </section>
  )
}
