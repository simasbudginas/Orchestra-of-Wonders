import { expect, test } from 'vitest'
import { songs } from '../src/music/scores'

test('both soloists carry the tune and also play independent replies', () => {
  for (const song of songs) {
    const melody = song.melody ?? []
    const lead = new Set(melody)
    const voices = song.parts.filter(({ role }) => role === 'theme' || role === 'answer')
    expect(voices).toHaveLength(2)
    for (const { notes } of voices) {
      expect(notes.some((n) => lead.has(n))).toBe(true)
      // At least one answer starts independently or on a different pitch class.
      const independent = notes.some((n) => {
        if (lead.has(n)) return false
        return !melody.some((m) => m.time === n.time && (m.pitch - n.pitch) % 12 === 0)
      })
      expect(independent).toBe(true)
    }
    const played = voices.flatMap((p) => p.notes).filter((n) => lead.has(n))
    expect(played.sort((a, b) => a.time - b.time)).toEqual(song.melody)
  }
})

test('all voices carry positive, varied dynamics', () => {
  for (const song of songs) {
    for (const part of song.parts) {
      const levels = part.notes.map((note) => note.velocity!)
      expect(levels.every((level) => Number.isFinite(level) && level > 0)).toBe(true)
      expect(Math.max(...levels)).toBeGreaterThan(1.1 * Math.min(...levels))
    }
  }
})
