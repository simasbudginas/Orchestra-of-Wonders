import { repertoire } from '../academy/repertoire'
import { parts } from './games'
import { letter, noteName } from '../academy/notes'
import type { Lang } from '../save'

export type NotePad = { pitch: number | null; pads: number[] }
export type Step = { at: number; beats: number; bar: number; pulse: number; voices: NotePad[] }
// A phrase can include two SOLs an octave apart in Happy Birthday.
export function pitchLabel(pitch: number, pads: number[], lang: Lang, letters = false) {
  const label = letters ? letter(pitch).slice(0, -1) : noteName(pitch, false, lang)
  return label + (pads.includes(pitch - 12) ? '↑' : '')
}
export type Attempt = { pitch: number; time: number; retry: boolean }
export type Take = (Attempt | undefined)[][]
export const togetherMs = 220

// Give each part a keyboard for the whole phrase. Keep the notes in pitch
// order and only move the keyboard when the next phrase needs a new key.
function keyboard(phrase: number[], previous: number[]) {
  const tones = new Set(phrase)
  if (previous.length && phrase.every((pitch) => previous.includes(pitch))) return previous
  const closest = Math.min(...phrase)
  for (const pitch of [
    ...previous,
    closest + 2,
    closest + 4,
    closest + 5,
    closest + 7,
    closest + 9,
    closest + 11,
    closest + 12,
  ]) {
    if (tones.size >= 4) break
    if ([0, 2, 4, 5, 7, 9, 11].includes(pitch % 12)) tones.add(pitch)
  }
  return [...tones].sort((a, b) => a - b)
}

function assignPads(steps: Step[], voice: number) {
  let first = 0
  let keys: number[] = []
  while (first < steps.length) {
    const pitches = new Set<number>()
    let next = first
    let boundary = first
    while (next < steps.length) {
      if (steps[next].pulse === 0) boundary = next
      const pitch = steps[next].voices[voice].pitch
      if (pitch !== null) pitches.add(pitch)
      if (pitches.size > 4) break
      next++
    }
    // Prefer a change of keys on the bar line.
    const end = next === steps.length || boundary === first ? next : boundary
    const phrase = steps
      .slice(first, end)
      .map((step) => step.voices[voice].pitch)
      .filter((n): n is number => n !== null)
    keys = keyboard(phrase, keys)
    for (let i = first; i < end; i++) steps[i].voices[voice].pads = keys
    first = end
  }
}

// Preserve the classroom arrangements' rhythm, including pickups, dotted
// notes, eighth notes and waltz time. Add a pulse inside long notes so the
// accompaniment can answer a held melody.
function arrange(score: (typeof repertoire)[number]) {
  const steps: Step[] = []
  let bar = 0,
    pulse = 0
  for (const note of score.notes) {
    for (let offset = 0; offset < note.beats; ) {
      const beats = Math.min(note.beats - offset, 1 - (pulse % 1))
      const [root, fifth, third] = note.chord
      const closing = note === score.notes.at(-1)
      const accent = pulse === 0 || (pulse === 2 && score.meter === 4)
      const onBeat = Number.isInteger(pulse)
      const melody = offset === 0 ? note.pitch : null
      const bass = accent || (closing && !offset) ? root : null
      const harp = onBeat && (!accent || closing) ? (pulse === 1 ? third : fifth) : null
      const bell =
        onBeat && ((pulse === 0 && bar % 2 === 0) || pulse === score.meter - 1 || closing)
          ? closing
            ? 72
            : pulse === 0
              ? third + 12
              : fifth + 12
          : null
      // Only include attacks. A one-beat rest stays silent if there is
      // nothing for a particular player to do.
      const voices = [melody, bass, harp, bell].map((pitch) => ({ pitch, pads: [] }))
      steps.push({ at: note.at + offset, beats, bar, pulse, voices })
      offset += beats
      pulse += beats
    }
    if (note.end) {
      bar++
      pulse = 0
    }
  }
  parts.forEach((_, voice) => assignPads(steps, voice))
  return { title: score.title, bpm: score.bpm, total: score.total, meter: score.meter, steps, bars: bar }
}
export const pieces = repertoire.map(arrange)
export type DuetPiece = (typeof pieces)[number]

export function seatRoles(count: number, lead: number) {
  return Array.from({ length: count }, (_, i) => (i + count - lead) % count)
}

export function correct(note: NotePad, attempt: Attempt | undefined) {
  return attempt !== undefined && note.pitch === attempt.pitch
}

// A chord bonus is shared. Single-player beats don't dilute it and retries
// still earn half of the note's value. Each part is worth the same 200.
export function totals(piece: DuetPiece, roles: number[], take: Take) {
  const max = roles.map(() => 0)
  const hits = roles.map(() => 0)
  const earned = roles.map(() => 0)
  let chords = 0,
    together = 0,
    lastTogether = -1
  piece.steps.forEach((step, index) => {
    const entries = take[index] || []
    const times: number[] = []
    let expected = 0
    roles.forEach((voice, seat) => {
      const note = step.voices[voice]
      if (note.pitch === null) return
      expected++
      max[seat]++
      const attempt = entries[seat]
      if (!attempt || !correct(note, attempt)) return
      hits[seat]++
      earned[seat] += attempt.retry ? 0.5 : 1
      if (!attempt.retry) times.push(attempt.time)
    })
    if (expected >= 2) {
      chords++
      if (times.length === expected && Math.max(...times) - Math.min(...times) <= togetherMs) {
        together++
        lastTogether = index
      }
    }
  })
  const shared = chords ? (20 * together) / chords : 0
  const scores = hits.map((_, seat) => Math.round(((chords ? 180 : 200) * earned[seat]) / max[seat] + shared))
  return { scores, hits, max, together, chords, lastTogether }
}
