import { asset } from '../assets.ts'
import { samplePitches, type Articulation } from './bank'
import type { Note, Part } from './scores'

// One 48 kHz sprite per instrument. Decode only the six requested players.
// Group takes by nominal pitch but keep each take's individual tuning.
type Take = { pitch: number; data: Float32Array; rate: number }
type Zone = { key: number; takes: Take[] }
type Instrument = { main: Zone[] } & Partial<Record<Articulation, Zone[]>>
const cache = new Map<number, Promise<Instrument>>()
const rate = 48000

async function load(ctx: AudioContext, id: number): Promise<Instrument> {
  const request = await fetch(asset(`/music/${id}.mp3`))
  if (!request.ok) throw Error(`Sample ${id}: HTTP ${request.status}`)
  const buffer = await ctx.decodeAudioData(await request.arrayBuffer())
  const wave = buffer.getChannelData(0)
  const hz = buffer.sampleRate
  // The inaudible prefix contains a short marker at +50 ms. Use it to
  // compensate for differences in MP3 padding across browser decoders.
  const marker = wave.findIndex((v) => v > 0.35)
  if (marker < 0 || marker > 0.2 * hz) throw Error(`Invalid sprite header ${id}`)
  const start = marker + Math.round(0.05 * hz)
  let ms = 0
  const instrument: Instrument = { main: [] }
  const slots = samplePitches[id]
  for (const articulation of Object.keys(slots) as Articulation[]) {
    const zones: Zone[] = []
    for (const pitch of slots[articulation]!) {
      const first = start + Math.round((ms * hz) / 1000)
      ms += articulation === 'short' ? 960 : 2880
      const last = start + Math.round((ms * hz) / 1000)
      // Each slot includes 25 ms of reserved end padding.
      if (wave.length < last - 0.02 * hz) throw Error(`Truncated sample sprite ${id}`)
      const key = Math.round(pitch)
      if (zones[zones.length - 1]?.key !== key) zones.push({ key, takes: [] })
      zones[zones.length - 1]!.takes.push({ pitch, rate: hz, data: wave.subarray(first, last) })
    }
    instrument[articulation] = zones
  }
  return instrument
}

function bank(ctx: AudioContext, id: number) {
  // A failed transfer must be retryable. Keep one sextet in memory.
  let pending = cache.get(id)
  if (pending) cache.delete(id)
  else {
    pending = load(ctx, id).catch((err) => {
      if (cache.get(id) === pending) cache.delete(id)
      throw err
    })
  }
  cache.set(id, pending)
  if (cache.size > 6) cache.delete(cache.keys().next().value!)
  return pending
}

function closest(zones: Zone[], pitch: number) {
  return zones.reduce((a, b) => (Math.abs(a.key - pitch) <= Math.abs(b.key - pitch) ? a : b))
}

// Balance piercing upper voices against the softer percussion and strings.
const trim = [
  0.81, 0.93, 0.94, 0.98, 0.95, 1.04, 0.84, 0.9, 1.01, 0.87, 0.99, 0.95, 0.8, 1.02, 1, 1.04, 1.08, 1.3, 1.16,
  1.38, 1.8, 1.48, 1.24, 0.96, 1.15, 1.02, 1.1,
]

function releaseTime(id: number) {
  if (id === 4 || id === 25 || id === 26) return 0.92
  if (id === 20 || id === 21) return 0.85
  if (id === 24 || id === 18) return 0.21
  if (id >= 17) return 0.45
  return id <= 3 ? 0.16 : 0.118
}

// Place each attack directly on the score's clock. Interpolate the waveform
// with four points, preserving high harmonics when transposing a recording.
function writeNote(dest: Float32Array, note: Note, id: number, sample: Take, gain: number) {
  const start = Math.round(note.time * rate)
  const step = (sample.rate / rate) * 2 ** ((note.pitch - sample.pitch) / 12)
  const attack = rate * (id === 4 || id >= 17 ? 0.0007 : 0.008)
  const release = rate * releaseTime(id)
  const level = (note.velocity ?? 1) * gain * trim[id]
  const wave = sample.data
  const limit = Math.floor(
    Math.min(dest.length - start, (wave.length - 2) / step, note.duration * rate + release),
  )
  for (let i = 1; i < limit; i++) {
    const f = i * step,
      n = Math.floor(f),
      t = f - n
    const a = wave[n - 1] ?? 0,
      b = wave[n],
      c = wave[n + 1],
      d = wave[n + 2]
    const m = (c - a) * 0.5,
      k = (d - b) * 0.5
    const s = b + t * (m + t * (3 * (c - b) - 2 * m - k + t * (2 * (b - c) + m + k)))
    const tail = Math.min(1, (limit - i - 1) / release)
    dest[start + i] += level * s * Math.min(1, i / attack) * tail * tail
  }
}

export async function renderPart(ctx: AudioContext, part: Part, seconds: number): Promise<AudioBuffer> {
  const { id, notes } = part
  const samples = await bank(ctx, id)
  const buffer = ctx.createBuffer(1, Math.round(seconds * rate), rate)
  const data = buffer.getChannelData(0)
  // Rotate separately for each register and articulation. Seeking and replay
  // use the same rendered performance, including the player's rhythm stem.
  const cursor = new Map<Zone, number>()
  for (const note of notes) {
    const play = (zone: Zone, gain = 1) => {
      const index = cursor.get(zone) ?? 0
      cursor.set(zone, (index + 1) % zone.takes.length)
      writeNote(data, note, id, zone.takes[index], gain)
    }
    const short = samples.short && closest(samples.short, note.pitch)
    const main = closest(samples.main, note.pitch)
    if (samples.pizz && part.role === 'bass' && note.duration < 0.4) {
      play(closest(samples.pizz, note.pitch))
    } else if (
      short &&
      Math.abs(short.key - note.pitch) <= 4 &&
      note.duration <= (id <= 3 || id === 16 ? 0.39 : 0.265)
    ) {
      // Recorded spiccato bows and tongued attacks for quick passages.
      play(short)
    } else if (samples.soft) {
      // Crossfade between soft and medium mallets as the score builds.
      const strength = Math.min(1, Math.max(0, ((note.velocity ?? 1) - 0.55) * 1.5))
      play(closest(samples.soft, note.pitch), Math.sqrt(1 - strength))
      play(main, Math.sqrt(strength))
    } else if (samples.section && part.role) {
      // Layer a soloist's attack into the section's sustained bows.
      play(main, 0.52)
      play(closest(samples.section, note.pitch), 0.83)
    } else play(main)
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
  // Unpitched hits have short, bright attacks. Match their solo loudness
  // separately from the sustained motif and the ensemble accompaniment.
  const soloGain: Partial<Record<number, number>> = {
    3: 0.78,
    18: 1,
    19: 1.24,
    20: 0.49,
    21: 0.52,
    23: 0.66,
    24: 1.16,
  }
  const notes = motif.map((v, i) => ({
    pitch: id === 24 ? drum[i] : base + ([18, 19, 20, 21, 23].includes(id) ? 0 : v),
    time: 0.05 + i * 0.355,
    duration: i === 15 ? 0.85 : 0.278,
    velocity: (i % 4 === 0 ? 1 : 0.76) * (soloGain[id] ?? 1),
  }))
  return { id, notes }
}
