import { instruments } from './instruments'
import { renderPart, soloPart } from './music/sampler'
import type { Song } from './music/scores'
export { songs, type Note, type Song, type Part } from './music/scores'

type Stem = { id: number; buffer: AudioBuffer; gain: GainNode; pan: StereoPannerNode }

function ramp(node: GainNode, value: number, duration = 0.03) {
  const now = node.context.currentTime
  const p = node.gain
  if (typeof p.cancelAndHoldAtTime === 'function') p.cancelAndHoldAtTime(now)
  else {
    p.cancelScheduledValues(now)
    p.setValueAtTime(p.value, now)
  }
  p.linearRampToValueAtTime(Math.max(0, Math.min(1, value)), now + duration)
}

function graph(ctx: AudioContext) {
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -10
  limiter.knee.value = 8
  limiter.ratio.value = 8
  limiter.attack.value = 0.003
  limiter.release.value = 0.14
  limiter.connect(ctx.destination)
  const music = ctx.createGain(),
    effects = ctx.createGain()
  music.connect(limiter)
  effects.connect(limiter)
  // Two decorrelated decaying impulse responses add a short concert-hall tail.
  const room = ctx.createConvolver()
  const ir = ctx.createBuffer(2, Math.round(ctx.sampleRate * 1.6), ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const data = ir.getChannelData(c)
    for (let i = Math.floor(ctx.sampleRate * 0.023); i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * Math.exp((-5 * i) / data.length)
  }
  room.buffer = ir
  const send = ctx.createGain()
  send.gain.value = 0.29
  music.connect(send).connect(room).connect(limiter)
  const groups = Array.from({ length: 5 }, () => {
    const node = ctx.createGain()
    node.connect(music)
    return node
  })
  return { ctx, music, effects, groups }
}

class Orchestra {
  private nodes?: ReturnType<typeof graph>
  private levels = [0.8, 0.7]
  private active?: Song
  private stems: Stem[] = []
  private sources: { source: AudioBufferSourceNode; fade: GainNode }[] = []
  private phrase?: { source: AudioBufferSourceNode; fade: GainNode }
  private player?: Stem
  private started?: number
  private offset = 0
  private revision = 0
  private soloRevision = 0
  private demo?: AudioBufferSourceNode
  private demoStart = 0
  private effectSources = new Set<AudioBufferSourceNode>()

  async unlock() {
    this.nodes ??= graph(new AudioContext({ latencyHint: 'interactive' }))
    const { ctx } = this.nodes
    if (ctx.state !== 'running') await ctx.resume()
    this.volume(this.levels[0], this.levels[1])
  }

  volume(music: number, effects: number) {
    this.levels = [music, effects]
    if (this.nodes) {
      ramp(this.nodes.music, music)
      ramp(this.nodes.effects, effects)
    }
  }

  async prepare(song: Song, progress?: (ready: number) => void) {
    this.stop()
    const ticket = ++this.revision
    await this.unlock()
    if (ticket !== this.revision) return
    const { ctx, groups } = this.nodes!
    groups.forEach((n) => ramp(n, 1))
    if (this.active === song) {
      this.stems.forEach((s) => ramp(s.gain, 1))
      progress?.(song.parts.length)
      return
    }
    this.stems.forEach((s) => {
      s.gain.disconnect()
      s.pan.disconnect()
    })
    this.stems = []
    this.active = undefined
    let ready = 0
    const buffers = await Promise.all(
      song.parts.map(async (part) => {
        const buffer = await renderPart(ctx, part, song.duration)
        if (ticket === this.revision) progress?.(++ready)
        return buffer
      }),
    )
    if (ticket !== this.revision) return
    if (!buffers.length || buffers.some((b) => Math.abs(b.duration - song.duration) > 0.001))
      throw Error('Unequal stem durations')
    this.stems = song.parts.map(({ id }, index) => {
      const gain = ctx.createGain()
      const pan = ctx.createStereoPanner()
      pan.pan.value = [-0.13, 0.15, -0.43, 0.44, -0.22, 0.3][index] ?? 0
      gain.connect(pan).connect(groups[instruments[id].family])
      return { id, gain, pan, buffer: buffers[index] }
    })
    this.active = song
  }

  play(offset = 0, playerId?: number) {
    if (!this.nodes || !this.active) throw Error('Prepare a song before playback')
    this.pause()
    this.stopDemo()
    this.stopEffects()
    const { ctx } = this.nodes
    if (ctx.state !== 'running') void ctx.resume()
    this.offset = Math.min(offset, this.active.duration)
    this.started = ctx.currentTime + 0.1
    // A negative offset gives the rhythm lane a silent, pausable count-in.
    const start = this.started - Math.min(this.offset, 0)
    // Never start the player's part with the backing tracks, even in practice.
    this.player = this.stems.find((stem) => stem.id === playerId)
    this.sources = this.stems
      .filter((stem) => stem !== this.player)
      .map((stem) => {
        const source = ctx.createBufferSource()
        source.buffer = stem.buffer
        const fade = ctx.createGain()
        fade.gain.setValueAtTime(0, start)
        fade.gain.linearRampToValueAtTime(this.player ? 0.54 : 1, start + 0.006)
        source.connect(fade).connect(stem.gain)
        source.onended = () => {
          source.disconnect()
          fade.disconnect()
        }
        source.start(start, Math.max(0, this.offset))
        return { source, fade }
      })
  }

  // An easy target may cover several notes. The next target has its own attack
  // and must never leak through if the player misses it.
  playPhrase(from: number, until: number) {
    const stem = this.player
    if (!stem || this.started === undefined || from >= until) return
    this.endPhrase()
    const ctx = stem.gain.context
    const source = ctx.createBufferSource()
    const fade = ctx.createGain()
    const when = Math.max(ctx.currentTime, this.started)
    const length = until - from
    // Cymbals and triangle are deliberately quiet in the backing arrangement.
    const level = stem.id === 20 || stem.id === 21 ? 2.2 : 1.45
    const release = Math.min(0.045, length / 3)
    source.buffer = stem.buffer
    fade.gain.setValueAtTime(0, when)
    fade.gain.linearRampToValueAtTime(level, when + Math.min(0.003, length / 3))
    fade.gain.setValueAtTime(level, when + length - release)
    fade.gain.linearRampToValueAtTime(0, when + length)
    source.connect(fade).connect(stem.gain)
    source.onended = () => {
      source.disconnect()
      fade.disconnect()
      if (this.phrase?.source === source) this.phrase = undefined
    }
    this.phrase = { source, fade }
    source.start(when, from, length)
  }

  endPhrase() {
    if (!this.phrase) return
    const { fade, source } = this.phrase
    ramp(fade, 0, 0.006)
    source.stop(fade.context.currentTime + 0.006)
    this.phrase = undefined
  }

  time() {
    if (!this.nodes || !this.active || this.started === undefined) return this.offset
    return Math.min(
      this.active.duration,
      this.offset + Math.max(0, this.nodes.ctx.currentTime - this.started),
    )
  }

  playing() {
    return this.started !== undefined && !!this.active && this.time() < this.active.duration
  }

  pause() {
    this.endPhrase()
    this.player = undefined
    this.offset = this.time()
    this.started = undefined
    // A six-millisecond release avoids cutting a waveform at its peak.
    for (const { source, fade } of this.sources) {
      ramp(fade, 0, 0.006)
      source.stop(fade.context.currentTime + 0.006)
    }
    this.sources = []
  }

  stop() {
    this.revision++
    this.pause()
    this.offset = 0
    this.stopDemo()
    this.stopEffects()
  }

  mix(id: number, gain: number) {
    const stem = this.stems.find((s) => s.id === id)
    if (stem) ramp(stem.gain, gain)
  }

  group(familyIndex: number, gain: number) {
    const node = this.nodes?.groups[familyIndex]
    if (node) ramp(node, gain)
  }

  async soloDemo(id: number) {
    this.stopDemo()
    const ticket = ++this.soloRevision
    await this.unlock()
    const { ctx, music } = this.nodes!
    const buffer = await renderPart(ctx, soloPart(id), 7)
    if (ticket !== this.soloRevision) return
    const source = (this.demo = ctx.createBufferSource())
    source.buffer = buffer
    source.connect(music)
    return new Promise<void>((resolve) => {
      source.onended = () => {
        if (source === this.demo) this.demo = undefined
        source.disconnect()
        resolve()
      }
      this.demoStart = ctx.currentTime
      source.start(this.demoStart)
    })
  }

  demoTime() {
    return this.demo && this.nodes ? this.nodes.ctx.currentTime - this.demoStart : -1
  }

  stopDemo() {
    this.soloRevision++
    this.demo?.stop()
    this.demo?.disconnect()
    this.demo = undefined
  }

  private effect(seconds: number, fn: (samples: Float32Array, hz: number) => void) {
    if (!this.nodes) return
    const { ctx, effects } = this.nodes
    const buffer = ctx.createBuffer(1, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate)
    fn(buffer.getChannelData(0), ctx.sampleRate)
    const source = ctx.createBufferSource()
    this.effectSources.add(source)
    source.buffer = buffer
    source.connect(effects)
    source.onended = () => {
      source.disconnect()
      this.effectSources.delete(source)
    }
    source.start()
  }

  private stopEffects() {
    for (const fx of this.effectSources) {
      fx.stop()
      fx.disconnect()
    }
    this.effectSources.clear()
  }

  chime() {
    this.effect(0.87, (s, hz) => {
      for (const [j, f] of [784, 988, 1175].entries()) {
        for (let i = Math.floor(0.064 * j * hz); i < s.length; i++) {
          const t = i / hz - j * 0.064
          s[i] += 0.087 * Math.sin(2 * Math.PI * f * t) * Math.exp(-8 * t) * Math.min(1, t * 260)
        }
      }
    })
  }

  tuning() {
    this.effect(2.4, (s, hz) => {
      for (const [j, f] of [440, 220, 442, 659, 438].entries()) {
        const start = Math.floor(j * 0.18 * hz)
        for (let i = start; i < s.length; i++) {
          const t = (i - start) / hz,
            phase = 2 * Math.PI * f * t + 0.58 * Math.sin(20 * t)
          s[i] +=
            0.056 *
            (Math.sin(phase) + 0.32 * Math.sin(2 * phase) + 0.2 * Math.sin(3 * phase)) *
            Math.min(1, t * 6, ((s.length - i) / hz) * 1.3)
        }
      }
    })
  }

  applause() {
    this.effect(3.2, (s, hz) => {
      for (let clap = 0; clap < 470; clap++) {
        const start = Math.floor(Math.random() * 2.9 * hz)
        const f = 540 + Math.random() * 1350
        const amp =
          (0.04 + Math.random() * 0.18) * Math.min(1, start / (0.29 * hz), (s.length - start) / (1.09 * hz))
        for (let n = 0; n < 0.085 * hz; n++) {
          const t = n / hz
          s[start + n] +=
            amp * Math.exp(-86 * t) * (Math.random() - 0.5 + 0.35 * Math.sin(2 * Math.PI * f * t))
        }
      }
    })
  }
}

export const audio = new Orchestra()
