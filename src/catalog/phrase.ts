// A small, strict subset of ABC notation with an eighth-note unit and
// explicit accidentals. No key signature or accidental carries to the next note.
const pitches: Record<string, number> = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 }

export function readPhrase(id: string, text: string) {
  const pattern = /([_^]?)([A-Ga-gz])([,']?)([1-9]\d*)?(\/)?/y
  const notes = []
  let at = 0
  for (let i = 0; i < text.length; ) {
    if (/[\s|]/.test(text[i])) {
      i++
      continue
    }
    pattern.lastIndex = i
    const token = pattern.exec(text)
    if (!token) throw new Error(`Invalid note in ${id} at ${i}: ${text.slice(i, i + 8)}`)
    const [, alter, note, shift, units, half] = token
    const beats = Number(units || 1) / (half ? 4 : 2)
    if (beats > 16) throw new Error(`Excessive duration in ${id} at ${i}`)
    if (note === 'z') {
      if (alter || shift) throw new Error(`Invalid rest in ${id} at ${i}`)
    } else {
      const base = note.toUpperCase()
      const octave = (note === base ? 0 : 1) + (shift === ',' ? -1 : shift === "'" ? 1 : 0)
      const pitch = pitches[base] + octave * 12 + (alter === '^' ? 1 : alter === '_' ? -1 : 0)
      notes.push({ pitch, at, beats })
    }
    at += beats
    i = pattern.lastIndex
  }
  if (notes.length < 8) throw new Error(`Need at least eight notes for recognition in ${id}`)
  return notes
}
