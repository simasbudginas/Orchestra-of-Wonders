import { useEffect, useRef, useState } from 'react'
import { renderPart } from '../music/sampler'
import { useGame } from '../ui'
import { stock, type Item } from './decor'
import { inRegister, type Note } from './music'

type Playback = {
  target: 'room' | 'keyboard' | Item
  state: 'idle' | 'loading' | 'playing' | 'paused' | 'failed'
  fraction: number
  pitch?: number
}
const idle: Playback = { state: 'idle', target: 'room', fraction: 0 }
type Performance = {
  buffer: AudioBuffer
  notes: Note[]
  target: Playback['target']
  offset: number
  started: number
  node?: AudioBufferSourceNode
  envelope?: GainNode
}

function openMixer() {
  const ctx = new AudioContext({ latencyHint: 'interactive' })
  const volume = ctx.createGain()
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -5
  limiter.knee.value = 4
  limiter.ratio.value = 12
  limiter.attack.value = 0.003
  limiter.release.value = 0.12
  volume.connect(limiter).connect(ctx.destination)
  return { ctx, volume }
}

// One transport owns room music, new compositions and decoration previews.
// Always invalidate outstanding decodes, even when there is no playing source.
export function usePerformance(blocked: boolean) {
  const { s } = useGame()
  const [status, setStatus] = useState<Playback>(idle)
  const mixer = useRef<ReturnType<typeof openMixer>>(undefined)
  const current = useRef<Performance>(undefined)
  const timer = useRef(0)
  const revision = useRef(0)
  const level = s.mute ? 0 : s.volume * 0.68

  function stop(pausing = false) {
    if (pausing && current.current && !current.current.node) return
    revision.current++
    clearInterval(timer.current)
    const performance = current.current
    if (performance?.node && performance.envelope && mixer.current) {
      const { ctx } = mixer.current
      performance.offset += Math.max(0, ctx.currentTime - performance.started)
      performance.envelope.gain.setTargetAtTime(0, ctx.currentTime, 0.004)
      performance.node.stop(ctx.currentTime + 0.022)
      performance.node = undefined
      if (pausing && performance.offset < performance.buffer.duration && performance.target === 'room') {
        setStatus({
          state: 'paused',
          target: 'room',
          fraction: performance.offset / performance.buffer.duration,
        })
        return
      }
    }
    current.current = undefined
    setStatus(idle)
  }

  useEffect(() => {
    const bus = mixer.current
    if (bus) bus.volume.gain.setTargetAtTime(level, bus.ctx.currentTime, 0.01)
  }, [level])
  useEffect(() => {
    if (blocked) stop()
  }, [blocked])
  useEffect(() => {
    const suspend = () => stop(true)
    const hide = () => {
      if (document.hidden && current.current?.node) suspend()
      else if (document.hidden && !current.current) stop()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', suspend)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', suspend)
      stop()
      void mixer.current?.ctx.close().catch(() => {})
    }
  }, [])

  async function play(target: Playback['target'], item: Item, notes: Note[], resume = false, unmute = false) {
    const pending = resume && status.state === 'paused' ? current.current : undefined
    stop()
    const id = stock[item].sound
    if (blocked || !notes.length || id === undefined || (!level && !unmute)) return
    const ticket = revision.current
    setStatus({ target, state: 'loading', fraction: 0 })
    try {
      const { ctx, volume } = (mixer.current ??= openMixer())
      volume.gain.value = unmute ? (s.volume || 0.6) * 0.68 : level
      if (ctx.state !== 'running') await ctx.resume()
      if (ticket !== revision.current) return
      const events = inRegister(notes, id)
      const seconds = Math.max(...events.map((note) => note.at + note.length)) + 0.8
      const buffer =
        pending?.buffer ??
        (await renderPart(
          ctx,
          {
            id,
            notes: events.map(({ pitch, at, length, gain }) => ({
              pitch,
              time: at,
              duration: length * 0.94,
              velocity: gain ?? 0.87,
            })),
          },
          seconds,
        ))
      if (ticket !== revision.current) return
      const node = ctx.createBufferSource()
      const envelope = ctx.createGain()
      node.buffer = buffer
      node.connect(envelope).connect(volume)
      const started = ctx.currentTime + 0.024
      const offset = pending?.offset ?? 0
      if (offset > 0) {
        envelope.gain.setValueAtTime(0, started)
        envelope.gain.linearRampToValueAtTime(1, started + 0.018)
      }
      current.current = { target, buffer, notes: events, node, started, offset, envelope }
      node.onended = () => {
        node.disconnect()
        envelope.disconnect()
        if (ticket === revision.current) {
          current.current = undefined
          stop()
        }
      }
      node.start(started, offset)
      function tick() {
        if (ticket !== revision.current) return
        const elapsed = offset + Math.max(0, ctx.currentTime - started)
        const note = events.find((e) => e.at <= elapsed && elapsed < e.at + e.length)
        setStatus({
          state: 'playing',
          target,
          fraction: Math.min(1, elapsed / buffer.duration),
          pitch: note?.pitch,
        })
      }
      tick()
      timer.current = window.setInterval(tick, 70)
    } catch {
      if (ticket === revision.current) {
        stop()
        setStatus({ ...idle, state: 'failed', target })
      }
    }
  }
  return { status, stop, play }
}
