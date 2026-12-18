import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, ChevronLeft, ChevronRight, Ear, Music, RotateCcw, Wand2 } from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { noteName, noteColor } from '../academy/notes'
import { AcademySound } from '../academy/sound'
import { frequency, pitches, stringLength, tuning } from './lyre'
import type { ActivityProps } from './Places'

function Frame() {
  return (
    <svg className="pl-wood" aria-hidden viewBox="0 0 400 410" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pl-grain" x1="0" x2="1" y1="0" y2=".26">
          <stop stopColor="#592513" />
          <stop offset=".18" stopColor="#c97b34" />
          <stop offset=".42" stopColor="#873616" />
          <stop offset=".66" stopColor="#d38a39" />
          <stop offset="1" stopColor="#663514" />
        </linearGradient>
        <linearGradient id="pl-brass" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fff0a5" />
          <stop offset=".45" stopColor="#ffba38" />
          <stop offset=".82" stopColor="#b05b13" />
          <stop offset="1" stopColor="#ffdf73" />
        </linearGradient>
        <g id="pl-arm">
          <path
            d="M75 354 Q13 316 52 202 Q85 99 40 77 Q1 57 29 24 Q61 -5 94 37 Q142 94 93 214 Q51 336 200 303 L200 376 Q126 396 75 354Z"
            fill="url(#pl-grain)"
            stroke="url(#pl-brass)"
            strokeWidth="5"
          />
          <path
            d="M77 302 Q52 252 89 144 Q113 63 67 34 C32 12 23 62 46 61 C70 60 49 34 48 48"
            fill="none"
            stroke="#ffd679"
            strokeWidth="4"
          />
          <path
            d="M82 170 Q72 150 88 126 Q98 157 82 170M71 207 Q55 186 78 169 Q88 191 71 207M81 93 Q45 87 49 66 Q74 65 81 93"
            fill="url(#pl-brass)"
          />
        </g>
      </defs>
      <use href="#pl-arm" />
      <use href="#pl-arm" transform="translate(400 0) scale(-1 1)" />
      <rect
        x="57"
        y="46"
        width="286"
        height="28"
        rx="14"
        fill="url(#pl-grain)"
        stroke="url(#pl-brass)"
        strokeWidth="4"
      />
      <path
        d="M64 283 Q200 265 336 283 Q363 397 200 397 Q37 397 64 283Z"
        fill="url(#pl-grain)"
        stroke="url(#pl-brass)"
        strokeWidth="6"
      />
      <circle cx="200" cy="331" r="44" stroke="#ffc65a" strokeWidth="6" fill="#331529" />
      <circle cx="200" cy="331" r="37" stroke="#ffeeaf" strokeWidth="2" fill="none" />
      <path
        d="M200 301 L207 322 229 322 211 336 219 357 200 344 181 357 189 336 171 322 193 322Z"
        fill="url(#pl-brass)"
      />
      <rect x="89" y="278" width="222" height="12" rx="6" fill="url(#pl-brass)" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={110 + 60 * i} cy="60" r="9" fill="#56231a" stroke="#ffcb64" strokeWidth={3} />
      ))}
    </svg>
  )
}

export default function Workshop({ blocked, onComplete }: ActivityProps) {
  const { s, t } = useGame()
  const [round, change] = useState(0)
  const { ideal, initial } = tuning(round)
  const [notes, set] = useState(initial)
  const [focus, select] = useState(0)
  const [struck, ring] = useState<number>()
  const [prize, win] = useState(false)
  const [sound] = useState(() => new AcademySound())
  const generation = useRef(0)
  const timers = useRef<number[]>([])
  const [error, warn] = useState(false)
  const solved = notes.every((note, i) => note === ideal[i])
  const index = pitches.indexOf(notes[focus])
  const target = ideal[focus]
  const current = notes[focus]
  const name = (note: number) => noteName(note, false, s.lang) + (note === 72 ? ' ↑' : '')
  function stop() {
    generation.current++
    sound.stop()
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    ring(undefined)
  }
  useEffect(() => {
    sound.options(s)
  }, [s, sound])
  useEffect(() => {
    function hide() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      generation.current++
      timers.current.forEach((id) => window.clearTimeout(id))
      sound.dispose()
    }
  }, [sound])
  useEffect(() => {
    if (blocked) stop()
  }, [blocked])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (blocked || e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.key.length !== 1) return
      const i = 'asdf'.indexOf(e.key.toLowerCase())
      if (i !== -1) pluck(i)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  async function play(sequence: number[], gap = 0.45, lights?: number[]) {
    if (blocked) return
    stop()
    // Load samples before scheduling the melody so a cold cache can't
    // turn its first notes into a chord. Ignore a superseded request.
    const ticket = generation.current
    try {
      await sound.prepare([4])
    } catch {
      if (ticket === generation.current) warn(true)
      return
    }
    if (ticket !== generation.current) return
    warn(false)
    sequence.forEach((note, i) => {
      sound.note(note, 4, 0.9, gap * i)
      if (lights) timers.current.push(window.setTimeout(() => ring(lights[i]), gap * i * 1000))
    })
    timers.current.push(window.setTimeout(() => ring(undefined), gap * (sequence.length - 1) * 1000 + 570))
  }
  function pluck(i: number) {
    select(i)
    play([notes[i]], 0.45, [i])
  }
  function tune(next: number) {
    const updated = notes.map((v, i) => (i === focus ? next : v))
    set(updated)
    play([next], 0.45, [focus])
    if (!prize && updated.every((n, i) => n === ideal[i])) {
      win(true)
      onComplete()
    }
  }
  function reset() {
    stop()
    change(round + 1)
    set(tuning(round + 1).initial)
    select(0)
    win(false)
  }
  const solutionText =
    current < target
      ? t('Patrumpink stygą, kad garsas būtų aukštesnis.', 'Shorten the string to raise the pitch.')
      : current > target
        ? t('Pailgink stygą, kad garsas būtų žemesnis.', 'Lengthen the string to lower the pitch.')
        : t('Ši styga suderinta! Paliesk kitą stygą.', 'This string is in tune! Tap another one.')
  const melody = [0, 1, 2, 1, 3, 2, 1, 0]
  return (
    <section className="pl-frame pl-workshop">
      <div className="pl-lyre">
        <Frame />
        {notes.map((note, i) => {
          const color = noteColor(note)
          return (
            <button
              key={i}
              disabled={blocked}
              className={'pl-string' + (struck === i ? ' ring' : '')}
              aria-pressed={i === focus}
              aria-label={t('Styga ', 'String ') + (i + 1) + ' · ' + name(note)}
              onClick={() => pluck(i)}
              style={{ left: 20 + i * 15 + '%', '--tone': color } as CSSProperties}
            >
              <strong>{note === ideal[i] ? <Check size={18} /> : i + 1}</strong>
              <i style={{ height: stringLength(note) * 100 + '%' }} />
              <span>{name(note)}</span>
              <small>{'ASDF'[i]}</small>
            </button>
          )
        })}
      </div>
      <div className="pl-tune">
        <span className="pl-small">
          <Wand2 size={18} />
          {t('Keturių stygų lyra', 'Four-string lyre')} · {notes.filter((n, i) => n === ideal[i]).length} /
          4{' '}
        </span>
        <h2>
          {solved
            ? t('Lyra suderinta!', 'The lyre is in tune!')
            : t('Suderink visas stygas', 'Tune all four strings')}
        </h2>
        <div className="pl-targets">
          {ideal.map((pitch, i) => (
            <button key={i} aria-pressed={focus === i} disabled={blocked} onClick={() => pluck(i)}>
              <b>{i + 1}</b>
              {name(pitch)}
              {pitch === notes[i] && <Check size={16} />}
            </button>
          ))}
        </div>
        <label htmlFor="pl-peg">
          {t('Styga', 'String')} {focus + 1} · {name(current)} · {Math.round(frequency(current))} Hz ·{' '}
          {Math.round(100 * stringLength(current))}%
        </label>
        <div className="pl-adjust">
          <IconButton
            title={t('Pailginti stygą', 'Lengthen string')}
            disabled={blocked || index === 0}
            onClick={() => tune(pitches[index - 1])}
          >
            <ChevronLeft />
          </IconButton>
          <input
            id="pl-peg"
            type="range"
            min="0"
            max={pitches.length - 1}
            value={index}
            aria-valuetext={name(current)}
            disabled={blocked}
            onChange={(e) => tune(pitches[+e.currentTarget.value])}
          />
          <IconButton
            title={t('Patrumpinti stygą', 'Shorten string')}
            disabled={blocked || index === pitches.length - 1}
            onClick={() => tune(pitches[index + 1])}
          >
            <ChevronRight />
          </IconButton>
        </div>
        <p role="status">
          {error
            ? t('Pabandyk dar kartą paleisti garsą.', 'Try playing the sound again.')
            : solved
              ? t(
                  'Spustelėk stygas arba grok klavišais A, S, D, F.',
                  'Tap the strings or play with A, S, D, F.',
                )
              : solutionText}
        </p>
        <div className="row-center">
          <button className="btn" disabled={blocked} onClick={() => play([current, target], 0.88)}>
            <Ear />
            {t('Palyginti su ', 'Compare to ') + name(target)}
          </button>
          <button
            className={'btn' + (solved ? ' primary' : '')}
            disabled={blocked}
            onClick={() =>
              play(
                melody.map((i) => notes[i]),
                0.42,
                melody,
              )
            }
          >
            <Music />
            {t('Melodija', 'Melody')}
          </button>
          {prize && (
            <button className="btn" disabled={blocked} onClick={reset}>
              <RotateCcw />
              {t('Kitas derinys', 'New tuning')}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
