import { describe, it, expect } from 'vitest'
import { createPitchDetector, pitchReading, createPitchJudge } from '../src/academy/pitch'

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

describe('single-note microphone practice', () => {
  it.each([16000, 44100, 48000, 96000])('detects piano notes C2 through C6 at %i Hz', (sampleRate) => {
    const frame = new Float32Array(2 ** Math.ceil(Math.log2(0.07 * sampleRate)))
    const detect = createPitchDetector(sampleRate, frame.length)
    for (let key = 36; key <= 84; key++) {
      for (let i = 0; i < frame.length; i++) {
        const t = (2 * Math.PI * hz(key) * i) / sampleRate
        frame[i] = 0.14 * Math.sin(t) + 0.34 * Math.sin(2 * t) + 0.05 * Math.sin(3 * t) + 0.07
      }
      const found = detect(frame)
      expect(found, 'MIDI ' + key).not.toBeNull()
      expect(Math.abs(pitchReading(found!, key, false).cents)).toBeLessThan(12)
    }
  })
  it('ignores silence, quiet hum, DC and broadband noise', () => {
    const a = new Float32Array(4096)
    const detect = createPitchDetector(48000, a.length)
    expect(detect(a)).toBeNull()
    expect(detect(a.fill(0.04))).toBeNull()
    expect(detect(a.map((_, i) => 0.002 * Math.sin(i / 50)))).toBeNull()
    let x = 81
    expect(
      detect(
        a.map(() => {
          x = (x * 48271) % 2147483647
          return x / 2147483647 - 0.5
        }),
      ),
    ).toBeNull()
  })
  it('reports the direction and permits octave changes only in singing mode', () => {
    expect(pitchReading(440, 69, false)).toEqual({ note: 69, cents: 0, inTune: true })
    expect(pitchReading(220, 69, false)).toMatchObject({ cents: -1200, inTune: false })
    expect(pitchReading(220, 69, true)).toMatchObject({ cents: 0, inTune: true })
    expect(pitchReading(hz(70), 69, true)).toMatchObject({ cents: 100, inTune: false })
    expect(pitchReading(hz(68.58), 69, false)).toMatchObject({ cents: -42, inTune: false })
  })
  it('requires a stable tone, restarts after silence and scores only once on a held note', () => {
    const judge = createPitchJudge(69, true)
    for (let i = 0; i < 5; i++) expect(judge(440)?.matched).toBe(false)
    expect(judge(null)).toBeNull()
    for (let i = 0; i < 16; i++) expect(judge(i === 4 ? 880 : 439)?.matched).toBe(i === 6)
    for (let i = 0; i < 10; i++) expect(judge(392)?.matched).toBe(false)
  })
})
