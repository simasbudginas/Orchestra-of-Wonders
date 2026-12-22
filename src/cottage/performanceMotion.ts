import type { Note, Part } from '../music/scores'

export const rest = { pulse: 0, strike: 0, hold: 0, bow: 0, pitch: 0, hand: 0 }
const clamp = (n: number) => Math.min(1, Math.max(0, n))
function current(notes: Note[], t: number) {
  let lo = 0
  let hi = notes.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (notes[mid].time <= t) lo = mid + 1
    else hi = mid
  }
  return lo - 1
}

function accent(note: Note, age: number, hold: number) {
  return Math.min(1, (0.62 + (note.velocity ?? 1) * 0.48) * (0.7 * Math.exp(-age * 9) + 0.3 * hold))
}
export function accentAt(notes: Note[], t: number) {
  const note = notes[current(notes, t)]
  if (!note) return 0
  const age = t - note.time
  return accent(note, age, clamp(1 + (note.duration - age) / 0.12))
}

// Prepare one motion per attack in the final, transposed part. A chord calls
// for one stroke, even when several tracks share a single performer.
export function gestures({ notes, id }: Part, duration: number, loop: boolean) {
  const strokes: Note[] = []
  let low = Infinity,
    high = -Infinity
  for (const note of notes) {
    const previous = strokes.at(-1)
    if (previous?.time === note.time) {
      previous.duration = Math.max(note.duration, previous.duration)
      previous.velocity = Math.max(note.velocity ?? 1, previous.velocity ?? 1)
      previous.pitch = Math.max(note.pitch, previous.pitch)
    } else strokes.push({ ...note })
    low = Math.min(low, note.pitch)
    high = Math.max(high, note.pitch)
  }
  const pitch = strokes.map((n) =>
    id === 24
      ? n.pitch === 36
        ? -1
        : n.pitch === 42
          ? 1
          : 0
      : high === low
        ? 0
        : (2 * (n.pitch - low)) / (high - low) - 1,
  )
  return (elapsed: number) => {
    if (elapsed < 0 || !strokes.length) return rest
    const pass = loop ? Math.floor(elapsed / duration) : 0
    const time = elapsed - pass * duration
    const i = current(strokes, time)
    const note = strokes[i]
    if (!note) return rest
    const age = time - note.time
    const hold = clamp(1 + (note.duration - age) / 0.12)
    if (!hold) return rest
    const hand = (i + pass * strokes.length) % 2 ? 1 : -1
    const next = strokes[i + 1]?.time ?? duration + (loop ? strokes[0].time : Infinity)
    const length = Math.min(next - note.time, note.duration)
    // Keep the bow in contact across legato notes, release it during rests.
    const travel = clamp(age / length)
    const contact = next - note.time - length < 0.06 ? 1 : hold
    return {
      pulse: accent(note, age, hold),
      strike: clamp(1 - age / Math.min(0.18, length)) * (0.65 + 0.35 * clamp(note.velocity ?? 1)),
      hold,
      bow: hand * (1 - 2 * travel) * contact,
      pitch: pitch[i] * hold,
      hand,
    }
  }
}
