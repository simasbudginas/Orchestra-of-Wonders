import { afterEach, describe, expect, it, vi } from 'vitest'
import { homeTunes, pieceTune, type Tune } from '../src/cottage/music'
import { ensembleScore, rolesFor } from '../src/cottage/ensembleScore'
import { accentAt, EnsemblePlayer, windowNotes } from '../src/cottage/ensembleAudio'
import { fresh } from '../src/composer/library'
import { works } from '../src/catalog/works'
import { samplePitches } from '../src/music/bank'
import { preparePart } from '../src/music/sampler'
import { songs, type Part } from '../src/music/scores'

const chairs = (...ids: number[]) => ids.map((instrument) => ({ instrument }))
const earned = Object.fromEntries(works.map((work) => [work.id, 1]))
const tunes = homeTunes({ earned }, [], 0)
const first = tunes.find((t) => t.id === 'work:spring')!
const short: Tune = {
  id: 'toy',
  title: 'Rain',
  kind: 'discovery',
  source: '',
  bpm: 120,
  notes: [60, 64, 67, 72].map((pitch, i) => ({ pitch, at: i * 0.3, length: 0.3 })),
}

describe('Room arrangements', () => {
  it('lets a flute lead a rhythm section, regardless of seating order', () => {
    const seats = chairs(24, 3, 25, 5)
    expect(rolesFor(seats)).toEqual(['beat', 'bass', 'ripple', 'theme'])
    const { parts, beatSeconds, duration } = ensembleScore(first, seats)
    const source = songs.find((s) => s.id === 'spring')!
    expect(beatSeconds).toBeCloseTo(60 / source.bpm)
    expect(duration / beatSeconds).toBeCloseTo(Math.round(duration / beatSeconds))
    expect(parts[3].notes.map((n) => n.time)).toEqual(source.melody!.map((n) => n.time))
    expect(parts[1].notes.map((n) => n.time)).toEqual(
      source.parts.find((p) => p.role === 'bass')!.notes.map((n) => n.time),
    )
    expect(parts[0].notes.slice(0, 4).map((n) => n.pitch)).toEqual([36, 42, 38, 42])
    expect(parts[2].notes.length).toBeGreaterThan(10)
  })
  it('orchestrates every unlocked score for eight chairs with pitched and unpitched parts', () => {
    expect(tunes.length).toBeGreaterThanOrEqual(works.length)
    for (const tune of tunes) {
      for (const seats of [
        chairs(0, 25, 3, 5, 23, 4, 27, 22),
        chairs(17, 18, 19, 20, 21, 22, 23, 24),
        chairs(1, 2, 6, 7, 8, 9, 10, 11),
        chairs(12, 13, 14, 15, 16, 25, 26, 27),
      ]) {
        const { parts, duration } = ensembleScore(tune, seats)
        expect(parts).toHaveLength(8)
        parts.forEach(({ id, notes }, i) => {
          expect(id).toBe(seats[i].instrument)
          expect(notes.length, tune.id + ' ' + id).toBeGreaterThan(0)
          expect(
            notes.every(
              (n, j) =>
                n.time >= (notes[j - 1]?.time ?? 0) &&
                n.duration > 0 &&
                n.time + n.duration <= duration + 1e-6 &&
                (n.velocity ?? 1) > 0 &&
                samplePitches[id].main.some((p) => Math.abs(n.pitch - p) < 11),
            ),
            tune.id + ' ' + id,
          ).toBe(true)
        })
      }
    }
  })
  it('plays each of the 28 choices alone, tapping the written melody rhythm on drums', () => {
    for (let id = 0; id < 28; id++) {
      const { parts } = ensembleScore(short, chairs(id))
      const [part] = parts
      expect(part.notes).toHaveLength(short.notes.length)
      for (const [i, note] of part.notes.entries()) {
        expect(note.time).toBeCloseTo(short.notes[i].at, 2)
        if (part.role === 'beat') expect(samplePitches[id].main).toContain(note.pitch)
        else expect(note.pitch % 12).toBe(short.notes[i].pitch % 12)
      }
    }
  })
  it('keeps the saved tempo, independent authored tracks, rests and silent tracks', () => {
    const piece = fresh()
    piece.tempo = 120
    piece.auto = false
    const note = (pitch: number | null) => ({ pitch, beats: 1, gain: 1 })
    piece.tracks[0].notes = [note(60), note(null), note(64), note(null)]
    piece.tracks[1].notes = [note(67), note(69), note(null), note(null)]
    piece.tracks[2].notes = [note(72)]
    piece.tracks[2].volume = 0
    const before = JSON.stringify(piece)
    const tune = pieceTune(piece, 0)
    const { parts, duration } = ensembleScore(tune, chairs(0, 25))
    expect(duration).toEqual(2)
    expect(parts[0].notes.map((n) => [n.pitch, n.time])).toEqual([
      [60, 0],
      [64, 1],
    ])
    expect(parts[1].notes.map((n) => [n.pitch, n.time])).toEqual([
      [67, 0],
      [69, 0.5],
    ])
    expect(ensembleScore(tune, chairs(25)).parts[0].notes).toHaveLength(4)
    expect(JSON.stringify(piece)).toBe(before)
    piece.tracks.forEach((track) => (track.volume = 0))
    expect(() => ensembleScore(pieceTune(piece, 1), chairs(0, 25))).toThrow()
  })
  it('puts strong beats under the scored downbeats, including an opening pickup', () => {
    const tree = tunes.find((t) => t.id === 'work:tree')!
    const { parts, duration, beatSeconds } = ensembleScore(tree, chairs(5, 3, 19))
    expect(parts[0].notes[0].time).toBe(0)
    expect(parts[1].notes[0].time).toBeCloseTo(beatSeconds)
    expect(parts[2].notes[0].time).toBeCloseTo(beatSeconds)
    expect(parts[2].notes[1].time - parts[2].notes[0].time).toBeCloseTo(3 * beatSeconds)
    expect(duration / (3 * beatSeconds)).toBeCloseTo(Math.round(duration / (3 * beatSeconds)))
  })
  it('preserves expressive note times and rests when filling out an accompaniment', () => {
    const tune = {
      ...short,
      notes: [
        { pitch: 64, at: 0.127, length: 0.235 },
        { pitch: 69, at: 0.763, length: 0.177 },
      ],
    }
    const { parts } = ensembleScore(tune, chairs(5, 3, 25))
    expect(parts[0].notes.map((n) => n.time)).toEqual([0.127, 0.763])
    expect(parts[0].notes[0].duration).toBeCloseTo(0.235 * 0.94)
    expect(parts[1].notes[0].time).toBe(0)
  })
  it('keeps short tunes in time across window boundaries without double attacks', () => {
    const part: Part = { id: 27, notes: [{ time: 0, pitch: 60, duration: 0.2 }] }
    const a = windowNotes(part, 0, 0.8, true)
    const b = windowNotes(part, 2.4, 0.8, true)
    expect(a.map((n) => n.time)).toEqual([0, 0.8, 1.6])
    expect(b).toHaveLength(3)
    expect(b[0].time).toBeCloseTo(0)
    expect(windowNotes(part, 2.4, 0.8, false)).toEqual([])
    expect(() => windowNotes(part, 0, 0, true)).toThrow('duration')
    expect(accentAt(a, -0.02)).toBe(0)
    expect(accentAt(a, 0.8)).toBeGreaterThan(0.9)
    expect(accentAt(a, 0.42)).toBeLessThan(0.05)
  })
})

vi.mock('../src/music/sampler', async (real) => ({
  ...(await real<typeof import('../src/music/sampler')>()),
  preparePart: vi.fn(),
}))

function fakeBus() {
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = []
  const gains: ReturnType<typeof vi.fn>[] = []
  const ctx = {
    state: 'running',
    currentTime: 3,
    destination: {},
    close: vi.fn(async () => {}),
    createGain: () => {
      const adjust = vi.fn()
      gains.push(adjust)
      return { connect: (node: unknown) => node, disconnect() {}, gain: { setTargetAtTime: adjust } }
    },
    createDynamicsCompressor: () => ({
      threshold: {},
      ratio: {},
      knee: {},
      attack: {},
      release: {},
      connect() {},
    }),
    createStereoPanner: () => ({ pan: {}, connect() {} }),
    createBufferSource: () => {
      const node = { start: vi.fn(), stop: vi.fn(), connect() {}, disconnect() {} }
      sources.push(node)
      return node
    },
  }
  vi.stubGlobal(
    'AudioContext',
    class {
      constructor() {
        return ctx
      }
    },
  )
  vi.stubGlobal('document', { hidden: false, baseURI: 'https://localhost/' })
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('fetch', async () => ({ ok: false }))
  const report = vi.fn()
  const player = new EnsemblePlayer(report)
  player.volume(0.8)
  return { player, sources, gains, ctx, report }
}

const render = (notes: unknown, seconds: number) => ({ duration: seconds }) as AudioBuffer
afterEach(() => {
  vi.useRealTimers()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

describe('Room audio transport', () => {
  it('schedules several windows from one audio clock, changes live gain and silences on mute', async () => {
    vi.useFakeTimers()
    vi.mocked(preparePart).mockResolvedValue(render)
    const { player, sources, ctx, gains, report } = fakeBus()
    player.play(first, chairs(25, 0, 3))
    await vi.advanceTimersByTimeAsync(1)
    expect(report.mock.calls.at(-1)?.[0].playing).toBe(true)
    expect(sources).toHaveLength(3)
    for (const source of sources) expect(source.start).toHaveBeenCalledWith(3.045, 0)
    ctx.currentTime = 3.125
    expect(player.pulse(1)).toBeGreaterThan(0.8)
    player.setMuted([1])
    expect(player.pulse(1)).toBe(0)
    expect(gains.some((gain) => gain.mock.calls.some((args) => args[0] === 0))).toBe(true)
    player.setMuted([])
    ctx.currentTime = 4.65
    await vi.advanceTimersByTimeAsync(150)
    expect(sources).toHaveLength(6)
    for (const source of sources.slice(3)) expect(source.start.mock.calls[0][0]).toBeCloseTo(5.445)
    player.volume(0)
    player.preview(5)
    await vi.advanceTimersByTimeAsync(5000)
    expect(sources).toHaveLength(6)
    expect(sources.every((n) => n.stop.mock.calls.length === 1)).toBe(true)
    expect(player.pulse(1)).toBe(0)
    player.dispose()
    expect(ctx.close).toHaveBeenCalledOnce()
  })
  it('recovers from a missing sample and suppresses a late result while hidden', async () => {
    vi.useFakeTimers()
    const { player, report, sources } = fakeBus()
    vi.mocked(preparePart).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(render)
    player.play(first, chairs(5))
    await vi.advanceTimersByTimeAsync(1)
    expect(report.mock.calls.at(-1)?.[0].error).toBe(true)
    player.play(first, chairs(5))
    vi.stubGlobal('document', { hidden: true })
    await vi.advanceTimersByTimeAsync(1)
    expect(report.mock.calls.at(-1)?.[0]).toMatchObject({ playing: false, loading: false, error: false })
    expect(sources).toHaveLength(0)
    vi.stubGlobal('document', { hidden: false })
    player.play(first, chairs(5))
    await vi.advanceTimersByTimeAsync(1)
    expect(sources).toHaveLength(1)
    expect(report.mock.calls.at(-1)?.[0].playing).toBe(true)
    player.dispose()
  })
  it('cancels outstanding decodes and prevents stale audio after exit', async () => {
    vi.useFakeTimers()
    const { player, sources } = fakeBus()
    let release!: () => void
    vi.mocked(preparePart)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            release = () => resolve(render)
          }),
      )
      .mockResolvedValue(render)
    player.play(first, chairs(5))
    player.preview(27)
    await vi.advanceTimersByTimeAsync(1)
    expect(sources).toHaveLength(1)
    player.dispose()
    player.preview(2)
    release()
    await vi.advanceTimersByTimeAsync(2000)
    expect(sources).toHaveLength(1)
    expect(sources[0].stop).toHaveBeenCalledOnce()
  })
})
