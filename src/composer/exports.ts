import { instruments } from '../instruments'
import { renderPart } from '../music/sampler'
import { arrange, beatsOf, harmony, type Piece } from './theory'
import { makeSheet } from './sheet'

function download(title: string, extension: string, body: Blob) {
  const link = document.createElement('a')
  link.download = (title.trim().replace(/[\\/:*?"<>|]/g, '-') || 'Music') + '.' + extension
  link.href = URL.createObjectURL(body)
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

// SMF type 1, with a conductor track and a separate channel per player.
const programs = [
  40, 41, 42, 43, 46, 73, 72, 71, 71, 68, 70, 65, 56, 57, 60, 58, 58, 47, 0, 0, 0, 0, 13, 0, 0, 0, 8,
]
const drums: Record<number, number> = { 18: 38, 19: 36, 20: 49, 21: 81, 23: 54 }
const ppq = 480
function word(x: number) {
  return [(x >> 8) & 255, x & 255]
}
function chunk(type: string, data: number[]) {
  return [...new TextEncoder().encode(type), ...word(data.length >> 16), ...word(data.length), ...data]
}
function variable(x: number) {
  const result = [x & 127]
  while ((x >>>= 7)) result.unshift((x & 127) | 128)
  return result
}
function meta(type: number, text: string) {
  const bytes = new TextEncoder().encode(text)
  return [255, type, ...variable(bytes.length), ...bytes]
}
type MidiMessage = { tick: number; data: number[] }
function track(messages: MidiMessage[], end: number) {
  const data: number[] = []
  let last = 0
  messages.sort((a, b) => a.tick - b.tick)
  for (const { tick, data: bytes } of messages) {
    data.push(...variable(tick - last), ...bytes)
    last = tick
  }
  data.push(...variable(Math.max(0, end - last)), 255, 47, 0)
  return chunk('MTrk', data)
}
export function midi(piece: Piece) {
  const score = arrange(piece)
  const ticks = (ppq * piece.tempo) / 60
  const end = beatsOf(piece) * ppq
  const us = Math.round(60_000_000 / piece.tempo)
  const minor = piece.mood === 1 || piece.mood === 2
  const fifths = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5][(piece.key + (minor ? 3 : 0)) % 12]
  const conductor: MidiMessage[] = [
    { tick: 0, data: meta(3, piece.title) },
    { tick: 0, data: [255, 81, 3, us >>> 16, ...word(us)] },
    { tick: 0, data: [255, 88, 4, 4, 2, 24, 8] },
    { tick: 0, data: [255, 89, 2, fifths & 255, Number(minor)] },
  ]
  if (piece.auto)
    harmony(piece).forEach((chord, i) => conductor.push({ tick: i * 4 * ppq, data: meta(6, chord) }))
  const tracks = [track(conductor, end)]
  for (const lane of new Set(score.map((e) => e.track))) {
    const events = score.filter((e) => e.track === lane)
    const id = events[0].instrument
    const channel = drums[id] || id === 24 ? 9 : lane
    const notes: MidiMessage[] = [{ tick: 0, data: meta(3, instruments[id].name[1]) }]
    if (channel !== 9) notes.push({ tick: 0, data: [192 | channel, programs[id]] })
    // Insert note-offs before any repeated attack at the same tick.
    events.forEach((e) => {
      const pitch = drums[id] ?? e.pitch
      const on = Math.round(e.time * ticks)
      const off = Math.round((e.time + e.duration) * ticks)
      notes.push({
        tick: on,
        data: [144 | channel, pitch, Math.max(1, Math.min(127, Math.round(e.gain * 127)))],
      })
      notes.push({ tick: off, data: [128 | channel, pitch, 0] })
    })
    tracks.push(track(notes, end))
  }
  return new Uint8Array([
    ...chunk('MThd', [...word(1), ...word(tracks.length), ...word(ppq)]),
    ...tracks.flat(),
  ])
}

export function saveMidi(piece: Piece) {
  download(piece.title, 'mid', new Blob([midi(piece)], { type: 'audio/midi' }))
}

// Render the score independent of the live playback level. Keep the two
// microphones of stereo sample banks and leave a little room for their tails.
const rate = 48000
export function wave(left: Float32Array, right: Float32Array) {
  const length = left.length
  const header = new DataView(new ArrayBuffer(44 + length * 4))
  const tag = (i: number, text: string) => {
    for (const ch of text) header.setUint8(i++, ch.charCodeAt(0))
  }
  tag(0, 'RIFF')
  header.setUint32(4, 36 + length * 4, true)
  tag(8, 'WAVEfmt ')
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true)
  header.setUint16(22, 2, true)
  header.setUint32(24, rate, true)
  header.setUint32(28, rate * 4, true)
  header.setUint16(32, 4, true)
  header.setUint16(34, 16, true)
  tag(36, 'data')
  header.setUint32(40, length * 4, true)
  let peak = 0
  for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
  const scale = 32767 * Math.min(1, 0.975 / peak)
  for (let i = 0; i < length; i++) {
    header.setInt16(44 + 4 * i, Math.round(left[i] * scale), true)
    header.setInt16(46 + 4 * i, Math.round(right[i] * scale), true)
  }
  return header.buffer
}
export async function renderWave(piece: Piece, ctx: AudioContext) {
  const seconds = (beatsOf(piece) * 60) / piece.tempo + 1
  const left = new Float32Array(Math.round(rate * seconds))
  const right = new Float32Array(left.length)
  const events = arrange(piece)
  // Render sequentially so only one part needs temporary PCM storage.
  for (const id of new Set(events.map((e) => e.instrument))) {
    const notes = events.filter((e) => e.instrument === id).map((e) => ({ ...e, velocity: e.gain * 0.88 }))
    const part = await renderPart(ctx, { id, notes }, seconds)
    const l = part.getChannelData(0)
    const r = part.numberOfChannels > 1 ? part.getChannelData(1) : l
    for (let i = 0; i < part.length; i++) {
      left[i] += l[i]
      right[i] += r[i]
    }
  }
  return wave(left, right)
}
export async function saveWav(piece: Piece) {
  const ctx = new AudioContext({ sampleRate: rate })
  try {
    const audio = await renderWave(piece, ctx)
    download(piece.title, 'wav', new Blob([audio], { type: 'audio/wav' }))
  } finally {
    await ctx.close()
  }
}

export function printSheet(piece: Piece, lang: 0 | 1) {
  download(piece.title, 'pdf', makeSheet(piece, lang))
}
