import { useEffect, useMemo, useRef, useState } from 'react'
import { audio, type Song } from '../music'
import { useGame } from '../ui'
import { danceClock, excerpt, tappedBeat } from './dance'
import type { Step } from './motion'

type Status = 'edit' | 'loading' | 'playing' | 'paused' | 'error' | 'finished'
export function useRecital(song: Song, sequence: Step[], mode: 'practice' | 'recital' | 'family') {
  const { s, reward } = useGame()
  const [status, setStatus] = useState<Status>('edit')
  const [loaded, setLoaded] = useState(0)
  const [clock, setClock] = useState(() => danceClock(-3, song.bpm, 1))
  const [hits, setHits] = useState(new Set<number>())
  const pending = useRef(0)
  const clip = useMemo(() => excerpt(song, sequence.length), [song, sequence.length])
  function reset() {
    pending.current++
    audio.stop()
    setStatus('edit')
  }
  async function start() {
    if (!sequence.length) return
    const id = ++pending.current
    setStatus('loading')
    setHits(new Set())
    setLoaded(0)
    const timeout = window.setTimeout(() => {
      if (id !== pending.current) return
      reset()
      setStatus('error')
    }, 20000)
    try {
      await audio.prepare(clip, (n) => {
        if (pending.current === id) setLoaded(n)
      })
      if (id !== pending.current) return
      const start = 0.08 - (4 * 60) / clip.bpm
      setClock(danceClock(start, clip.bpm, sequence.length))
      audio.play(start)
      if (document.hidden) {
        audio.pause()
        setStatus('paused')
      } else setStatus('playing')
    } catch {
      if (id === pending.current) {
        reset()
        setStatus('error')
      }
    } finally {
      window.clearTimeout(timeout)
    }
  }
  function pause() {
    audio.pause()
    setStatus('paused')
  }
  function resume() {
    audio.play(audio.time())
    setStatus('playing')
  }
  function tap() {
    if (mode !== 'practice' || status !== 'playing') return
    const beat = tappedBeat(audio.time() - s.delay / 1000, clip.bpm, sequence.length)
    if (beat >= 0) setHits((prior) => (prior.has(beat) ? prior : new Set(prior).add(beat)))
  }
  useEffect(
    () => () => {
      pending.current++
      audio.stop()
    },
    [],
  )
  useEffect(() => {
    if (status !== 'playing') return
    let frame = 0
    function update() {
      const current = danceClock(audio.time(), clip.bpm, sequence.length)
      setClock((prev) => (prev.beat === current.beat ? prev : current))
      if (!audio.playing()) {
        audio.stop()
        setStatus('finished')
        if (mode !== 'practice') reward('studio', mode)
        else if (hits.size > 0) reward('studio', mode, Math.min(3, Math.ceil(hits.size / 5)))
        return
      }
      frame = requestAnimationFrame(update)
    }
    function hide() {
      if (document.hidden) pause()
    }
    function press(e: KeyboardEvent) {
      if (mode === 'practice' && e.code === 'Space' && !e.altKey && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        if (!e.repeat) tap()
      }
    }
    document.addEventListener('keydown', press)
    document.addEventListener('visibilitychange', hide)
    frame = requestAnimationFrame(update)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', hide)
      document.removeEventListener('keydown', press)
    }
  }, [status, clip, sequence, mode, hits, s.delay])
  return { status, start, pause, resume, reset, clock, hits, tap, loaded }
}
