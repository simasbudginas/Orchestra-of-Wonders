import { useCallback, useEffect, useRef, useState } from 'react'
import type { AcademySound } from '../academy/sound'

// Schedule sounds on the audio clock. UI timers are for animation and closing the turn only.
export default function useSequence(sound: AcademySound, blocked: boolean) {
  const ticket = useRef(0)
  const timers = useRef<number[]>([])
  const [step, show] = useState(-1)
  const [error, setError] = useState(false)
  const [playing, setPlaying] = useState(false)
  const stop = useCallback(() => {
    ticket.current++
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    sound.stop()
    setPlaying(false)
    show(-1)
  }, [sound])
  useEffect(() => () => stop(), [stop])
  useEffect(() => {
    if (blocked) stop()
  }, [blocked, stop])
  async function play(
    length: number,
    seconds: number | { at: number; length: number }[],
    emit: (i: number, delay: number) => void,
    done?: () => void,
    ids: number[] = [],
  ) {
    if (blocked) return
    stop()
    const id = ticket.current
    setError(false)
    setPlaying(true)
    try {
      await Promise.all([sound.unlock(), sound.prepare(ids)])
      if (id !== ticket.current) return
      for (let i = 0; i < length; i++) {
        const delay = 0.12 + (typeof seconds === 'number' ? i * seconds : seconds[i].at)
        emit(i, delay)
        timers.current.push(window.setTimeout(() => show(i), delay * 1000))
      }
      const total =
        typeof seconds === 'number' ? length * seconds : seconds[length - 1].at + seconds[length - 1].length
      timers.current.push(
        window.setTimeout(
          () => {
            setPlaying(false)
            show(-1)
            done?.()
          },
          1000 * (0.12 + total),
        ),
      )
    } catch {
      if (id === ticket.current) {
        stop()
        setError(true)
      }
    }
  }
  return { playing, step, error, stop, play }
}
