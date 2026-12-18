import { asset } from '../assets'
import type { Part } from '../music/scores'
import { renderPart } from '../music/sampler'

// Original eight-bar lullaby in triple time. Leave a breath after the cadence
// so the harp and celesta tails have decayed before the next loop begins.
export const pulse = 60 / 64
export const cycle = 24 * pulse
export function lullaby(): Part[] {
  const harp: Part = { id: 4, notes: [] }
  const bells: Part = { id: 26, notes: [] }
  const bars = [
    [48, 55, 64, 72, 76, 79],
    [47, 55, 62, 81, 79, 0],
    [45, 52, 60, 76, 72, 69],
    [41, 48, 57, 72, 0, 0],
    [43, 50, 59, 71, 74, 79],
    [45, 52, 60, 81, 79, 76],
    [43, 50, 59, 74, 71, 67],
    [48, 55, 0, 72, 0, 0],
  ]
  bars.forEach((bar, i) => {
    for (let beat = 0; beat < 3; beat++) {
      const time = pulse * (3 * i + beat)
      if (bar[beat]) harp.notes.push({ pitch: bar[beat], time, duration: 0.85, velocity: beat ? 0.54 : 0.62 })
      if (bar[beat + 3])
        bells.notes.push({
          pitch: bar[beat + 3],
          time: time + 0.055,
          duration: beat || bar[4] ? 0.71 : 1.55,
          velocity: 0.53,
        })
    }
  })
  return [harp, bells]
}

export type Track = 'lullaby' | 'fairy' | 'night'

// Two independent streams of coloured noise. A slow modulation of each
// channel gives the impression of small waves washing across the shore.
function shore(ctx: AudioContext) {
  const water = ctx.createGain()
  const noise = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 8), ctx.sampleRate)
  for (let i = 0; i < 2; i++) {
    const channel = noise.getChannelData(i)
    for (let j = 0; j < channel.length; j++) {
      const phase = (2 * Math.PI * j) / channel.length
      channel[j] =
        (Math.random() * 2 - 1) * (0.5 + 0.18 * Math.sin(phase * 2 + i) + 0.12 * Math.sin(phase * 3 - i))
    }
  }
  const waves = ctx.createBufferSource()
  waves.buffer = noise
  waves.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 740
  filter.Q.value = -2
  waves.connect(filter).connect(water)
  waves.start()
  return water
}

export class NightPlayer {
  private ctx = new AudioContext()
  private main = this.ctx.createGain()
  private music = this.ctx.createGain()
  private water = shore(this.ctx)
  private media?: HTMLAudioElement
  private pending?: Promise<void>
  private closed = false
  private elapsed = 0
  private started?: number
  private generation = 0
  constructor(track: Track) {
    this.main.gain.value = 0
    this.water.connect(this.main)
    this.music.connect(this.main)
    this.main.connect(this.ctx.destination)
    if (track !== 'lullaby') {
      const player = new Audio(asset('/recordings/' + track + '.mp3'))
      this.media = player
      player.loop = true
      this.ctx.createMediaElementSource(player).connect(this.music)
    }
  }
  get position() {
    return this.elapsed + (this.started === undefined ? 0 : this.ctx.currentTime - this.started)
  }
  volume(value: number, waves: number) {
    if (this.closed) return
    this.music.gain.setTargetAtTime(this.media ? 0.58 : 1, this.ctx.currentTime, 0.04)
    this.water.gain.setTargetAtTime(waves * 0.37, this.ctx.currentTime, 0.04)
    this.main.gain.setTargetAtTime(value, this.ctx.currentTime, 0.1)
  }
  private async prepare() {
    const clips = await Promise.all(lullaby().map((part) => renderPart(this.ctx, part, cycle)))
    if (this.closed) return
    const start = this.ctx.currentTime + 0.02
    clips.forEach((clip) => {
      const source = this.ctx.createBufferSource()
      source.buffer = clip
      source.loop = true
      source.connect(this.music)
      source.start(start)
    })
  }
  async play() {
    const ticket = ++this.generation
    const running = this.ctx.resume()
    if (this.media) await Promise.all([running, this.media.play()])
    else {
      this.pending ??= this.prepare()
      await Promise.all([running, this.pending])
    }
    // Begin the sleep timer after buffering. Loading time and pauses
    // should never count towards a listening reward.
    if (!this.closed && ticket === this.generation) this.started = this.ctx.currentTime
  }
  pause() {
    this.generation++
    this.elapsed = this.position
    this.started = undefined
    this.media?.pause()
    if (!this.closed) void this.ctx.suspend().catch(() => {})
  }
  dispose() {
    this.closed = true
    if (this.media) {
      this.media.pause()
      this.media.removeAttribute('src')
      this.media.load()
    }
    void this.ctx.close().catch(() => {})
  }
}
