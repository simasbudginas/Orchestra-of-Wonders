import { asset } from '../assets'
import { renderPart } from '../music/sampler'
import { defaultSettings, type Settings } from '../save'

const piano = 25
const degrees = [0, 2, 4, 5, 7, 9, 11]
const voiceSlot = 0.8 // seven diatonic syllables in each voice sprite, in scale order

function mixer() {
  const ctx = new AudioContext({ latencyHint: 'interactive' })
  const music = ctx.createGain()
  const voice = ctx.createGain()
  // Both buses start silent, including the first click in a muted session.
  music.gain.value = voice.gain.value = 0
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -5
  limiter.knee.value = 4
  limiter.ratio.value = 12
  limiter.attack.value = 0.003
  limiter.release.value = 0.12
  music.connect(limiter)
  voice.connect(limiter)
  limiter.connect(ctx.destination)
  return { ctx, music, voice }
}

/** Polyphonic note playback using the same acoustic instruments as the stage.
 * The academy owns its transport, so stopping a round cancels all future
 * chord attacks as well as sounds still waiting for the browser to decode. */
export class AcademySound {
  private nodes?: ReturnType<typeof mixer>
  private settings = defaultSettings
  private generation = 0
  private speech = 0
  private active = new Map<AudioBufferSourceNode, GainNode>()
  private spoken?: AudioBufferSourceNode
  private clips = new Map<string, Promise<AudioBuffer>>()
  private disposed = false

  options(settings: Settings) {
    this.settings = settings
    if (!this.nodes) return
    const { ctx, music, voice } = this.nodes
    music.gain.setTargetAtTime(settings.mute ? 0 : settings.volume * 0.65, ctx.currentTime, 0.005)
    voice.gain.setTargetAtTime(settings.mute ? 0 : settings.voice * 0.84, ctx.currentTime, 0.005)
  }

  private open() {
    if (!this.nodes) {
      this.nodes = mixer()
      this.options(this.settings)
    }
    return this.nodes
  }

  async unlock() {
    if (this.disposed) return
    const { ctx } = this.open()
    // Resume synchronously in the gesture, before any network request.
    const running = ctx.state === 'running' ? Promise.resolve() : ctx.resume()
    void this.syllables(ctx).catch(() => {}) // a missing voice should not block the piano
    await Promise.all([running, this.prepare()])
  }

  async prepare(ids: readonly number[] = []) {
    if (this.disposed) return
    const { ctx } = this.open()
    // An empty score warms the sampler's instrument cache without playing a sound.
    // Touch the keyboard last to keep it ready when changing timbres.
    const instruments = [...ids.filter((id) => id !== piano), piano]
    await Promise.all(instruments.map((id) => renderPart(ctx, { id, notes: [] }, 0.001)))
  }

  private cached(key: string, render: () => Promise<AudioBuffer>) {
    const prior = this.clips.get(key)
    if (prior) this.clips.delete(key)
    const clip =
      prior ??
      render().catch((error) => {
        if (this.clips.get(key) === clip) this.clips.delete(key)
        throw error
      })
    this.clips.set(key, clip)
    if (this.clips.size > 40) this.clips.delete(this.clips.keys().next().value!)
    return clip
  }

  private syllables(ctx: AudioContext) {
    const language = this.settings.lang ? 'en' : 'lt'
    return this.cached(language, async () => {
      const file = await fetch(asset('/academy/voice-' + language + '.mp3'))
      if (!file.ok) throw Error('Solfège voice unavailable')
      return ctx.decodeAudioData(await file.arrayBuffer())
    })
  }

  private source(buffer: AudioBuffer, bus: GainNode, level: number) {
    const { ctx } = this.nodes!
    const node = ctx.createBufferSource()
    const envelope = ctx.createGain()
    node.buffer = buffer
    envelope.gain.value = level
    node.connect(envelope).connect(bus)
    this.active.set(node, envelope)
    node.onended = () => {
      this.active.delete(node)
      if (this.spoken === node) this.spoken = undefined
      node.disconnect()
      envelope.disconnect()
    }
    return node
  }

  note(pitch: number, instrument = piano, duration = 0.72, delaySeconds = 0, gain = 1) {
    if (this.disposed || gain <= 0 || duration <= 0) return
    const { ctx, music } = this.open()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const ticket = this.generation
    const when = ctx.currentTime + Math.max(0, delaySeconds)
    const key = [instrument, pitch, duration].join(':')
    const clip = this.cached(key, () =>
      renderPart(
        ctx,
        {
          id: instrument,
          notes: [{ pitch, time: 0, duration, velocity: 0.88 }],
        },
        Math.min(3.5, duration + 0.94),
      ),
    )
    void clip
      .then((buffer) => {
        if (ticket !== this.generation) return
        this.source(buffer, music, gain).start(Math.max(when, ctx.currentTime))
      })
      .catch(() => {}) // Failed entries are removed so the next tap can retry.
  }

  speak(pitch: number) {
    const degree = degrees.indexOf(pitch % 12)
    if (this.disposed || degree < 0) return
    const { ctx, voice } = this.open()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const request = ++this.speech
    if (this.spoken) this.release(this.spoken)
    void this.syllables(ctx)
      .then((buffer) => {
        if (request !== this.speech) return
        const node = (this.spoken = this.source(buffer, voice, 1))
        node.playbackRate.value = this.settings.voiceSpeed
        node.start(0, degree * voiceSlot, voiceSlot)
      })
      .catch(() => {})
  }

  private release(node: AudioBufferSourceNode) {
    const envelope = this.active.get(node)
    if (!envelope) return
    this.active.delete(node)
    const now = envelope.context.currentTime
    envelope.gain.setTargetAtTime(0, now, 0.002)
    node.stop(now + 0.01)
  }

  stop() {
    this.generation++
    this.speech++
    for (const node of this.active.keys()) this.release(node)
    this.spoken = undefined
  }

  dispose() {
    this.stop()
    this.clips.clear()
    this.disposed = true
    if (this.nodes) void this.nodes.ctx.close().catch(() => {})
    this.nodes = undefined
  }
}
