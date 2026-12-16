import { describe, expect, it } from 'vitest'
import { spell } from '../src/academy/notation'

describe('Academy notation', () => {
  it('places G4 and F3 on their clef lines, with middle C on the nearest ledger line', () => {
    const [trebleG, trebleC] = spell([67, 60], 'treble', false)
    const [bassF, bassC] = spell([53, 60], 'bass', false)
    expect(trebleG?.y).toBe(20)
    expect(bassF?.y).toBe(-20)
    expect(trebleC?.ledger).toEqual([60])
    expect(bassC?.ledger).toEqual([-60])
  })

  it('adds every ledger line between the staff and the note, stopping at a space', () => {
    const [note] = spell([84], 'treble', false)
    expect(note?.y).toBe(-80)
    expect(note?.ledger).toEqual([-60, -80])
    expect(spell([83], 'treble', false)[0]?.ledger).toEqual([-60])
  })

  it('spells the same sound as C sharp or D flat on distinct steps', () => {
    expect(spell([61], 'treble', false)[0]).toMatchObject({ y: 60, sign: 'sharp' })
    expect(spell([61], 'treble', true)[0]).toMatchObject({ y: 50, sign: 'flat' })
  })

  it('carries a sign only in its octave and measure, and ignores hidden notes', () => {
    const line = spell([61, null, 61, 73, 60, 60, 61, 61, 60], 'treble', false, [6, 7])
    expect(line.map((n) => n?.sign)).toEqual([
      'sharp',
      undefined,
      '',
      'sharp',
      'natural',
      '',
      'sharp',
      'sharp',
      '',
    ])
    expect(spell([61, 62], 'bass', true)[1]?.sign).toBe('natural')
  })
})
