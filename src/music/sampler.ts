import { asset } from '../assets.ts'
import { samplePitches } from './bank'
import type { Note, Part } from './scores'

// One calibrated audio sprite per sampled instrument. This keeps initial page
// cost independent of the number of songs. Decode only the requested parts.
type Sample = { pitch: number; data: Float32Array; rate: number }
const cache = new Map<number, Promise<Sample[]>>()
const rate = 32000
const slot = 2.6

async function load(ctx: AudioContext, id: number): Promise<Sample[]> {
  const request = await fetch(asset(`/music/${id}.mp3`))
  if (!request.ok) throw Error(`Sample ${id}: HTTP ${request.status}`)
  const buffer = await ctx.decodeAudioData(await request.arrayBuffer())
  const wave = buffer.getChannelData(0)
  const hz = buffer.sampleRate
  // The inaudible prefix contains a short marker at +50 ms. Use it to
  // compensate for differences in MP3 padding across browser decoders.
  const marker = wave.findIndex((v) => v > 0.35)
  const start = marker + Math.round(0.05 * hz)
  const pitches = samplePitches[id]
  if (marker < 0 || marker > 0.2 * hz || wave.length < start + (slot * pitches.length - 0.02) * hz)
    throw Error(`Invalid or truncated sample sprite ${id}`)
  return pitches.map((pitch, n) => ({
    data: wave.subarray(start + Math.round(n * slot * hz), start + Math.round((n + 1) * slot * hz)),
    pitch,
    rate: hz,
  }))
}

function bank(ctx: AudioContext, id: number) {
  // Keep the most recent section in memory and leave other files in the
  // browser's HTTP cache. A failed transfer must be retryable.
  let asset = cache.get(id)
  if (asset) cache.delete(id)
  else {
    asset = load(ctx, id).catch((err) => {
      if (cache.get(id) === asset) cache.delete(id)
      throw err
    })
  }
  cache.set(id, asset)
  if (cache.size > 8) cache.delete(cache.keys().next().value!)
  return asset
}

function closest(samples: Sample[], pitch: number) {
  return samples.reduce((a, b) => (Math.abs(a.pitch - pitch) < Math.abs(b.pitch - pitch) ? a : b))
}

// Original synthetic voices for instruments unavailable in the sample set.
// Reed and brass partials, then the inharmonic modes of wood and metal bars.
const voices: Record<number, [number, number][]> = {
  8: [
    [1, 1],
    [2, 0.12],
    [3, 0.71],
    [4, 0.11],
    [5, 0.32],
    [7, 0.13],
    [9, 0.17],
    [11, 0.07],
  ],
  11: [
    [1, 0.85],
    [2, 0.65],
    [3, 0.56],
    [4, 0.32],
    [5, 0.46],
    [6, 0.22],
    [7, 0.09],
    [8, 0.11],
    [10, 0.07],
  ],
  15: [
    [1, 1],
    [2, 0.82],
    [3, 0.43],
    [4, 0.16],
    [5, 0.12],
    [6, 0.05],
  ],
  22: [
    [1, 1],
    [3.02, 0.52],
    [6.62, 0.26],
    [9.1, 0.09],
  ],
  26: [
    [1, 1],
    [2.01, 0.09],
    [5.41, 0.4],
    [9.22, 0.13],
    [13.2, 0.09],
  ],
}

function synth(id: number, pitch: number, duration: number): Sample {
  const hz = 440 * 2 ** ((pitch - 69) / 12)
  const samples = new Float32Array(Math.ceil((duration + releaseTime(id)) * rate) + 2)
  const bar = id >= 22
  const vibrato = id === 11 ? 0.4 : 0.19
  for (const [mode, weight] of voices[id]) {
    if (hz * mode > rate * 0.45) continue
    const falloff = Math.exp((-(id === 22 ? 8 : 1.75) * mode ** 0.69) / rate)
    let amp = weight * 0.23
    let phase = mode * 1.35
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate
      const modulation = bar ? 0 : Math.sin(t * 32) * vibrato * Math.min(1, t * 3)
      samples[i] += amp * Math.sin(phase + modulation)
      phase += (hz * mode * 2 * Math.PI) / rate
      if (bar) amp *= falloff
    }
  }
  return { data: samples, pitch, rate }
}

function releaseTime(id: number) {
  if (id === 24) return 0.1
  if (id === 4 || id === 26) return 0.63
  return id >= 17 ? 0.3 : 0.084
}

// Every event is placed on an integer sample of the same offline timeline.
// Song playback never creates a timer per note and does not depend on FPS.
function writeNote(dest: Float32Array, note: Note, id: number, sample: Sample) {
  const percussive = id === 4 || id >= 17
  const start = Math.round(note.time * rate)
  const step = (sample.rate / rate) * 2 ** ((note.pitch - sample.pitch) / 12)
  const attack = rate * (percussive ? 0.002 : id === 15 ? 0.045 : 0.018)
  const release = rate * releaseTime(id)
  const level =
    (note.velocity ?? 1) * (id === 6 ? 0.54 : id === 12 ? 0.79 : id === 22 ? 1.34 : id === 26 ? 1.27 : 0.95)
  const limit = Math.floor(
    Math.min(dest.length - start, (sample.data.length - 2) / step, note.duration * rate + release),
  )
  for (let i = 0; i < limit; i++) {
    const f = i * step,
      n = Math.floor(f)
    const s = sample.data[n] + (sample.data[n + 1] - sample.data[n]) * (f - n)
    const tail = Math.min(1, (limit - i) / release)
    dest[start + i] += level * s * Math.min(1, i / attack) * tail * tail
  }
}

export async function renderPart(ctx: AudioContext, part: Part, seconds: number): Promise<AudioBuffer> {
  const { id, notes } = part
  const samples = samplePitches[id] ? await bank(ctx, id) : []
  const drums = id === 24 ? await Promise.all([19, 18, 20].map((i) => bank(ctx, i))) : []
  const generated = new Map<number, Sample>()
  const buffer = ctx.createBuffer(1, Math.round(seconds * rate), rate)
  const data = buffer.getChannelData(0)
  for (const note of notes) {
    if (id === 24) {
      // The drum kit uses its own key map for kick, snare and closed hats.
      const k = note.pitch === 36 ? 0 : note.pitch === 38 ? 1 : 2
      writeNote(
        data,
        { ...note, pitch: [63, 61, 73][k], duration: k === 2 ? 0.04 : note.duration },
        id,
        drums[k][0],
      )
    } else if (samples.length) {
      writeNote(data, note, id, closest(samples, note.pitch))
    } else {
      let sample = generated.get(note.pitch)
      if (!sample) {
        const longest = Math.max(...notes.filter((n) => n.pitch === note.pitch).map((n) => n.duration))
        sample = synth(id, note.pitch, longest)
        generated.set(note.pitch, sample)
      }
      writeNote(data, note, id, sample)
    }
  }
  return buffer
}

// The same short motif in register gives listeners a timbre comparison.
export function soloPart(id: number): Part {
  const base = [
    67, 55, 43, 31, 60, 72, 84, 60, 43, 67, 48, 60, 60, 48, 48, 43, 36, 41, 60, 60, 60, 60, 72, 60, 36, 60,
    72,
  ][id]
  const motif = [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 11, 7, 4, 0]
  const drum = [36, 42, 38, 42, 36, 36, 38, 42, 36, 42, 38, 38, 36, 42, 38, 36]
  const notes = motif.map((v, i) => ({
    pitch: id === 24 ? drum[i] : base + ([18, 19, 20, 21, 23].includes(id) ? 0 : v),
    time: 0.05 + i * 0.355,
    duration: i === 15 ? 0.85 : 0.278,
    velocity: (i % 4 === 0 ? 1 : 0.76) * (id >= 18 && id <= 23 && id !== 22 ? 0.53 : 1),
  }))
  return { id, notes }
}
