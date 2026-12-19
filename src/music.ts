import { asset } from './assets.ts'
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
  limiter.threshold.value = -6
  limiter.knee.value = 5
  limiter.ratio.value = 12
  limiter.attack.value = 0.003
  limiter.release.value = 0.14
  limiter.connect(ctx.destination)
  const music = ctx.createGain(),
    effects = ctx.createGain()
  // Reserve headroom for the sum of six stereo instruments and the hall.
  const ensemble = ctx.createGain()
  ensemble.gain.value = 0.41
  music.connect(ensemble).connect(limiter)
  effects.connect(limiter)
  // The stereo pair captured in Molenbeek-Wersbeek carries only reflections.
  // Leave the recorded attack in the direct path. If offline data is missing,
  // keep dry playback available rather than blocking a lesson.
  const room = ctx.createConvolver()
  const send = ctx.createGain()
  send.gain.value = 0.94
  ensemble.connect(send).connect(room).connect(limiter)
  const acoustics = fetch(asset('/music/hall.wav'))
    .then(async (response) => {
      if (!response.ok) throw Error('Hall response unavailable')
      room.buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    })
    .catch(() => send.disconnect())
  const groups = Array.from({ length: 5 }, () => {
    const node = ctx.createGain()
    node.connect(music)
    return node
  })
  return { ctx, music, effects, groups, acoustics }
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
  private demo?: { source: AudioBufferSourceNode; fade: GainNode }
  private demoStart = 0
  private effectRevision = 0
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
    await this.nodes!.acoustics
    if (ticket !== this.revision) return
    if (!buffers.length || buffers.some((b) => Math.abs(b.duration - song.duration) > 0.001))
      throw Error('Unequal stem durations')
    this.stems = song.parts.map(({ id }, index) => {
      const gain = ctx.createGain()
      const pan = ctx.createStereoPanner()
      pan.pan.value = [-0.15, 0.15, -0.46, -0.14, 0.19, 0.46][index] ?? 0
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

  async primeLesson(id: number) {
    await this.unlock()
    const { ctx, acoustics } = this.nodes!
    await Promise.all([renderPart(ctx, { id, notes: [] }, 0.001), acoustics])
  }

  async soloDemo(id: number, part = soloPart(id), seconds = 7) {
    this.stopDemo()
    const ticket = ++this.soloRevision
    await this.unlock()
    const { ctx, music } = this.nodes!
    const [buffer] = await Promise.all([renderPart(ctx, part, seconds), this.nodes!.acoustics])
    if (ticket !== this.soloRevision) return
    const source = ctx.createBufferSource()
    const fade = ctx.createGain()
    this.demo = { source, fade }
    source.buffer = buffer
    source.connect(fade).connect(music)
    return new Promise<void>((resolve) => {
      source.onended = () => {
        if (source === this.demo?.source) this.demo = undefined
        fade.disconnect()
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
    if (!this.demo) return
    const { source, fade } = this.demo
    ramp(fade, 0, 0.01)
    source.stop(fade.context.currentTime + 0.01)
    this.demo = undefined
  }

  private clips = new Map<string, Promise<AudioBuffer>>()

  private recordedEffect(name: 'chime' | 'applause') {
    if (!this.nodes) return
    const { ctx } = this.nodes
    const ticket = this.effectRevision
    let clip = this.clips.get(name)
    if (!clip) {
      clip = fetch(asset('/music/' + name + '.mp3')).then(async (response) => {
        if (!response.ok) throw Error('Effect unavailable')
        return ctx.decodeAudioData(await response.arrayBuffer())
      })
      this.clips.set(name, clip)
    }
    void clip
      .then((buffer) => {
        if (ticket === this.effectRevision) this.playEffect(buffer)
      })
      .catch(() => this.clips.delete(name))
  }

  private playEffect(buffer: AudioBuffer) {
    const { ctx, effects } = this.nodes!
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
    this.effectRevision++
    for (const fx of this.effectSources) {
      fx.stop()
      fx.disconnect()
    }
    this.effectSources.clear()
  }

  chime() {
    this.recordedEffect('chime')
  }

  applause() {
    this.recordedEffect('applause')
  }

  tuning() {
    // Let this ensemble actually tune. Reuse the already-decoded notes
    // of three pitched players in their own registers.
    if (!this.nodes || !this.active) return
    const { ctx } = this.nodes
    const ticket = this.effectRevision
    const pitched = this.active.parts.filter((p) => p.id < 17 || p.id >= 25)
    const tuning = pitched.slice(0, 3).map(({ id }, index) => {
      const centre = soloPart(id).notes[0].pitch + 5
      const pitch = 69 + 12 * Math.round((centre - 69) / 12)
      return renderPart(
        ctx,
        {
          id,
          notes: [
            { time: 0.09 + index * 0.33, duration: 1.25 - index * 0.13, pitch, velocity: 0.42 },
            {
              time: 1.66 + index * 0.12,
              duration: 0.51,
              pitch: pitch + (index === 0 ? 7 : 0),
              velocity: 0.29,
            },
          ],
        },
        3.35,
      )
    })
    void Promise.all(tuning)
      .then((buffers) => {
        if (ticket !== this.effectRevision) return
        for (const buffer of buffers) this.playEffect(buffer)
      })
      .catch(() => {}) // A failed intro must not prevent a concert.
  }
}

export const audio = new Orchestra()
