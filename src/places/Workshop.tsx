import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Ear,
  Eye,
  Hammer,
  Music2,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useGame } from '../ui'
import { noteName, noteColor } from '../academy/notes'
import { AcademySound } from '../academy/sound'
import { read, save } from '../save'
import { formatDate, readBest, recordBest } from '../village/records'
import { personal } from '../village/players'
import Avatar from '../village/Avatar'
import { commissions, frequency, pitches, repair, scoreFor, stringLength, tuning, variation } from './lyre'
import type { ActivityProps } from './Places'
import Lyre from './Lyre'
import './workshop.css'

type Phase = 'repair' | 'tune' | 'play' | 'concert'
type Sound = {
  pitch: number
  at: number
  string?: number
  step?: number
  instrument?: number
  gain?: number
  duration?: number
}
type Demo = 'tune' | 'concert' | 'compare' | 'test'
type Board = {
  take: number
  points: number
  missed: boolean
  phase: Phase
  notes: number[]
  focus: number
  progress: number
}
function newBoard(index: number, take = 0): Board {
  const notes = repair(index)
  const { ideal } = tuning(index)
  return {
    take,
    points: 0,
    missed: false,
    phase: 'repair',
    notes,
    focus: notes.findIndex((n, i) => n !== ideal[i]),
    progress: 0,
  }
}

export default function Workshop({ blocked, onComplete, continuePath }: ActivityProps) {
  const { s, t, musician, set } = useGame()
  const storage = personal('lyres', musician)
  const [stamps, stamp] = useState(() => read(storage, { completed: [] as number[] }).completed)
  const [boards, revise] = useState(() =>
    commissions.map((job, i) =>
      newBoard(i, stamps.includes(i) ? 1 + Math.floor(Math.random() * (job.tune.length - 1)) : 0),
    ),
  )
  const [series, bank] = useState({ total: 0, orders: 0, best: false })
  const best = readBest(musician, 'workshop')
  const [index, change] = useState(() =>
    Math.max(
      0,
      commissions.findIndex((_, i) => !stamps.includes(i)),
    ),
  )
  const [choice, choose] = useState<number>()
  const [wrong, retry] = useState(false)
  const [ear, hide] = useState(false)
  const [demo, perform] = useState<Demo>()
  const [flash, ring] = useState<{ string?: number; step?: number }>({})
  const [error, warn] = useState(false)
  const [sound] = useState(() => new AcademySound())
  const timers = useRef<number[]>([])
  const tunerDrag = useRef<number | null>(null)
  const ticket = useRef(0)
  const busy = useRef(false)
  const { ideal } = tuning(index)
  const { phase, notes, focus, progress } = boards[index]
  const { take, points, missed } = boards[index]
  const job = variation(index, take)
  const target = ideal[job.missing]
  const tuningNow = phase === 'tune'
  const hidden = ear && (tuningNow || phase === 'play')
  const muted = s.mute || !s.volume
  const pitch = notes[focus]
  const peg = pitches.indexOf(pitch)
  const goal = ideal[focus]
  const guide = job.tune[progress]
  const phases: Phase[] = ['repair', 'tune', 'play']
  const name = (n: number) => noteName(n, false, s.lang) + (n === 72 ? '↑' : '')
  const stampCount = stamps.length
  function update(patch: Partial<Board>) {
    revise((list) => list.map((board, i) => (index === i ? { ...board, ...patch } : board)))
  }
  function stop() {
    ticket.current++
    sound.stop()
    busy.current = false
    perform(undefined)
    timers.current.forEach(clearTimeout)
    timers.current = []
    ring({})
  }
  useEffect(() => {
    sound.options(s)
  }, [sound, s])
  useEffect(() => {
    if (blocked) stop()
  }, [blocked])
  useEffect(() => {
    function pause() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', pause)
    return () => {
      document.removeEventListener('visibilitychange', pause)
      ticket.current++
      timers.current.forEach(clearTimeout)
      sound.dispose()
    }
  }, [sound])
  function pulse(string: number) {
    timers.current.forEach(clearTimeout)
    ring({ string })
    timers.current = [window.setTimeout(() => ring({}), 460)]
  }
  function tap(pitch: number, string?: number) {
    if (busy.current) stop()
    sound.note(pitch, 4, 1)
    if (string !== undefined) pulse(string)
  }
  // Schedule all parts together, only after the instrument samples have loaded.
  async function listen(kind: Demo, events: Sound[]) {
    stop()
    if (demo === kind) return
    busy.current = true
    perform(kind)
    const id = ticket.current
    try {
      await Promise.all([sound.unlock(), sound.prepare([...new Set(events.map((e) => e.instrument ?? 4))])])
    } catch {
      if (ticket.current === id) {
        warn(true)
        stop()
      }
      return
    }
    if (id !== ticket.current) return
    warn(false)
    let end = 0
    for (const { pitch, at, instrument = 4, string, step, gain = 1, duration = 0.86 } of events) {
      sound.note(pitch, instrument, duration, at, gain)
      if (string !== undefined || step !== undefined)
        timers.current.push(window.setTimeout(() => ring({ string, step }), 1000 * at))
      end = Math.max(end, at + duration)
    }
    timers.current.push(
      window.setTimeout(() => {
        ring({})
        perform(undefined)
        busy.current = false
      }, end * 1000),
    )
  }
  function song(concert: boolean) {
    const events: Sound[] = []
    for (const [step, n] of scoreFor(index, take).entries()) {
      const { string, pitch, time: at, duration, bass, downbeat } = n
      events.push({ pitch, at, string, step, duration: duration + 0.3 })
      if (concert) {
        if (downbeat) events.push({ pitch: bass, at, instrument: 2, duration: 1.55, gain: 0.5 })
        events.push({
          pitch: pitch + 12,
          at: at + 0.03,
          instrument: 26,
          duration,
          gain: downbeat ? 0.53 : 0.29,
        })
      }
    }
    void listen(concert ? 'concert' : 'tune', events)
  }
  function open(next: number) {
    stop()
    tunerDrag.current = null
    change(next)
    hide(false)
    choose(undefined)
    retry(false)
  }
  function install() {
    if (choice === undefined) return
    if (choice !== target) {
      update({ missed: true })
      retry(true)
      void listen('test', [
        { pitch: choice, at: 0 },
        { pitch: target, at: 0.88 },
      ])
      return
    }
    stop()
    tap(choice, job.missing)
    update({ phase: 'tune', points: missed ? 5 : 20, missed: false })
    retry(false)
  }
  function tune(string: number, n: number) {
    if (blocked || !tuningNow || notes[string] === ideal[string] || !pitches.includes(n)) return
    tap(n, string)
    const next = notes.map((v, i) => (string === i ? n : v))
    const remaining = next.findIndex((v, i) => v !== ideal[i])
    if (remaining < 0) {
      update({ notes: next, phase: 'play' })
      hide(false)
    } else update({ notes: next, focus: n === ideal[string] ? remaining : string })
  }
  function hit(string: number) {
    if (blocked) return
    if (phase === 'repair' && string === job.missing) {
      if (choice !== undefined) install()
      else tap(target)
      return
    }
    tap(notes[string], string)
    if (tuningNow && notes[string] !== ideal[string]) update({ focus: string })
    if (phase !== 'play') return
    if (string !== guide) {
      update({ missed: true })
      retry(true)
      return
    }
    retry(false)
    const earned = points + (missed ? 5 : ear ? 20 : 10)
    if (progress + 1 < job.tune.length) {
      update({ progress: progress + 1, points: earned, missed: false })
      return
    }
    const orders = series.orders + 1
    const total = series.total + earned
    bank({ orders, total, best: recordBest(musician, 'workshop', total, orders) })
    update({ phase: 'concert', progress: job.tune.length, points: earned })
    if (!stamps.includes(index)) {
      const completed = [...stamps, index]
      stamp(completed)
      save(storage, { completed })
    }
    onComplete('order-' + (index + 1))
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (blocked || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const i = ['KeyA', 'KeyS', 'KeyD', 'KeyF'].indexOf(e.code)
      if (i >= 0) hit(i)
      if (tuningNow && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        tune(focus, pitches[peg + (e.key === 'ArrowRight' ? 1 : -1)])
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const repairTask = {
    high: t('Kuri iš trijų stygų skamba aukščiausiai?', 'Which string sounds the highest?'),
    low: t('Kuri iš trijų stygų skamba žemiausiai?', 'Which string sounds the lowest?'),
    middle: t(
      'Kuri styga skamba tarp žemiausios ir aukščiausios?',
      'Which string is between the lowest and the highest?',
    ),
    ear: t(
      'Išgirsk pavyzdį ir rask taip pat skambančią stygą.',
      'Listen to the example and find the matching string.',
    ),
  }[job.find]
  const practice = tuningNow || phase === 'play'
  const candidate = phase === 'repair' ? job.missing : undefined
  const togglePractice = (
    <button className="fx-ear" aria-pressed={ear} onClick={() => hide(!ear)}>
      {ear ? <Eye /> : <Ear />}
      {ear ? t('Rodyti užuominas', 'Show hints') : t('Iš klausos', 'By ear')}
    </button>
  )
  const guideColor = phase === 'play' && !hidden && !demo ? guide : undefined
  const pending = commissions.findIndex((_, i) => !stamps.includes(i))
  const next = pending >= 0 ? pending : (index + 1) % commissions.length
  function continueOrders() {
    // Keep an unfinished repair if the player visited this client earlier.
    if (boards[next].phase === 'concert') {
      revise((list) => list.map((b, i) => (i === next ? newBoard(i, b.take + 1) : b)))
    }
    open(next)
  }
  const playing = demo === 'concert' || demo === 'tune'

  return (
    <section className="fox-shop" style={{ '--enamel': job.enamel } as CSSProperties}>
      <Lyre
        notes={notes}
        ideal={ideal}
        tuningNow={tuningNow}
        focus={tuningNow ? focus : guideColor}
        ear={hidden}
        active={flash.string}
        missing={candidate}
        hit={hit}
        move={tune}
        name={name}
        blocked={blocked}
      />
      <div className="fx-order">
        <nav aria-label={t('Užsakymai', 'Orders')}>
          {commissions.map((request, i) => (
            <button
              key={i}
              data-order={i}
              aria-pressed={index === i}
              aria-label={request.title[s.lang] + (stamps.includes(i) ? t(' · atlikta', ' · done') : '')}
              title={request.title[s.lang]}
              onClick={() => {
                if (index !== i) open(i)
              }}
            >
              <Avatar avatar={i + 1} />
              <b>{stamps.includes(i) ? <Check /> : i + 1}</b>
            </button>
          ))}
        </nav>
        <div className="fx-ticket">
          <h2>{job.title[s.lang]}</h2>
          {phase !== 'concert' && series.orders > 0 && (
            <span className="fx-score">
              {t('Ratas', 'Round')} {series.orders + 1} · {series.total} {t('tšk.', 'pts')}
            </span>
          )}
          <div className="fx-steps">
            {[t('Įverk', 'Fit'), t('Suderink', 'Tune'), t('Pagrok', 'Play')].map((step, i) => (
              <span key={step} aria-current={phases[i] === phase ? 'step' : undefined}>
                <b>{i < phases.indexOf(phase) || phase === 'concert' ? <Check /> : i + 1}</b>
                {step}
              </span>
            ))}
          </div>
          {phase === 'repair' && (
            <>
              <p>{repairTask}</p>
              <div className="fx-spares">
                {job.choices.map((n, i) => (
                  <button
                    key={n}
                    aria-pressed={choice === n}
                    onClick={() => {
                      choose(n)
                      retry(false)
                      tap(n)
                    }}
                    aria-label={t('Bandyti stygą ', 'Try string ') + (i + 1)}
                  >
                    <span>
                      <i style={{ width: (job.find === 'ear' ? 80 : stringLength(n) * 90) + '%' }} />
                    </span>
                    <b>
                      <Volume2 />
                      {i + 1}
                    </b>
                  </button>
                ))}
              </div>
              <div className="fx-tip" role="status">
                {wrong && choice !== undefined ? (
                  job.find === 'ear' ? (
                    choice < target ? (
                      t('Per žemai. Rask aukštesnį garsą.', 'Too low. Find a higher pitch.')
                    ) : (
                      t('Per aukštai. Rask žemesnį garsą.', 'Too high. Find a lower pitch.')
                    )
                  ) : choice < target ? (
                    t('Per žemai. Pabandyk trumpesnę stygą.', 'Too low. Try a shorter string.')
                  ) : (
                    t('Per aukštai. Pabandyk ilgesnę stygą.', 'Too high. Try a longer string.')
                  )
                ) : job.find === 'ear' ? (
                  <button onClick={() => tap(target)}>
                    <Volume2 />
                    {t('Pavyzdys', 'Example')}
                  </button>
                ) : (
                  t(
                    'Paliesk stygas ir palygink. Trumpesnė styga skamba aukščiau.',
                    'Tap to compare. Shorter strings sound higher.',
                  )
                )}
              </div>
              <button className="fx-action" disabled={choice === undefined} onClick={install}>
                <Hammer />
                {t('Įverti stygą', 'Fit string')}
              </button>
            </>
          )}
          {tuningNow && (
            <>
              <p>
                {t('Suderink stygą', 'Tune string')} <b>{'ASDF'[focus]}</b>
                {!ear && ' → ' + name(goal)} · {notes.filter((n, i) => n === ideal[i]).length}/4
              </p>
              <div className="fx-gauge">
                <label htmlFor="fx-tuner">
                  {ear ? 'ASDF'[focus] : name(pitch)} · {Math.round(frequency(pitch))} Hz ·{' '}
                  {Math.round(stringLength(pitch) * 100)}%
                </label>
                <div>
                  {!ear && (
                    <i
                      style={{
                        left: `calc(8.5px + (100% - 17px) * ${pitches.indexOf(goal) / (pitches.length - 1)})`,
                      }}
                    />
                  )}
                  <input
                    id="fx-tuner"
                    type="range"
                    min={0}
                    max={pitches.length - 1}
                    value={peg}
                    aria-valuetext={name(pitch)}
                    onPointerDown={() => (tunerDrag.current = focus)}
                    onPointerUp={() => (tunerDrag.current = null)}
                    onPointerCancel={() => (tunerDrag.current = null)}
                    onBlur={() => (tunerDrag.current = null)}
                    onChange={(event) =>
                      tune(tunerDrag.current ?? focus, pitches[+event.currentTarget.value])
                    }
                  />
                </div>
                <div>
                  <button disabled={peg === 0} onClick={() => tune(focus, pitches[peg - 1])}>
                    <ChevronLeft />
                    {t('Ilginti', 'Longer')}
                  </button>
                  <button disabled={peg === pitches.length - 1} onClick={() => tune(focus, pitches[peg + 1])}>
                    {t('Trumpinti', 'Shorter')}
                    <ChevronRight />
                  </button>
                </div>
              </div>
              <div role="status" className={'fx-tip' + (demo === 'compare' ? ' comparing' : '')}>
                {demo === 'compare'
                  ? flash.step === 1
                    ? t('Pavyzdys', 'Example')
                    : t('Tavo styga', 'Your string')
                  : ear
                    ? t(
                        'Klausykis abiejų garsų ir juos suvienodink.',
                        'Compare both sounds and match the pitch.',
                      )
                    : pitch < goal
                      ? t('Garsas per žemas. Patrumpink stygą.', 'Too low. Shorten this string.')
                      : t('Garsas per aukštas. Pailgink stygą.', 'Too high. Lengthen this string.')}
              </div>
              <button
                className="fx-action"
                onClick={() =>
                  void listen('compare', [
                    { pitch, at: 0, string: focus, step: 0 },
                    { pitch: goal, at: 0.94, step: 1 },
                  ])
                }
              >
                {demo === 'compare' ? <Square /> : <Volume2 />}
                {t('Palyginti garsus', 'Compare pitches')}
              </button>
            </>
          )}
          {phase === 'play' && (
            <>
              <p>
                {t('Pagrok melodiją', 'Play the tune')} · {progress}/{job.tune.length}
              </p>
              <div className="fx-notes">
                {job.tune.map((n, i) => {
                  const show = !ear || i < progress || flash.step === i
                  return (
                    <span
                      key={i}
                      data-now={playing ? flash.step === i : progress === i}
                      data-done={!playing && i < progress}
                      style={{ '--tint': show ? noteColor(ideal[n]) : '#dac594' } as CSSProperties}
                    >
                      {show ? name(ideal[n]) : '?'}
                      <b>{show ? 'ASDF'[n] : '·'}</b>
                    </span>
                  )
                })}
              </div>
              <div className={'fx-tip' + (wrong ? ' wrong' : '')} role="status">
                {wrong
                  ? t('Dar kartą! Tęsk nuo tos pačios natos.', 'Try again from the same note.')
                  : hidden
                    ? t('Paklausyk ir atkartok iš atminties.', 'Listen and play from memory.')
                    : t(
                        'Liesk stygas arba grok klavišais A, S, D ir F.',
                        'Tap the strings or play with A, S, D and F.',
                      )}
              </div>
              <button className="fx-action" onClick={() => song(false)}>
                {playing ? <Square /> : <Play />}
                {playing ? t('Stabdyti', 'Stop') : t('Paklausyti', 'Listen')}
              </button>
            </>
          )}
          {practice && togglePractice}
          {phase === 'concert' && (
            <>
              <div className="fx-stamp" role="status">
                <BadgeCheck />
                {stampCount === commissions.length
                  ? t('Visos lyros sutaisytos!', 'All lyres repaired!')
                  : t('Užsakymas atliktas!', 'Order complete!')}{' '}
                · {stampCount}/4
              </div>
              <div className="fx-tip">
                <span>
                  +{points} · {t('Iš viso', 'Total')} {series.total} {t('tšk.', 'pts')}
                  {best && (
                    <>
                      <br />
                      {series.best ? t('Naujas rekordas!', 'New best!') : t('Rekordas', 'Best')} {best.score}{' '}
                      · <time dateTime={best.at}>{formatDate(best.at, s.lang)}</time>
                    </>
                  )}
                </span>
              </div>
              <button className="fx-action" onClick={() => song(true)}>
                {playing ? <Square /> : <Music2 />}
                {playing ? t('Stabdyti', 'Stop') : t('Koncertas', 'Concert')}
              </button>
              <div className="fx-finish">
                <button
                  onClick={() => {
                    open(index)
                    update(newBoard(index, take))
                  }}
                >
                  <RotateCcw />
                  {t('Iš naujo', 'Restart')}
                </button>
                <button onClick={continueOrders}>
                  {t('Kitas užsakymas', 'Next order')}
                  <ArrowRight />
                </button>
                {continuePath && <button onClick={continuePath}>{t('Mano kelias', 'My journey')}</button>}
              </div>
            </>
          )}
          {muted && (
            <button className="fx-ear" onClick={() => set({ mute: false, volume: s.volume || 0.7 })}>
              <VolumeX />
              {t('Įjungti garsą', 'Enable sound')}
            </button>
          )}
          {error && (
            <small role="alert">
              {t('Nepavyko paleisti garso. Pabandyk dar kartą.', 'Could not play audio. Please try again.')}
            </small>
          )}
        </div>
      </div>
    </section>
  )
}
