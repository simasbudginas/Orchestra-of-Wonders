import { asset } from '../assets.ts'
import { samplePitches, type Articulation } from './bank'
import type { Note, Part } from './scores'

// One 48 kHz sprite per instrument. Decode only requested instruments.
// Group takes by nominal pitch but keep each take's individual tuning.
type Take = { pitch: number; channels: Float32Array[]; rate: number }
type Zone = { key: number; takes: Take[] }
type Instrument = { main: Zone[] } & Partial<Record<Articulation, Zone[]>>
const cache = new Map<number, Promise<Instrument>>()
const rate = 48000

async function load(ctx: AudioContext, id: number): Promise<Instrument> {
  const request = await fetch(asset(`/music/${id}.mp3`))
  if (!request.ok) throw Error(`Sample ${id}: HTTP ${request.status}`)
  const buffer = await ctx.decodeAudioData(await request.arrayBuffer())
  const wave = buffer.getChannelData(0)
  const channels = buffer.numberOfChannels === 2 ? [wave, buffer.getChannelData(1)] : [wave]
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
      zones[zones.length - 1]!.takes.push({
        pitch,
        rate: hz,
        channels: channels.map((w) => w.subarray(first, last)),
      })
    }
    instrument[articulation] = zones
  }
  return instrument
}

function bank(ctx: AudioContext, id: number) {
  // A failed transfer must be retryable. Keep one complete room ensemble in memory.
  let pending = cache.get(id)
  if (pending) cache.delete(id)
  else {
    pending = load(ctx, id).catch((err) => {
      if (cache.get(id) === pending) cache.delete(id)
      throw err
    })
  }
  cache.set(id, pending)
  if (cache.size > 8) cache.delete(cache.keys().next().value!)
  return pending
}

function closest(zones: Zone[], pitch: number) {
  return zones.reduce((a, b) => (Math.abs(a.key - pitch) <= Math.abs(b.key - pitch) ? a : b))
}

// Balance piercing upper voices against the softer percussion and strings.
const trim = [
  0.81, 0.93, 0.94, 0.98, 0.95, 1.04, 0.84, 0.9, 1.01, 0.87, 0.99, 0.95, 0.8, 1.02, 1, 1.04, 1.08, 1.3, 1.16,
  1.38, 1.8, 1.48, 1.24, 0.96, 1.15, 1.02, 1.1, 1.03, 0.93,
]

function releaseTime(id: number) {
  if (id === 4 || id === 25 || id === 26 || id === 27) return 0.92
  if (id === 20 || id === 21) return 0.85
  if (id === 24 || id === 18) return 0.21
  if (id === 28) return 0.15
  if (id >= 17) return 0.45
  return id <= 3 ? 0.235 : 0.16
}

// Four-point interpolation keeps the upper partials of transposed recordings.
// Both microphones follow exactly the same playback head and envelope.
function hermite(wave: Float32Array, n: number, t: number) {
  const b = wave[n],
    c = wave[n + 1]
  const m = (c - (wave[n - 1] ?? 0)) * 0.5
  const k = (wave[n + 2] - b) * 0.5
  return b + t * (m + t * (3 * (c - b) - 2 * m - k + t * (2 * (b - c) + m + k)))
}

function writeNote(dest: Float32Array[], note: Note, id: number, sample: Take, gain: number) {
  const start = Math.round(note.time * rate)
  const step = (sample.rate / rate) * 2 ** ((note.pitch - sample.pitch) / 12)
  const struck = id === 4 || (id >= 17 && id !== 28)
  const attack = rate * (struck ? 0.0007 : 0.008)
  const release = rate * releaseTime(id)
  const level = (note.velocity ?? 1) * gain * trim[id]
  const [left, right] = sample.channels
  const limit = Math.floor(
    Math.min(dest[0].length - start, (left.length - 2) / step, note.duration * rate + release),
  )
  const swell = !struck && note.duration > 0.35
  for (let i = 1; i < limit; i++) {
    const f = i * step,
      n = Math.floor(f),
      t = f - n
    const tail = Math.min(1, (limit - i - 1) / release)
    const phase = i / limit
    // A single, asymmetric swell for a sustained breath or bow. Leave the
    // natural transient and decay of hammers, drums and plucks intact.
    const expression = swell ? 0.86 + phase * (0.86 - 0.99 * phase) : 1
    const env = level * expression * Math.min(1, i / attack) * tail * tail
    dest[0][start + i] += env * hermite(left, n, t)
    if (right) dest[1][start + i] += env * hermite(right, n, t)
  }
}

// Keep the score clock and hit windows unchanged. Slightly stagger entrances
// behind the beat, never before a target, so missed notes stay silent.
// The fixed sequence is shared by replay, karaoke and the guide-free track.
function performance(part: Part, index: number, offset: number) {
  const note = part.notes[index]
  if (!part.role) return note
  const id = part.id
  const bowedOrBlown = id < 17 && id !== 4
  const seed = id * 117 + (offset + index) * 13.79
  const breath = Math.sin(seed * 0.37),
    touch = Math.sin(seed * 2.67)
  const delay = (bowedOrBlown ? 0.0055 : 0.003) * (1 + breath)
  const drift = bowedOrBlown ? 0.023 * Math.sin(seed) : 0
  return {
    ...note,
    time: note.time + delay,
    velocity: (note.velocity ?? 1) * (1 + 0.043 * touch),
    duration: note.duration * (1 + 0.039 * breath),
    pitch: note.pitch + drift,
  }
}

export async function renderPart(ctx: AudioContext, part: Part, seconds: number): Promise<AudioBuffer> {
  const render = await preparePart(ctx, part)
  return render(part.notes, seconds)
}

// Long performances in the cottage render short overlapping windows. Hold
// the selected sample bank and round-robin cursor for the whole performance
// so an eighth chair cannot evict the first chair's samples between windows.
export async function preparePart(ctx: AudioContext, { id, role }: Pick<Part, 'id' | 'role'>) {
  // Use one physical player in lessons. Section spiccato would otherwise
  // replace almost every violin note in a typical short classroom phrase.
  const soloViolin = id === 0 && !role
  const samples = await bank(ctx, soloViolin ? 29 : id)
  const cursor = new Map<Zone, number>()
  let offset = 0
  return (notes: Note[], seconds: number) => {
    const part = { id, role, notes }
    const channels = samples.main[0].takes[0].channels.length
    const buffer = ctx.createBuffer(channels, Math.round(seconds * rate), rate)
    const data = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c))
    for (let i = 0; i < notes.length; i++) {
      const note = performance(part, i, offset)
      const play = (zone: Zone, gain = 1) => {
        if (gain < 0.005) return
        const index = cursor.get(zone) ?? 0
        cursor.set(zone, (index + 1) % zone.takes.length)
        writeNote(data, note, id, zone.takes[index], gain)
      }
      const short = samples.short && closest(samples.short, note.pitch)
      const main = closest(samples.main, note.pitch)
      if (soloViolin) {
        // Choose a single bow rather than crossfading two independently
        // vibrating strings, which would turn a solo into a duet.
        play(samples.soft && (note.velocity ?? 1) < 0.79 ? closest(samples.soft, note.pitch) : main)
      } else if (samples.pizz && part.role === 'bass' && note.duration < 0.4) {
        play(closest(samples.pizz, note.pitch))
      } else if (
        short &&
        Math.abs(short.key - note.pitch) <= 4 &&
        note.duration <= (id === 0 ? 0.22 : id <= 3 || id === 16 ? 0.39 : 0.265)
      ) {
        play(short)
      } else {
        const section = samples.section && part.role
        const normal = section ? closest(samples.section!, note.pitch) : main
        const low = samples.soft && (!samples.section || section) ? closest(samples.soft, note.pitch) : normal
        const high = samples.forte ? closest(samples.forte, note.pitch) : normal
        // At the register limits avoid stretching a rare dynamic too far.
        const distance = Math.max(Math.abs(low.key - note.pitch), Math.abs(high.key - note.pitch))
        const weight = section ? 0.9 : 1
        if (low === high || distance > 5) play(normal, weight)
        else {
          const strength = Math.min(1, Math.max(0, ((note.velocity ?? 1) - 0.35) / 0.61))
          // Celesta strikes are phase-aligned. Independently played takes
          // use an equal-power crossfade to avoid dips in the middle.
          play(low, weight * (id === 26 ? 1 - strength : Math.sqrt(1 - strength)))
          play(high, weight * (id === 26 ? strength : Math.sqrt(strength)))
        }
        if (section) play(main, 0.44)
      }
    }
    offset += notes.length
    return buffer
  }
}

// The same short motif in register gives listeners a timbre comparison.
export function soloPart(id: number): Part {
  if (id === 0 || id === 27 || id === 28) {
    // Let sustained bows breathe and let the listener compare all six
    // unfretted strings. The voice stays within a comfortable fifth.
    const pitches =
      id === 0
        ? [67, 69, 72, 76, 72, 69, 67, 64, 67]
        : id === 27
          ? [40, 45, 50, 55, 59, 64, 59, 55, 40]
          : [48, 50, 52, 55, 53, 52, 50, 52, 48]
    const beats = [0, 1.5, 2, 3, 4.5, 5, 6, 7, 8]
    return {
      id,
      notes: pitches.map((pitch, i) => ({
        pitch,
        time: 0.05 + beats[i] * 0.63,
        duration: i === 8 ? 1.22 : (beats[i + 1] - beats[i]) * 0.63 * (id === 27 ? 0.74 : 0.96),
        velocity: [0.83, 0.69, 0.78, 0.94, 0.88, 0.72, 0.82, 0.72, 0.68][i],
      })),
    }
  }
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
    24: 0.94,
  }
  const notes = motif.map((v, i) => ({
    pitch: id === 24 ? drum[i] : base + ([18, 19, 20, 21, 23].includes(id) ? 0 : v),
    time: 0.05 + i * 0.355 + (i >= 8 ? 0.065 : 0) + Math.sin(i * 1.8) * 0.009,
    duration: i === 15 ? 0.85 : [0.334, 0.302, 0.245, 0.324, 0.351, 0.269, 0.235, 0.298][i % 8],
    velocity:
      [0.82, 0.7, 0.76, 0.96, 0.9, 0.72, 0.68, 0.61, 0.8, 0.84, 0.96, 1, 0.86, 0.8, 0.72, 0.67][i] *
      (soloGain[id] ?? 1),
  }))
  return { id, notes }
}
