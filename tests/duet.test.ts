import { describe, expect, it } from 'vitest'
import { pieces, pitchLabel, seatRoles, totals, togetherMs, type Take } from '../src/family/duetScore'
import { repertoire } from '../src/academy/repertoire'
import { padKeys } from '../src/family/games'

describe('family duet', () => {
  it('preserves all fourteen melodies and meters and always offers four usable keys', () => {
    expect(pieces.length).toBe(14)
    pieces.forEach(({ steps, total, meter }, i) => {
      expect(
        steps.flatMap((step) => (step.voices[0].pitch === null ? [] : [[step.at, step.voices[0].pitch]])),
      ).toEqual(repertoire[i].notes.map((n) => [n.at, n.pitch]))
      let t = 0
      for (const step of steps) {
        expect(step.at).toBe(t)
        expect(step.pulse).toBeLessThan(meter)
        t += step.beats
        for (const [role, note] of step.voices.entries()) {
          expect(note.pads).toHaveLength(padKeys[role].length)
          expect([...new Set(note.pads)].sort((a, b) => a - b)).toEqual(note.pads)
          expect(note.pads.every(Number.isFinite)).toBe(true)
          if (note.pitch !== null) expect(note.pads).toContain(note.pitch)
        }
      }
      expect(t).toBe(total)
    })
  })
  it('distinguishes every playable pad by ear-training name and letter in both languages', () => {
    for (const piece of pieces)
      for (const step of piece.steps)
        for (const { pads } of step.voices) {
          for (const lang of [0, 1] as const)
            for (const letters of [false, true]) {
              expect(new Set(pads.map((pitch) => pitchLabel(pitch, pads, lang, letters))).size).toBe(
                pads.length,
              )
            }
        }
  })
  it('rotates roles fairly and scores all four parts from zero to 200', () => {
    for (const piece of pieces)
      for (const players of [2, 3, 4])
        for (let lead = 0; lead < players; lead++) {
          const roles = seatRoles(players, lead)
          expect(roles[lead]).toBe(0)
          expect(new Set(roles).size).toBe(players)
          expect(totals(piece, roles, []).scores).toEqual(roles.map(() => 0))
          const perfect = piece.steps.map(({ voices }) =>
            roles.map((role) => {
              const pitch = voices[role].pitch
              return pitch === null ? undefined : { pitch, time: 100, retry: false }
            }),
          )
          expect(totals(piece, roles, perfect).scores).toEqual(roles.map(() => 200))
          for (const row of perfect) if (row[0]) row[0].time += togetherMs + 1
          const late = totals(piece, roles, perfect)
          expect(late.chords).toBeGreaterThan(late.together)
          expect(late.scores.every((n) => n < 200)).toBe(true)
        }
  })
  it('counts shared bonuses once and awards partial credit after a correction', () => {
    const take: Take = [
      [
        { pitch: 60, time: 0, retry: false },
        { pitch: 48, time: togetherMs, retry: false },
      ],
    ]
    const song = pieces[0]
    const joint = totals(song, [0, 1], take)
    expect(joint.together).toBe(1)
    take[0][1]!.retry = true
    const corrected = totals(song, [0, 1], take)
    expect(corrected.together).toBe(0)
    expect(corrected.scores[1]).toBeLessThan(joint.scores[1])
    expect(corrected.scores[1]).toBeGreaterThan(0)
    take[0][1]!.pitch = 52
    expect(totals(song, [0, 1], take).scores[1]).toBe(0)
  })
})
