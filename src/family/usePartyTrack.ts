import { useCallback, useEffect, useRef, useState } from 'react'
import { useTrack } from '../useTrack'
import { useGame } from '../ui'

type Phase = 'idle' | 'waiting' | 'playing' | 'paused' | 'finished' | 'error'

// The surrounding question/song is keyed by its identity. Each instance owns
// one native player and uses its media clock for both short clips and lyrics.
export function usePartyTrack(file: string, start: number, duration: number, blocked: boolean) {
  const { s } = useGame()
  const source = useTrack(file)
  const media = useRef<HTMLAudioElement>(null)
  const version = useRef(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [position, setPosition] = useState(0)
  const running = phase === 'playing' || phase === 'waiting'

  const stop = useCallback((next: Phase = 'paused') => {
    ++version.current
    media.current?.pause()
    if (next === 'idle') setPosition(0)
    setPhase(next)
  }, [])

  function play(from = 0) {
    if (blocked || !source || running) return
    const player = media.current!
    const ticket = ++version.current
    setPhase('waiting')
    setPosition(from)
    try {
      if (player.error || phase === 'error') player.load()
      player.currentTime = start + from
      void player
        .play()
        .then(() => {
          if (ticket === version.current) setPhase('playing')
        })
        .catch(() => {
          if (ticket === version.current) stop('error')
        })
    } catch {
      stop('error')
    }
  }

  useEffect(() => {
    const player = media.current!
    return () => {
      ++version.current
      player.pause()
    }
  }, [])

  useEffect(() => {
    const player = media.current!
    player.volume = s.volume
    player.muted = s.mute || !s.volume
  }, [source, s.volume, s.mute])

  useEffect(() => {
    if (!running) return
    if (blocked || document.hidden) {
      stop()
      return
    }
    const player = media.current!
    let frame = 0
    let last = -1
    function fail() {
      stop('error')
    }
    function hide() {
      if (document.hidden) stop()
    }
    function tick() {
      const at = Math.max(0, player.currentTime - start)
      if (player.error) return fail()
      if (player.ended || at >= duration) {
        setPosition(duration)
        stop('finished')
        return
      }
      if (player.paused) {
        stop()
        return
      }
      if (at - last >= 1 / 30) {
        setPosition(at)
        last = at
      }
      frame = requestAnimationFrame(tick)
    }
    const timeout = phase === 'waiting' ? window.setTimeout(fail, 12000) : undefined
    if (phase === 'playing') frame = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', hide)
    player.addEventListener('error', fail)
    return () => {
      window.clearTimeout(timeout)
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', hide)
      player.removeEventListener('error', fail)
    }
  }, [phase, running, blocked, start, duration, stop])
  return { media, source, phase, running, position, play, stop }
}
