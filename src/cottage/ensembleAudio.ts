import { useEffect, useState } from 'react'
import { asset } from '../assets'
import { preparePart, soloPart } from '../music/sampler'
import type { Note, Part } from '../music/scores'
import { useGame } from '../ui'
import { ensembleScore, type Chairs, type EnsembleScore } from './ensembleScore'
import type { Tune } from './music'
import { gestures, rest } from './performanceMotion'
export { accentAt } from './performanceMotion'

type Status = { playing: boolean; loading: boolean; error: boolean; beatSeconds: number }
const idle: Status = { playing: false, loading: false, error: false, beatSeconds: 0.6 }
const windowSeconds = 2.4

function mixer() {
  const ctx = new AudioContext({ latencyHint: 'interactive' })
  const volume = ctx.createGain()
  const limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -6
  limit.ratio.value = 12
  limit.knee.value = 5
  limit.attack.value = 0.003
  limit.release.value = 0.14
  volume.connect(limit).connect(ctx.destination)
  const hall = fetch(asset('/music/hall.wav'))
    .then(async (response) => {
      if (response.ok) return ctx.decodeAudioData(await response.arrayBuffer())
    })
    .catch(() => undefined)
  return { ctx, volume, hall }
}

// A repeating window may contain multiple passes of a very short drawing.
// Include each onset exactly once, even when it lands on a window boundary.
export function windowNotes(part: Part, start: number, duration: number, loop: boolean) {
  if (!Number.isFinite(duration) || duration <= 0) throw new RangeError('Invalid playback duration')
  const notes: Note[] = []
  const end = start + windowSeconds
  for (let pass = Math.floor(start / duration); pass * duration < end && (loop || pass === 0); pass++) {
    for (const note of part.notes) {
      const time = pass * duration + note.time
      if (time >= start && time < end) notes.push({ ...note, time: time - start })
    }
  }
  return notes
}

type Render = Awaited<ReturnType<typeof preparePart>>

function performance(
  bus: ReturnType<typeof mixer>,
  score: EnsembleScore,
  renderers: Render[],
  loop: boolean,
  muted: Set<number>,
  preview: boolean,
  end: (failed: boolean) => void,
) {
  const { ctx } = bus
  const { parts, duration } = score
  const motions = parts.map((part) => gestures(part, duration, loop))
  const output = ctx.createGain()
  output.gain.value = 0.74 / Math.sqrt(1 + 0.32 * (parts.length - 1))
  output.connect(bus.volume)
  const dry = ctx.createGain()
  dry.connect(output)
  const gains = parts.map((_, i) => {
    const gain = ctx.createGain()
    gain.gain.value = !preview && muted.has(i) ? 0 : 1
    const pan = ctx.createStereoPanner()
    pan.pan.value = parts.length === 1 ? 0 : (0.72 * i) / (parts.length - 1) - 0.36
    gain.connect(pan).connect(dry)
    return gain
  })

  let closed = false
  if (!preview)
    void bus.hall
      .then((response) => {
        if (!response || closed) return
        const room = ctx.createConvolver()
        room.buffer = response
        const send = ctx.createGain()
        send.gain.value = 0.48
        dry.connect(send).connect(room).connect(output)
      })
      .catch(() => {}) // Keep the direct path if a browser has no convolution support.

  const sources = new Set<AudioBufferSourceNode>()
  let timer = 0
  let epoch = -1
  let next = 0
  function stop() {
    closed = true
    clearInterval(timer)
    const now = ctx.currentTime
    output.gain.setTargetAtTime(0, now, 0.003)
    for (const node of sources) node.stop(now + 0.018)
    window.setTimeout(() => {
      dry.disconnect()
      output.disconnect()
    }, 30)
  }

  // Schedule the whole group from one audio-clock epoch. A finished window
  // can still ring across the next window, but no attack is rendered twice.
  function schedule() {
    if (closed) return
    try {
      const elapsed = epoch < 0 ? 0 : ctx.currentTime - epoch
      if (!loop && next >= duration) {
        if (elapsed >= duration && !sources.size) end(false)
        return
      }
      if (next > elapsed + 1.15) return
      // Do not play a burst of missed notes after a suspended system wakes.
      if (elapsed > next + windowSeconds) next = Math.floor(elapsed / windowSeconds) * windowSeconds
      const buffers = parts.map((part, i) => {
        const notes = windowNotes(part, next, duration, loop)
        if (!notes.length) return
        const tail = Math.max(...notes.map((n) => n.time + Math.min(n.duration, 4))) + 1.05
        return renderers[i](notes, tail)
      })
      if (epoch < 0) epoch = ctx.currentTime + 0.045
      const when = Math.max(ctx.currentTime + 0.006, epoch + next)
      const late = when - (epoch + next)
      buffers.forEach((buffer, i) => {
        if (!buffer || late >= buffer.duration) return
        const node = ctx.createBufferSource()
        node.buffer = buffer
        node.connect(gains[i])
        node.onended = () => {
          node.disconnect()
          sources.delete(node)
        }
        node.start(when, late)
        sources.add(node)
      })
      next += windowSeconds
    } catch (reason) {
      if (epoch < 0 || !timer) {
        stop()
        throw reason
      }
      end(true)
    }
  }
  schedule()
  timer = window.setInterval(schedule, 150)
  return {
    stop,
    mute: (indices: Set<number>) => {
      if (!preview)
        gains.forEach((g, i) => g.gain.setTargetAtTime(indices.has(i) ? 0 : 1, ctx.currentTime, 0.007))
    },
    motion: (index: number) => {
      if (preview || !motions[index] || ctx.state !== 'running') return rest
      const time = ctx.currentTime - epoch - (ctx.baseLatency || 0) - (ctx.outputLatency || 0)
      return motions[index](time)
    },
  }
}

// Audition a phrase from the actual arrangement, skipping opening rests.
// Bound the preview so a child can compare different performers quickly.
export function partExcerpt(tune: Tune, chairs: Chairs, seat: number): EnsembleScore {
  const score = ensembleScore(tune, chairs)
  const part = score.parts[seat]
  if (!part?.notes.length) throw Error('Empty part')
  const start = part.notes[0].time
  const notes = part.notes
    .filter((n) => n.time < start + 2.2)
    .map((n) => ({ ...n, time: n.time - start, duration: Math.min(n.duration, start + 2.4 - n.time) }))
  return {
    parts: [{ ...part, notes }],
    beatSeconds: score.beatSeconds,
    duration: Math.max(...notes.map((n) => n.time + n.duration)),
  }
}

function audition(id: number): EnsembleScore {
  const demo = soloPart(id)
  const notes = demo.notes.slice(0, 3).map((note, i) => ({
    ...note,
    time: i * 0.28,
    duration: i === 2 ? 0.48 : 0.25,
  }))
  return { parts: [{ id, notes }], duration: 1.1, beatSeconds: 0.56 }
}

// Keep preparation, playback and auditions under the same cancellation token.
// A late fetch may fill the sample cache but cannot start an obsolete tune.
export class EnsemblePlayer {
  private stage?: ReturnType<typeof performance>
  private bus?: ReturnType<typeof mixer>
  private revision = 0
  private level = 0
  private muted = new Set<number>()

  constructor(private report: (status: Status) => void) {}

  volume(level: number) {
    this.level = level
    if (this.bus) this.bus.volume.gain.setTargetAtTime(level, this.bus.ctx.currentTime, 0.005)
    if (!level) this.stop()
  }

  stop = () => {
    this.revision++
    this.stage?.stop()
    this.stage = undefined
    this.report(idle)
  }

  setMuted = (indices: number[]) => {
    this.muted = new Set(indices)
    this.stage?.mute(this.muted)
  }

  motion = (index: number) => (this.muted.has(index) ? rest : (this.stage?.motion(index) ?? rest))
  pulse = (index: number) => this.motion(index).pulse

  private async start(score: () => EnsembleScore, loop: boolean, preview: boolean) {
    if (!this.level || document.hidden) return
    this.stop()
    const request = this.revision
    const end = (failed: boolean) => {
      if (request !== this.revision) return
      this.stop()
      if (failed) this.report({ ...idle, error: true })
    }
    try {
      const bus = (this.bus ??= mixer())
      bus.volume.gain.value = this.level
      this.report({ ...idle, loading: true })
      if (bus.ctx.state !== 'running') await bus.ctx.resume()
      if (request !== this.revision) return
      const music = score()
      const renderers = await Promise.all(
        music.parts.map((part) => preparePart(bus.ctx, part.id === 0 ? { id: 0 } : part)),
      )
      if (request !== this.revision) return
      if (document.hidden) return this.stop()
      this.stage = performance(bus, music, renderers, loop, this.muted, preview, end)
      this.report({ ...idle, playing: !preview, beatSeconds: music.beatSeconds })
    } catch {
      end(true)
    }
  }

  play = (tune: Tune, chairs: Chairs, loop = true) => {
    void this.start(() => ensembleScore(tune, chairs), loop, false)
  }

  previewPart = (tune: Tune, chairs: Chairs, seat: number) => {
    void this.start(() => partExcerpt(tune, chairs, seat), false, true)
  }

  preview = (instrument: number) => {
    void this.start(() => audition(instrument), false, true)
  }

  dispose() {
    this.level = 0
    this.stop()
    void this.bus?.ctx.close().catch(() => {})
    this.bus = undefined
  }
}

export function useEnsemble(blocked: boolean) {
  const { s } = useGame()
  const [status, report] = useState<Status>(idle)
  const [player] = useState(() => new EnsemblePlayer(report))
  useEffect(() => {
    player.volume(blocked || s.mute ? 0 : s.volume)
  }, [player, blocked, s.mute, s.volume])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) player.stop()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', player.stop)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', player.stop)
      player.dispose()
    }
  }, [player])
  return {
    ...status,
    play: player.play,
    stop: player.stop,
    preview: player.preview,
    previewPart: player.previewPart,
    setMuted: player.setMuted,
    motion: player.motion,
    pulse: player.pulse,
  }
}
