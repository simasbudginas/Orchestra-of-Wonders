import { describe, test, expect, vi } from 'vitest'
import { statSync } from 'node:fs'
import { audio, songs } from '../src/music'
import { samplePitches } from '../src/music/bank'
import { renderPart, soloPart } from '../src/music/sampler'
import { instruments } from '../src/instruments'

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
    for (const id of Object.keys(samplePitches)) {
      expect(statSync('public/music/' + id + '.mp3').size).toBeGreaterThan(10000)
    }
    for (const { id } of instruments) {
      const last = soloPart(id).notes.at(-1)!
      expect(last.time + last.duration).toBeGreaterThanOrEqual(5)
      expect(last.time + last.duration).toBeLessThanOrEqual(15)
    }
  })
})

// Exercise the real typed-array renderer and source scheduling against a
// controllable Web Audio clock. No wall-time sleeps in transport tests.
class TestNode {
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

test('all synthetic voices produce finite non-silent PCM', async () => {
  for (const id of [8, 11, 15, 22, 26]) {
    const pcm = await renderPart(new TestContext() as unknown as AudioContext, soloPart(id), 7)
    const data = pcm.getChannelData(0)
    expect(data.every(Number.isFinite)).toBe(true)
    expect(data.some((s) => Math.abs(s) > 0.1)).toBe(true)
    expect(data[0]).toBe(0)
    expect(data.at(-1)).toBe(0)
  }
})

test('one synchronized clock through preroll, 20 gain changes, pause, replay and end', async () => {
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
  } finally {
    vi.unstubAllGlobals()
  }
})
