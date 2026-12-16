export type Clef = 'treble' | 'bass'

// Diatonic steps relative to C0. Accidentals change the sound, not the
// position of the written letter. The middle lines are B4 and D3.
const degrees = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]
const altered = new Set([1, 3, 6, 8, 10])

export function spell(notes: (number | null)[], clef: Clef, flats: boolean, barEnds: number[] = []) {
  const signs = new Map<number, string>()
  const middle = clef === 'bass' ? 22 : 34
  return notes.map((pitch, i) => {
    if (barEnds.includes(i - 1)) signs.clear()
    if (pitch === null) return null
    const chroma = pitch % 12
    const accidental = altered.has(chroma) ? (flats ? 'flat' : 'sharp') : ''
    const step = (Math.floor(pitch / 12) - 1) * 7 + degrees[chroma] + Number(accidental === 'flat')
    const previous = signs.get(step) ?? ''
    signs.set(step, accidental)
    const sign = previous === accidental ? '' : accidental || 'natural'
    const y = (middle - step) * 10
    const ledger: number[] = []
    for (let line = 60; line <= Math.abs(y); line += 20) ledger.push(Math.sign(y) * line)
    return { pitch, y, sign, ledger }
  })
}
