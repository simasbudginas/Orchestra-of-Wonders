import { useEffect, useMemo, useRef, useState } from 'react'
import { AcademySound } from '../academy/sound'
import { useGame } from '../ui'
import { arrange, beatsOf, type Piece } from './theory'

export default function useConcert(piece: Piece, blocked: boolean) {
  const { s } = useGame()
  const [sound] = useState(() => new AcademySound())
  const [running, run] = useState(false)
  const [time, tick] = useState(0)
  const [preview, light] = useState<number>()
  const [error, setError] = useState(false)
  const [loop, repeat] = useState(false)
  const events = useMemo(() => arrange(piece), [piece])
  const control = useRef({ version: 0, timer: 0, loop })
  control.current.loop = loop
  function stop() {
    control.current.version++
    window.clearTimeout(control.current.timer)
    sound.stop()
    light(undefined)
    run(false)
    tick(0)
  }
  useEffect(() => {
    sound.options(s)
  }, [s, sound])
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', stop)
    return () => {
      stop()
      sound.dispose()
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', stop)
    }
  }, [sound])
  useEffect(() => {
    if (blocked) stop()
  }, [blocked])

  async function audition(pitch: number, instrument: number, duration: number, gain: number) {
    if (blocked || running || gain <= 0) return
    const ticket = control.current.version
    setError(false)
    try {
      await Promise.all([sound.unlock(), sound.prepare([instrument])])
      if (control.current.version !== ticket) return
      sound.note(pitch, instrument, Math.min(1.2, duration), 0, gain)
      light(instrument)
      window.clearTimeout(control.current.timer)
      control.current.timer = window.setTimeout(() => light(undefined), 550)
    } catch {
      if (control.current.version === ticket) setError(true)
    }
  }

  async function play() {
    stop()
    if (blocked || !events.length) return
    const ticket = control.current.version
    const duration = (beatsOf(piece) * 60) / piece.tempo
    run(true)
    setError(false)
    try {
      await Promise.all([sound.unlock(), sound.prepare([...new Set(events.map((e) => e.instrument))])])
      if (control.current.version !== ticket) return
      let start = performance.now() / 1000 + 0.1
      let next = 0
      // Keep scheduled notes close to real time to bound memory even for a long arrangement.
      function schedule() {
        if (control.current.version !== ticket) return
        const now = performance.now() / 1000
        const pos = now - start
        if (pos >= duration) {
          if (!control.current.loop) {
            run(false)
            tick(0)
            return
          }
          next = 0
          start += duration * Math.floor(pos / duration)
        }
        while (next < events.length && events[next].time <= now - start + 0.22) {
          const e = events[next++]
          sound.note(
            e.pitch,
            e.instrument,
            e.duration,
            Math.max(0, e.time + start - performance.now() / 1000),
            e.gain,
          )
        }
        tick(Math.max(0, now - start))
        control.current.timer = window.setTimeout(schedule, 32)
      }
      schedule()
    } catch {
      if (control.current.version === ticket) {
        stop()
        setError(true)
      }
    }
  }
  return { events, running, time, preview, error, loop, repeat, stop, play, audition }
}
