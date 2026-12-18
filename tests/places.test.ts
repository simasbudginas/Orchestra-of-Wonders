import { describe, it, expect } from 'vitest'
import { stories, questions } from '../src/places/book'
import { pitches, tuning, stringLength, frequency } from '../src/places/lyre'
import { cycle, pulse, lullaby } from '../src/places/night'
import { songs } from '../src/music/scores'
import recordings from '../src/music/waves.json'

describe('Places around the musical village', () => {
  it('pairs each story with a recording and one unambiguous answer in both languages', () => {
    const deck = questions()
    expect(new Set(deck.map((entry) => entry.story))).toEqual(new Set(stories))
    for (const { story, choices } of deck) {
      expect(songs.some((song) => song.id === story.id)).toBe(true)
      expect(recordings).toHaveProperty(story.id)
      expect(choices.filter((answer) => answer === story.answer)).toHaveLength(1)
      for (const lang of [0, 1]) {
        expect(new Set(choices.map((entry) => entry[lang])).size).toBe(3)
        expect(story.question[lang]).toMatch(/\?$/)
        expect(story.listen[lang].length).toBeGreaterThan(20)
      }
    }
  })
  it('makes all four tunings attainable from a mis-tuned instrument', () => {
    for (let i = 0; i < 4; i++) {
      const { initial, ideal } = tuning(i)
      expect(ideal).toHaveLength(4)
      expect(tuning(i + 4)).toEqual({ initial, ideal })
      ideal.forEach((note, index) => {
        expect(pitches).toContain(note)
        expect(pitches).toContain(initial[index])
        expect(Math.abs(pitches.indexOf(initial[index]) - pitches.indexOf(note))).toBe(2)
      })
    }
  })
  it('halves string length at the octave and keeps pitch proportional to its inverse', () => {
    expect(frequency(69)).toBe(440)
    expect(stringLength(72)).toBe(0.5)
    for (const pitch of pitches) expect(frequency(pitch) * stringLength(pitch)).toBeCloseTo(frequency(60))
  })
  it('fits the two lullaby parts inside eight bars, with time left for decay', () => {
    const parts = lullaby()
    expect(parts.map((part) => part.id)).toEqual([4, 26])
    expect(cycle).toBe(8 * 3 * pulse)
    for (const { notes } of parts) {
      expect(notes.length).toBeGreaterThan(16)
      expect(notes[0].time).toBeLessThan(0.1)
      expect(
        notes.every((note) => note.pitch > 0 && note.duration > 0 && note.time + note.duration < cycle),
      ).toBe(true)
    }
  })
})
