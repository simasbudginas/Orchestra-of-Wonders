import { useEffect, useMemo, useRef, useState } from 'react'
import { parts, padKeys, type RoundProps } from './games'
import { pieces, seatRoles, correct, totals, type Take } from './duetScore'

type Phase = 'setup' | 'loading' | 'playing' | 'pause' | 'end' | 'listen' | 'replay'
type Play = 'playing' | 'listen' | 'replay'
const gains = [1, 0.64, 0.65, 0.49]

export default function useDuet({ players, sound, blocked, onScores, series }: RoundProps) {
  const prior = series.carry.duet
  const [song, choose] = useState(prior?.song ?? 0)
  const [lead, pass] = useState(prior?.lead ?? 0)
  const [timed, setTimed] = useState(prior?.timed ?? false)
  const [speed, pace] = useState(prior?.speed ?? 1)
  const [phase, setPhase] = useState<Phase>('setup')
  const [error, warn] = useState(false)
  const [cursor, go] = useState(0)
  const [take, record] = useState<Take>([])
  const [metronome, tick] = useState(prior?.metronome ?? true)
  const frame = useRef(0)
  const ticket = useRef(0)
  const loadingFrom = useRef<Phase>('setup')
  const dial = useRef<HTMLSpanElement>(null)
  const piece = pieces[song]
  const roles = useMemo(() => seatRoles(players.length, lead), [players.length, lead])
  const result = useMemo(() => totals(piece, roles, take), [piece, roles, take])
  const bpm = Math.round(piece.bpm * speed)
  const seconds = 60 / bpm
  // During a count-in show the next playable step, even if a resumed
  // performance is paused a second time before its downbeat.
  const [resumeFrom, cue] = useState(0)
  const progress = cursor < 0 ? resumeFrom : cursor
  const step = piece.steps[progress]
  const active = phase === 'playing' && !blocked && cursor >= 0
  const demo = phase === 'listen' || phase === 'replay'
  const ready =
    active &&
    roles.every((v, i) => step.voices[v].pitch === null || correct(step.voices[v], take[cursor]?.[i]))
  const finished = phase === 'end'
  const ref = useRef<Take>([])
  const current = useRef(0)

  function reset() {
    stop('setup')
    record([])
    ref.current = []
    move(0)
  }
  function move(index: number) {
    current.current = index
    go(index)
  }
  function stop(next: Phase) {
    ticket.current++
    cancelAnimationFrame(frame.current)
    sound.stop()
    setPhase(next)
  }
  function abort() {
    if (phase === 'loading') stop(loadingFrom.current)
    else if (phase === 'playing') stop('pause')
    else if (demo) {
      stop(phase === 'listen' ? 'setup' : 'end')
      move(phase === 'listen' ? 0 : piece.steps.length - 1)
    }
  }

  useEffect(() => {
    if (blocked) abort()
  }, [blocked])
  useEffect(
    () => () => {
      ticket.current++
      cancelAnimationFrame(frame.current)
      sound.stop()
    },
    [sound],
  )
  useEffect(() => {
    onScores(result.scores, -1)
  }, [onScores, result])

  function playNote(voice: number, pitch: number, delay = 0) {
    const duration = voice === 1 ? Math.min(1.7, seconds * 1.6) : Math.min(0.95, seconds * 0.88)
    sound.note(pitch, parts[voice].instrument, duration, delay, gains[voice])
  }

  function backing(index: number, delay: number) {
    piece.steps[index].voices.forEach(({ pitch }, voice) => {
      if (pitch !== null && !roles.includes(voice)) playNote(voice, pitch, delay)
    })
  }

  // Free practice waits for every player, even when someone needs a retry.
  useEffect(() => {
    if (!active || timed) return
    backing(cursor, 0)
  }, [active, timed, cursor])

  useEffect(() => {
    if (!ready || timed) return
    const wait = roles.every((v) => step.voices[v].pitch === null)
      ? step.beats * seconds * 1000
      : Math.min(390, step.beats * seconds * 1000)
    const id = window.setTimeout(() => {
      if (cursor === piece.steps.length - 1) setPhase('end')
      else move(cursor + 1)
    }, wait)
    return () => window.clearTimeout(id)
  }, [cursor, ready, timed, step, seconds, roles, piece])

  // Schedule the supporting instruments and count-in on the audio clock.
  // The UI follows absolute elapsed time instead of accumulating timer drift.
  function run(mode: Play, from: number) {
    const live = mode === 'playing'
    const first = piece.steps[from].at
    const count = live ? piece.meter : 0
    const start = performance.now() + 90
    const windowMs = seconds * 1000
    const early = live ? Math.min(0.17, 120 / windowMs) : 0
    cue(from)
    move(live ? -count : 0)
    for (let n = 0; n < count; n++) sound.note(42, 24, 0.17, 0.09 + n * seconds, n ? 0.52 : 0.9)
    for (let i = from; i < piece.steps.length; i++) {
      const step = piece.steps[i]
      const delay = 0.09 + (count + step.at - first) * seconds
      if (live && metronome && Number.isInteger(step.pulse))
        sound.note(42, 24, 0.17, delay, step.pulse === 0 ? 0.34 : 0.19)
      backing(i, delay)
      if (!live)
        roles.forEach((v, seat) => {
          const pitch = mode === 'replay' ? take[i]?.[seat]?.pitch : step.voices[v].pitch
          if (pitch != null) playNote(v, pitch, delay)
        })
    }
    let index = from
    function update(now: number) {
      const beat = (now - start) / windowMs - count + first
      if (beat >= piece.total) {
        setPhase(mode === 'listen' ? 'setup' : 'end')
        if (mode === 'listen') move(0)
        return
      }
      while (piece.steps[index + 1]?.at <= beat + early) index++
      const preview = beat + early < first ? Math.max(-count, Math.floor(beat + early - first)) : index
      if (preview !== current.current) move(preview)
      if (dial.current) {
        const step = piece.steps[index]
        const fraction = preview < 0 ? beat - first + early - preview : (beat + early - step.at) / step.beats
        dial.current.style.transform = 'scaleX(' + Math.min(1, Math.max(0, fraction)) + ')'
      }
      frame.current = requestAnimationFrame(update)
    }
    frame.current = requestAnimationFrame(update)
  }

  async function launch(mode: Play) {
    if (blocked || phase === 'loading') return
    loadingFrom.current = phase
    stop('loading')
    warn(false)
    const id = ticket.current
    const live = mode === 'playing'
    const from = phase === 'pause' ? progress : 0
    try {
      const ids = parts.map((p) => p.instrument)
      if (live && timed) ids.push(24)
      await Promise.all([sound.unlock(), sound.prepare(ids)])
      if (ticket.current !== id) return
      if (live && phase !== 'pause') {
        ref.current = []
        record([])
      }
      setPhase(mode)
      if (live && !timed) move(from)
      else run(mode, from)
    } catch {
      if (ticket.current !== id) return
      stop(loadingFrom.current)
      warn(true)
    }
  }

  function hit(seat: number, key: number) {
    if (!active || cursor !== current.current) return
    const voice = roles[seat]
    const note = step.voices[voice]
    const pitch = note.pads[key]
    const old = ref.current[cursor] || []
    if (note.pitch === null || pitch === undefined || correct(note, old[seat])) return
    const updated = old.slice()
    updated[seat] = { pitch, time: performance.now(), retry: old[seat] !== undefined }
    const next = ref.current.slice()
    next[cursor] = updated
    ref.current = next
    record(next)
    playNote(voice, pitch)
  }

  useEffect(() => {
    if (!active) return
    function key(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
      const physical =
        e.code === 'Semicolon'
          ? ';'
          : e.code === 'Comma'
            ? ','
            : e.code.startsWith('Key')
              ? e.code.slice(3)
              : e.key.toUpperCase()
      const seat = padKeys.findIndex((row) => row.includes(physical))
      if (seat < 0 || seat >= players.length) return
      e.preventDefault()
      hit(seat, padKeys[seat].indexOf(physical))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return {
    song,
    choose,
    piece,
    lead,
    pass,
    timed,
    setTimed,
    speed,
    pace,
    phase,
    error,
    cursor,
    progress,
    take,
    metronome,
    tick,
    dial,
    roles,
    result,
    bpm,
    step,
    active,
    demo,
    finished,
    reset,
    abort,
    launch,
    hit,
  }
}
