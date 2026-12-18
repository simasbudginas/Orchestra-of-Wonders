import { memo, useRef, type CSSProperties, type PointerEvent } from 'react'
import { Check, Music2 } from 'lucide-react'
import { noteColor } from '../academy/notes'
import { pitchAtLength, stringLength } from './lyre'
import { useGame } from '../ui'

const strings = [124, 208, 292, 376]
const nut = 77
const bridge = 380
const span = bridge - nut

// All dimensions, including the moving stops, share a 500 × 572 coordinate system.
const Body = memo(function Body() {
  return (
    <svg className="fx-body" aria-hidden viewBox="0 0 500 572">
      <defs>
        <linearGradient id="fx-maple" x1="0" x2="1" y1="0.4" y2="0.53">
          <stop stopColor="#4a150f" />
          <stop offset=".18" stopColor="#bc5417" />
          <stop offset=".36" stopColor="#ee994b" />
          <stop offset=".5" stopColor="#994012" />
          <stop offset=".8" stopColor="#64200f" />
          <stop offset="1" stopColor="#260b15" />
        </linearGradient>
        <linearGradient id="fx-gold" x1="0" x2="0.24" y1="0" y2="1">
          <stop stopColor="#fff5a2" />
          <stop offset=".18" stopColor="#df7a19" />
          <stop offset=".25" stopColor="#ffe798" />
          <stop offset=".43" stopColor="#fffac1" />
          <stop offset=".51" stopColor="#e9a130" />
          <stop offset=".74" stopColor="#a64d10" />
          <stop offset=".92" stopColor="#ffde6e" />
          <stop offset="1" stopColor="#ffcd5f" />
        </linearGradient>
        <radialGradient id="fx-gem" cx=".35" cy=".18" r=".8">
          <stop stopColor="#fff" />
          <stop offset=".18" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".53" stopColor="#000" stopOpacity=".05" />
          <stop offset="1" stopColor="#210521" stopOpacity=".76" />
        </radialGradient>
        <radialGradient id="fx-cedar" cx=".45" cy=".26" r=".7">
          <stop stopColor="#ed9441" />
          <stop offset=".5" stopColor="#b8501b" />
          <stop offset=".83" stopColor="#6d2416" />
          <stop offset="1" stopColor="#2c0e18" />
        </radialGradient>
        <pattern
          id="fx-grain"
          width="72"
          height="70"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-18)"
        >
          <path
            fill="none"
            stroke="#351017"
            opacity=".19"
            d="M1 0Q15 35 1 70M28 0Q19 27 33 33T28 70M66 0C48 50 86 55 66 70"
          />
          <path fill="none" stroke="#f8ae60" opacity=".45" d="M9 0Q25 37 9 70M36 0Q30 27 38 32T36 70" />
        </pattern>
        <g id="fx-rosette">
          <circle r="42" stroke="#462016" strokeWidth="4" fill="url(#fx-gold)" />
          <circle r="35" fill="var(--enamel)" stroke="#61230a" strokeWidth="2" />
          <circle r="34" fill="url(#fx-gem)" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d="M0 -34Q14 -15 0 -7Q-14 -15 0 -34Z"
              fill="url(#fx-gold)"
              transform={'rotate(' + 45 * i + ')'}
            />
          ))}
          <circle r="13" fill="#6a2a12" stroke="#fff499" strokeWidth="3" />
          <circle r="9" fill="#ffdd6c" />
          <circle r="9" fill="url(#fx-gem)" />
        </g>
        <path
          id="fx-pillar"
          d="M61 431C-8 332 52 264 61 176C66 133 20 130 12 78C5 30 55 -6 92 20C146 55 127 120 111 172C88 248 68 309 140 388Z"
        />
        <g id="fx-side">
          <use href="#fx-pillar" stroke="#431122" strokeWidth="12" fill="url(#fx-maple)" />
          <use href="#fx-pillar" stroke="url(#fx-gold)" strokeWidth="7" fill="url(#fx-grain)" />
          <path
            d="M64 387C19 284 140 152 77 103M80 370C31 291 145 171 99 84"
            stroke="url(#fx-gold)"
            strokeWidth="3.5"
            fill="none"
          />
          <path
            d="M30 281Q29 233 55 225Q60 269 30 281M37 239Q32 196 63 177Q58 217 37 239M85 286Q70 257 98 228Q101 264 85 286M49 214Q39 184 68 149Q69 188 49 214"
            fill="url(#fx-gold)"
          />
          <use href="#fx-rosette" x="68" y="65" />
          <path
            d="M30 286L61 297L85 291L88 333L57 341L27 331Z"
            fill="var(--enamel)"
            stroke="url(#fx-gold)"
            strokeWidth="6"
          />
          <circle cx="57" cy="317" r="11" fill="url(#fx-gold)" />
        </g>
        <path id="fx-box" d="M60 364Q250 337 440 364C486 468 374 557 250 557S14 468 60 364Z" />
        <g id="fx-scroll" fill="none" stroke="url(#fx-gold)" strokeWidth="4">
          <path d="M107 463Q92 438 115 436C144 434 149 480 193 483C150 489 121 474 107 463M115 458Q101 444 116 444Q128 445 129 459" />
          <path d="M190 495C110 474 172 535 169 494M157 494Q153 502 162 503" />
        </g>
      </defs>
      {/* Between the carved arms, a translucent dark backing separates the playable strings. */}
      <path d="M70 57H430V375H70Z" fill="#2f1017" opacity=".85" />
      <path d="M67 58H433" stroke="#331019" strokeWidth="56" strokeLinecap="round" />
      <path d="M67 55H433" stroke="url(#fx-cedar)" strokeWidth="42" />
      <path d="M68 33H432M68 77H432" stroke="url(#fx-gold)" strokeWidth="9" />
      {[166, 250, 334].map((x) => (
        <path
          key={x}
          transform={'translate(' + x + ' 55)'}
          d="M0 -14L12 0L0 14L-12 0Z"
          fill="var(--enamel)"
          stroke="url(#fx-gold)"
          strokeWidth="4"
        />
      ))}
      <use href="#fx-side" />
      <use href="#fx-side" transform="translate(500 0) scale(-1 1)" />
      <use href="#fx-box" stroke="#310e15" strokeWidth="16" fill="url(#fx-cedar)" />
      <use href="#fx-box" stroke="url(#fx-gold)" strokeWidth="9" fill="url(#fx-grain)" />
      <use
        href="#fx-box"
        transform="translate(15 23) scale(.94)"
        stroke="#ffbe54"
        strokeWidth="3"
        fill="none"
      />
      <use href="#fx-scroll" />
      <use href="#fx-scroll" transform="translate(500 0) scale(-1 1)" />
      <circle r="59" cx="250" cy="478" fill="#260f1b" stroke="url(#fx-gold)" strokeWidth="7" />
      <g transform="translate(250 478) scale(1.15)">
        <use href="#fx-rosette" />
      </g>
      <rect x="83" y="372" width="334" height="19" rx="8" fill="#331019" />
      <rect x="83" y="370" width="334" height="15" rx="7" fill="url(#fx-gold)" />
      {strings.map((x) => (
        <g key={x}>
          <circle cx={x} cy="55" r="24" fill="#2b1422" stroke="url(#fx-gold)" strokeWidth="5" />
          <circle cx={x} cy={bridge} r="9" fill="#431122" stroke="#fff9a3" strokeWidth="3" />
        </g>
      ))}
    </svg>
  )
})

type LyreProps = {
  notes: number[]
  ideal: number[]
  name: (pitch: number) => string
  tuningNow: boolean
  focus?: number
  active?: number
  missing?: number
  ear: boolean
  blocked: boolean
  hit: (string: number) => void
  move: (string: number, pitch: number) => void
}
export default function Lyre({
  notes,
  ideal,
  name,
  tuningNow,
  focus,
  active,
  missing,
  ear,
  blocked,
  hit,
  move,
}: LyreProps) {
  const { t } = useGame()
  const drag = useRef<{ id: number; string: number; length: number; y: number; tuning: boolean } | undefined>(
    undefined,
  )
  function press(event: PointerEvent<HTMLButtonElement>, i: number) {
    if (event.button !== 0 || blocked) return
    const { pointerId: id, clientY: y } = event
    event.currentTarget.setPointerCapture(id)
    drag.current = {
      id,
      string: i,
      length: stringLength(notes[i]),
      y,
      tuning: tuningNow && notes[i] !== ideal[i],
    }
    hit(i)
  }
  function slide(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.id !== event.pointerId || blocked || !event.buttons) return
    const { clientX: x, clientY: y } = event
    if (current.tuning) {
      const i = current.string
      if (notes[i] === ideal[i]) return
      // Start where the finger landed, so a drag anywhere on the string
      // adjusts the bead without jumping to the pointer position.
      const { height } = event.currentTarget.getBoundingClientRect()
      const distance = ((y - current.y) / height) * (bridge + 50 - (nut - 44))
      const pitch = pitchAtLength(current.length - distance / span)
      if (pitch !== notes[i]) move(i, pitch)
    } else if (focus === undefined && missing === undefined) {
      const target = document.elementFromPoint(x, y)?.closest<HTMLButtonElement>('[data-wire]')
      if (!target || target.dataset.wire === String(current.string)) return
      current.string = Number(target.dataset.wire)
      hit(current.string)
    }
  }
  return (
    <div className="fx-lyre">
      <Body />
      {notes.map((pitch, i) => {
        const broken = i === missing
        const focused = i === focus
        const message =
          t('Styga ', 'String ') +
          (i + 1) +
          ' · ' +
          (broken ? t('nutrūko', 'broken') : ear ? 'ASDF'[i] : name(pitch))
        return (
          <button
            key={i}
            type="button"
            className={
              'fx-wire' +
              (broken ? ' broken' : '') +
              (active === i ? ' lit' : '') +
              (focused ? ' current' : '')
            }
            aria-label={message}
            aria-keyshortcuts={'ASDF'[i]}
            data-wire={i}
            disabled={blocked}
            onPointerDown={(e) => press(e, i)}
            onPointerMove={slide}
            onLostPointerCapture={() => (drag.current = undefined)}
            onClick={(e) => {
              if (e.detail === 0) hit(i)
            }}
            style={
              {
                left: (strings[i] - 40) / 5 + '%',
                '--wire': noteColor(pitch),
                '--length': stringLength(pitch),
                '--goal': stringLength(ideal[i]),
              } as CSSProperties
            }
          >
            <kbd>{'ASDF'[i]}</kbd>
            <span className="fx-run">
              {broken ? (
                <>
                  <i />
                  <b>?</b>
                </>
              ) : (
                <>
                  {tuningNow && focused && !ear && <em />}
                  <i />
                  {active === i && <Music2 />}
                </>
              )}
            </span>
            <strong>
              {broken ? '?' : ear ? 'ASDF'[i] : name(pitch)}
              {tuningNow && pitch === ideal[i] && <Check />}
            </strong>
          </button>
        )
      })}
    </div>
  )
}
