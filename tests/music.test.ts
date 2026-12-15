import { describe, test, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { audio, songs } from '../src/music'
import { samplePitches } from '../src/music/bank'
import { renderPart, soloPart } from '../src/music/sampler'
import { instruments } from '../src/instruments'

// MPEG-1 Layer III frames hold 1152 samples per channel. Read the actual
// encoded frame count so a missing/truncated sprite cannot pass as a fixture.
function spriteDuration(file: Buffer) {
  const xing = file.indexOf('Xing')
  expect(xing).toBeGreaterThan(0)
  expect(file.readUInt32BE(xing + 12)).toBeLessThanOrEqual(file.length)
  return (file.readUInt32BE(xing + 8) * 1152) / 48000
}

describe('concert library', () => {
  test('covers all instruments with six distinct synchronized parts per piece', () => {
    expect(new Set(songs.map((song) => song.id)).size).toBeGreaterThanOrEqual(10)
    const used = new Set<number>()
    for (const song of songs) {
      expect(song.duration).toBeGreaterThanOrEqual(60)
      expect(song.duration).toBeLessThanOrEqual(180)
      expect(new Set(song.parts.map((p) => p.id)).size).toBe(6)
      for (const { id, notes } of song.parts) {
        expect(instruments[id].id).toBe(id)
        expect(notes.length).toBeGreaterThan(30)
        expect(
          notes.every(
            (note, i) =>
              note.time >= (notes[i - 1]?.time ?? 0) &&
              note.duration > 0 &&
              note.time + note.duration < song.duration &&
              note.pitch > 0 &&
              note.pitch <= 127,
          ),
        ).toBe(true)
        used.add(id)
      }
    }
    expect(used.size).toBe(27)
  })

  test('ships all sample sprites and 5–15 second solo scores', () => {
    for (const { id } of instruments) {
      const slots = samplePitches[id]
      expect(slots.main.length).toBeGreaterThan(0)
      let seconds = 0.1
      for (const [layer, pitches] of Object.entries(slots)) {
        expect(pitches.every(Number.isFinite)).toBe(true)
        seconds += pitches.length * (layer === 'short' ? 0.96 : 2.88)
      }
      const duration = spriteDuration(readFileSync('public/music/' + id + '.mp3'))
      expect(duration).toBeGreaterThanOrEqual(seconds)
      expect(duration).toBeLessThan(seconds + 0.06)
      const last = soloPart(id).notes.at(-1)!
      expect(last.time + last.duration).toBeGreaterThanOrEqual(5)
      expect(last.time + last.duration).toBeLessThanOrEqual(15)
    }
  })
})

// Exercise the real typed-array renderer and source scheduling against a
// controllable Web Audio clock. No wall-time sleeps in transport tests.
class TestNode {
  buffer?: AudioBuffer
  context: TestContext
  constructor(ctx: TestContext) {
    this.context = ctx
  }
  connect(dest: TestNode) {
    return dest
  }
  disconnect = vi.fn()
  start = vi.fn()
  stop = vi.fn()
  gain = { setValueAtTime: vi.fn(), cancelAndHoldAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() }
  threshold = {}
  knee = {}
  ratio = {}
  attack = {}
  release = {}
  pan = {}
}

class TestContext {
  currentTime = 4
  sampleRate = 32000
  state = 'running'
  sources: TestNode[] = []
  // Substitute a known signal for the browser MP3 decoder. Preserve actual
  // sprite durations and the calibration pulse with a little encoder padding.
  async decodeAudioData(bytes: ArrayBuffer) {
    const sampleRate = 8000
    const frames = Math.round(spriteDuration(Buffer.from(bytes)) * sampleRate)
    const wave = new Float32Array(frames)
    wave[408] = 0.9
    // Alternate levels in adjacent 2880 ms slots so tests can
    // distinguish the two recorded snare hits.
    const size = 2.88 * sampleRate
    for (let j = 808; j < frames; j += 2 * size) {
      wave.fill(0.25, j, j + size)
      wave.fill(0.20, j + size, j + 2 * size)
    }
    return { sampleRate, getChannelData: () => wave }
  }
  createGain = () => new TestNode(this)
  createConvolver = this.createGain
  createDynamicsCompressor = this.createGain
  createStereoPanner = this.createGain
  createBufferSource = () => {
    const source = this.createGain()
    this.sources.push(source)
    return source
  }
  createBuffer(channels: number, length: number, rate: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length))
    return { duration: length / rate, getChannelData: (n: number) => data[n] }
  }
}

function localSamples() {
  vi.stubGlobal('fetch', async (path: string) => new Response(readFileSync('public' + path)))
}

test('the renderer aligns attacks and returns finite PCM for all instruments', async () => {
  localSamples()
  try {
    for (const { id } of instruments) {
      const part = soloPart(id)
      const pcm = await renderPart(new TestContext() as unknown as AudioContext, part, 7)
      const data = pcm.getChannelData(0)
      expect(data.length).toBe(7 * 48000)
      expect(data.every(Number.isFinite)).toBe(true)
      const start = Math.round(part.notes[0].time * 48000)
      expect(data.subarray(0, start).every((v) => v === 0)).toBe(true)
      expect(data.subarray(start, start + 960).some((s) => Math.abs(s) > 0.1)).toBe(true)
      expect(data.at(-1)).toBe(0)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

test('successive snare hits use different takes and replay in the same order', async () => {
  localSamples()
  try {
    const notes = [0, 0.5, 1].map((time) => ({ time, pitch: 60, duration: 0.1 }))
    for (let play = 0; play < 2; play++) {
      const pcm = await renderPart(new TestContext() as unknown as AudioContext, { id: 18, notes }, 1.5)
      const wave = pcm.getChannelData(0)
      const [first, second, third] = notes.map((note) => wave[48000 * note.time + 480])
      expect(second / first).toBeCloseTo(0.8)
      expect(third).toBe(first)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

test('one synchronized clock through preroll, 20 gain changes, pause, replay and end', async () => {
  localSamples()
  const ctx = new TestContext()
  vi.stubGlobal(
    'AudioContext',
    class {
      constructor() {
        return ctx
      }
    },
  )
  try {
    await audio.prepare({ ...songs[0], parts: [soloPart(8), soloPart(11)], duration: 7 })
    audio.play(-2)
    expect(audio.time()).toBe(-2)
    ctx.currentTime = 6.9
    for (let i = 0; i < 20; i++) audio.mix(8, i % 2)
    audio.group(1, 0.5)
    expect(ctx.sources.length).toBe(2)
    for (const source of ctx.sources) {
      expect(source.start).toHaveBeenCalledWith(6.1, 0)
      expect(source.stop).not.toHaveBeenCalled()
    }
    audio.pause()
    ctx.currentTime = 21
    const saved = audio.time()
    expect(saved).toBeCloseTo(0.8, 6)
    expect(audio.playing()).toBe(false)
    expect(ctx.sources.every((source) => source.stop.mock.calls.length === 1)).toBe(true)
    audio.play(saved)
    expect(audio.playing()).toBe(true)
    expect(ctx.sources.length).toBe(4)
    for (const source of ctx.sources.slice(2)) expect(source.start).toHaveBeenCalledWith(21.1, saved)
    ctx.currentTime = 40
    expect(audio.playing()).toBe(false)
    expect(audio.time()).toBe(7)
    audio.stop()
    expect(audio.time()).toBe(0)

    // Rhythm mode starts only the backing track. No phrase is scheduled
    // until the judge accepts a hit, even when the song clock advances.
    audio.play(0, 8)
    expect(ctx.sources).toHaveLength(5)
    expect(ctx.sources[4].buffer).toBe(ctx.sources[1].buffer)
    ctx.currentTime += 0.3
    audio.playPhrase(0.2, 0.8)
    expect(ctx.sources).toHaveLength(6)
    const hit = ctx.sources[5]
    expect(hit.buffer).toBe(ctx.sources[0].buffer)
    expect(hit.start.mock.calls[0][0]).toBe(ctx.currentTime)
    expect(hit.start.mock.calls[0][1]).toBe(0.2)
    expect(hit.start.mock.calls[0][2]).toBeCloseTo(0.6)
    audio.endPhrase()
    expect(hit.stop).toHaveBeenCalledOnce()
    expect(ctx.sources[4].stop).not.toHaveBeenCalled()
    audio.playPhrase(0.8, 1.2)
    audio.pause()
    expect(ctx.sources[6].stop).toHaveBeenCalledOnce()
    expect(ctx.sources[4].stop).toHaveBeenCalledOnce()
    audio.playPhrase(1.2, 2)
    expect(ctx.sources).toHaveLength(7)
    audio.stop()
  } finally {
    vi.unstubAllGlobals()
  }
})
