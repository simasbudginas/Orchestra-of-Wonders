import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useGame } from '../ui'
import { noteName, noteColor } from './notes'
import { type Clef, spell } from './notation'
import './staff.css'

type Props = {
  notes: (number | null)[]
  active?: number
  clef?: Clef
  flats?: boolean
  labels?: boolean
  colors?: boolean
  caught?: boolean
  offset?: number
  beats?: number[]
  barEnds?: number[]
  quarters?: number
  alignColumns?: boolean
}

const ink = '#292149'

// Paths keep the clefs aligned to the G and F lines even on devices without
// a music font. One staff space is 20 SVG units.
function Key({ clef }: { clef: Clef }) {
  if (clef === 'bass')
    return (
      <g fill={ink}>
        <path d="M5 -20 C5 -49 48 -50 48 -18 C48 4 25 24 4 31 Q2 31 3 29 C22 19 36 4 36 -17 C36 -44 14 -43 9 -26 C17 -31 26 -21 19 -14 C13 -8 5 -12 5 -20Z" />
        <circle cx="56" cy="-30" r="3.5" />
        <circle cx="56" cy="-10" r="3.5" />
      </g>
    )
  return (
    <g fill={ink}>
      <path d="M35 -77 C42 -68 48 -52 44 -36 C41 -22 31 -12 20 -1 C9 10 5 18 5 25 C5 37 15 47 29 47 C43 47 52 38 52 26 C52 15 44 8 33 8 C18 8 14 22 25 30 Q25 32 23 31 C6 24 9 -1 30 -3 C46 -5 57 7 57 22 C57 38 46 50 29 50 C11 50 -1 37 -1 20 C-1 5 8 -6 21 -19 C33 -31 42 -43 41 -52 C41 -59 38 -65 36 -66 C30 -63 24 -50 24 -35 L21 -35 C21 -53 25 -69 35 -77Z" />
      <path
        d="M22.5 -38 C23 -11 42 46 39 61 C35 81 7 75 9 61"
        stroke={ink}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="15.5" cy="61" r="8" />
    </g>
  )
}

function Accidental({ sign }: { sign: string }) {
  if (sign === 'sharp')
    return (
      <g transform="translate(-29 0)" stroke={ink} fill="none">
        <path strokeWidth="2" d="M-4 -18v39 M4 -21v39" />
        <path strokeWidth="5" d="M-8 -4l16 -5 M-8 9l16 -5" />
      </g>
    )
  if (sign === 'flat')
    return (
      <path
        fill={ink}
        transform="translate(-29 0)"
        d="M-5 -26h2.4v21 C7 -14 15 -2 -5 11Z M-2.6 -2V7 Q8 -6 1 -5Q-1 -5 -2.6 -2Z"
        fillRule="evenodd"
      />
    )
  if (sign === 'natural')
    return (
      <path
        transform="translate(-29 0)"
        fill={ink}
        fillRule="evenodd"
        d="M-6 -19h2.4v12l9.6 -3v29h-2.4V7L-6 10Z M-3.6 -3v9l7.2 -2v-9Z"
      />
    )
  return null
}

function Head({ beat }: { beat: number }) {
  if (beat >= 4)
    return (
      <path
        fillRule="evenodd"
        d="M-16 0a16 10 0 1 0 32 0a16 10 0 1 0 -32 0 M-6 2a6 9 -22 1 0 12 -4a6 9 -22 1 0 -12 4"
      />
    )
  if (beat >= 2)
    return (
      <path
        fillRule="evenodd"
        transform="rotate(-23)"
        d="M-13 0a13 9 0 1 0 26 0a13 9 0 1 0 -26 0 M-11 0a11 4 0 1 0 22 0a11 4 0 1 0 -22 0"
      />
    )
  return <ellipse rx="13" ry="9" transform="rotate(-23)" />
}

function Butterfly({ x, y, caught }: { x: number; y: number; caught: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`} className="ak-flight">
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <g className="ak-wing">
            <path
              stroke="#432355"
              strokeWidth="2"
              fill={caught ? '#01b798' : '#9943ce'}
              d="M1 1 C5 -2 23 -4 20 9 C16 22 4 15 1 1Z"
            />
            <path
              stroke="#432355"
              strokeWidth="2"
              fill={caught ? '#7feebb' : '#ed70bd'}
              d="M1 2 C3 -15 26 -28 27 -18 C31 -1 16 6 1 2Z"
            />
            <path fill="#ffe59e" d="M4 -1 Q10 -12 23 -16 Q19 -3 4 -1 M5 5 Q15 3 14 9 Q10 12 5 5" />
            <circle fill="white" cx="21" cy="-7" r="2.1" />
            <circle fill="white" cx="17" cy="-3" r="1.2" />
          </g>
          <path d="M0 -7q2 -9 6 -8" fill="none" stroke="#432355" strokeWidth="1.3" />
          <circle cx="6" cy="-15" r="1.6" fill="#432355" />
        </g>
      ))}
      <ellipse rx="2.7" ry="10" fill="#432355" />
      <circle cy="-7" r="3.5" fill="#432355" />
      <path
        fill="#c68116"
        d="M-36 -16l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z M29 9l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"
      />
    </g>
  )
}

export default function Staff({
  notes,
  active,
  clef = 'treble',
  flats = false,
  labels,
  colors,
  caught,
  offset,
  beats,
  barEnds = [],
  quarters,
  alignColumns = false,
}: Props) {
  const { s } = useGame()
  const ref = useRef<SVGSVGElement>(null)
  const [aspect, setAspect] = useState(3)
  const halo = useId()
  useLayoutEffect(() => {
    const svg = ref.current!
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = svg
      if (w && h) setAspect(w / h)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  const written = spell(notes, clef, flats, barEnds)
  const moving = offset !== undefined && notes.length === 1
  const highest = Math.min(...written.map((n) => n?.y ?? 0))
  const lowest = Math.max(...written.map((n) => n?.y ?? 0))
  const above = Math.max(moving ? 104 : 84, 20 - highest)
  const below = Math.max(moving ? 96 : 84, lowest + 20)
  // Reserve the butterfly's answer row from the start. Revealing a hint or
  // catching a note must never rescale the staff or change its flight path.
  const height = above + below + (moving || labels ? 26 : 0)
  const left = 99 + (written[0]?.sign ? 14 : 0) + (quarters ? 36 : 0)
  const right = 41
  const gap = written.some((n) => n?.sign) ? 68 : labels || beats?.some((b) => b < 1) ? 56 : 46
  const count = Math.max(0, notes.length - 1)
  const width = Math.max(moving ? 310 : 2 * left, left + right + gap * count, height * aspect)
  // Garden notes line up with the white keys, leaving room for the clef on narrow screens.
  const margin = alignColumns ? width / (2 * Math.max(1, notes.length)) : 0
  const start = Math.max(left, margin)
  const end = Math.max(right, margin)
  const stride = Math.min(alignColumns ? width : 115, (width - start - end) / Math.max(1, count))
  const begin = (width - stride * count + (count ? start - end : 0)) / 2
  const haloColor = caught ? '#52e0a6' : '#ffce38'
  return (
    <svg
      ref={ref}
      className="ak-staff"
      role="img"
      aria-label={
        labels
          ? notes.map((n) => (n === null ? '' : noteName(n, flats, s.lang))).join(' ')
          : s.lang
            ? 'Music staff'
            : 'Penklinė'
      }
      viewBox={`0 ${-above} ${width} ${height}`}
      style={{ display: 'block', height: '100%', width: '100%' }}
    >
      <defs>
        <radialGradient id={halo}>
          <stop stopColor={haloColor} />
          <stop offset=".54" stopColor={haloColor} stopOpacity=".56" />
          <stop offset="1" stopColor={haloColor} stopOpacity="0" />
        </radialGradient>
      </defs>
      {[-40, -20, 0, 20, 40].map((y) => (
        <line
          key={y}
          x1={3}
          x2={width - 3}
          y1={y}
          y2={y}
          stroke="#574f73"
          strokeWidth={1.7}
          strokeLinecap="round"
        />
      ))}
      <g transform="translate(9 0)">
        <Key clef={clef} />
      </g>
      {quarters && (
        <g fill={ink} fontFamily="Georgia, serif" fontSize="48" fontWeight="bold" textAnchor="middle">
          <text x="88" y="-5">
            {quarters}
          </text>
          <text x="88" y="35">
            4
          </text>
        </g>
      )}
      {written.map((note, i) => {
        if (!note) return null
        const { pitch, y, ledger, sign } = note
        const x = moving
          ? width / 2 +
            Math.max(-1, Math.min(1, offset)) * (width / 2 - (offset < 0 ? Math.max(left, 109) : 63))
          : begin + stride * i
        const isActive = i === active || (active === undefined && moving)
        const beat = beats?.[i] ?? 1
        const down = y <= 0
        const stemX = down ? -11 : 11
        const tip = down ? Math.max(0, y + 69) : Math.min(0, y - 69)
        const barX =
          i === notes.length - 1 ? width - 4 - x : stride / 2 + (written[i + 1]?.sign ? -9 : beat < 1 ? 5 : 0)
        const shade = colors ? noteColor(pitch, flats) : ink
        return (
          <g key={i} transform={`translate(${x} 0)`} fill={ink}>
            {barEnds.includes(i) && (
              <line x1={barX} x2={barX} y1={-40} y2={40} stroke={ink} strokeWidth={2} />
            )}
            {isActive && <circle cy={y} r={34} fill={`url(#${halo})`} />}
            {ledger.map((line) => (
              <line key={line} x1={-20} x2={20} y1={line} y2={line} stroke={ink} strokeWidth={2} />
            ))}
            {beat < 4 && (
              <g>
                <line x1={stemX} y1={y} x2={stemX} y2={tip} stroke={ink} strokeWidth={2.2} />
                {beat < 1 && (
                  <path
                    transform={`translate(${stemX} ${tip}) scale(1 ${down ? -1 : 1})`}
                    d="M-1 0H1 C4 14 26 22 12 43 Q11 44 10 43 C19 23 5 20 -1 16Z"
                  />
                )}
              </g>
            )}
            <g transform={`translate(0 ${y})`}>
              {sign && <Accidental sign={sign} />}
              <g fill={shade} stroke={colors ? ink : 'none'} strokeWidth={colors ? 1.3 : 0}>
                <Head beat={beat} />
              </g>
              {(beat === 1.5 || beat === 3) && <circle cx={19} cy={y % 20 ? 0 : -10} r={3.3} />}
            </g>
            {moving && <Butterfly x={stemX + (down ? 25 : -14)} y={tip - 7} caught={!!caught} />}
            {labels && (
              <text x="0" y={below + 16} fontSize={20} fontWeight={900} textAnchor="middle">
                {noteName(pitch, flats, s.lang)}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
