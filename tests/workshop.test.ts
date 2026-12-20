import { describe, expect, it } from 'vitest'
import {
  commissions,
  pitches,
  pitchAtLength,
  repair,
  scoreFor,
  stringLength,
  tuning,
} from '../src/places/lyre'

describe('Fox’s string workshop', () => {
  it('converts the draggable bead position back to the nearest available pitch', () => {
    for (const pitch of pitches) {
      expect(pitchAtLength(stringLength(pitch))).toBe(pitch)
    }
    expect(pitchAtLength(0.99)).toBe(60)
    expect(pitchAtLength(0.91)).toBe(62)
    expect(pitchAtLength(1.7)).toBe(60)
    expect(pitchAtLength(-0.2)).toBe(72)
  })

  commissions.forEach(({ title, missing, choices, find, detuned, tune, beats, meter, bpm }, index) => {
    describe(title[1], () => {
      const { ideal } = tuning(index)
      it('offers one correct string and a fair clue', () => {
        const answer = ideal[missing]
        expect(choices.filter((choice) => choice === answer)).toHaveLength(1)
        expect(new Set(choices).size).toBe(3)
        choices.forEach((choice) => expect(pitches).toContain(choice))
        if (find !== 'ear') {
          const order = { low: 0, middle: 1, high: 2 }
          expect([...choices].sort((a, b) => a - b)[order[find]]).toBe(answer)
        }
      })

      it('leaves only the specified strings to tune after fitting the replacement', () => {
        const notes = repair(index)
        expect(detuned).not.toContain(missing)
        expect(detuned.length).toBeGreaterThan(0)
        expect(notes.flatMap((note, i) => (note === ideal[i] ? [] : [i]))).toEqual(detuned)
        notes.forEach((note, i) => {
          expect(pitches).toContain(note)
          expect(pitches).toContain(ideal[i])
        })
      })

      it('plays the repaired strings at the written tempo with bass on the first beat of each bar', () => {
        const score = scoreFor(index)
        expect(new Set(tune)).toEqual(new Set([0, 1, 2, 3]))
        expect(tune).toHaveLength(beats.length)
        let beat = 0
        score.forEach(({ string, pitch, time, duration }, step) => {
          expect(string).toBe(tune[step])
          expect(pitch).toBe(ideal[string])
          expect(time).toBeCloseTo((beat * 60) / bpm)
          expect(duration).toBeGreaterThan(0)
          expect(duration).toBeCloseTo((beats[step] * 60) / bpm)
          beat += beats[step]
        })
        expect(beat % meter).toBe(0)
        const bassNotes = score.filter((event) => event.downbeat)
        expect(bassNotes).toHaveLength(beat / meter)
        bassNotes.forEach((event, bar) => expect(event.time).toBeCloseTo((bar * meter * 60) / bpm))
      })
    })
  })
})

import { variation } from '../src/places/lyre'

it('varies later orders and plays exactly the requested notes in the finale', () => {
  for (const [i, job] of commissions.entries()) {
    const { ideal } = tuning(i)
    for (let take = 1; take <= 24; take++) {
      const current = variation(i, take)
      expect(new Set(current.choices)).toEqual(new Set(job.choices))
      expect(current.tune).not.toEqual(variation(i, take - 1).tune)
      expect(scoreFor(i, take).map((n) => n.pitch)).toEqual(current.tune.map((v) => ideal[v]))
    }
  }
})
