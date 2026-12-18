import { useEffect, useMemo, useRef } from 'react'
import { Plus } from 'lucide-react'
import { useGame } from '../ui'
import { noteName, noteColor, letter } from '../academy/notes'
import { notation } from './library'
import type { Tone } from './theory'

const ink = '#36233f'
function Rest({ beats }: { beats: number }) {
  return (
    <g fill={ink}>
      {beats >= 2 ? (
        <rect x="-10" y={beats === 4 ? -20 : -9} width="20" height="9" />
      ) : beats < 1 ? (
        <path d="M7 -10a6 6 0 1 1-3 -5q3 8 9 -5h3l-14 40h-4L9 -11Q2 -6 -3 -9Z" />
      ) : (
        <path d="M-5 -30L9 -11Q-5 0 10 14Q-9 4 -2 23Q-18 6 0 5L-9 -6Q6 -16 -5 -30Z" />
      )}
      {(beats === 1.5 || beats === 3) && <circle cx="17" cy="-6" r="3" />}
    </g>
  )
}
export function Note({
  beats,
  color = ink,
  down = false,
}: {
  beats: number
  color?: string
  down?: boolean
}) {
  return (
    <g>
      {beats < 4 && (
        <g transform={down ? 'rotate(180)' : undefined}>
          <path d="M10 0V-56" stroke={ink} strokeWidth="2.8" />
          {beats < 1 && <path d="M9 -56Q26 -40 16 -25Q19 -38 9 -39Z" fill={ink} />}
        </g>
      )}
      <ellipse
        rx={beats === 4 ? 15 : 11.5}
        ry="8.5"
        transform={beats === 4 ? '' : 'rotate(-23)'}
        fill={color}
        stroke={ink}
        strokeWidth="1.7"
      />
      {beats >= 2 && (
        <ellipse rx={beats === 4 ? 5 : 8} ry={beats === 4 ? 7 : 3} transform="rotate(-20)" fill="#fffdf4" />
      )}
      {(beats === 1.5 || beats === 3) && <circle cx="19" cy="-5" r="3" fill={ink} />}
    </g>
  )
}

export function DurationIcon({ beats }: { beats: number }) {
  return (
    <svg viewBox="-20 -66 46 80" className="cp-value" aria-hidden>
      <Note beats={beats} />
    </svg>
  )
}

type Props = {
  notes: Tone[]
  selected: number
  playing: boolean
  beat: number
  onPick: (index: number) => void
  flats: boolean
  chords: string[]
}
export default function Score({ notes, selected, playing, beat, onPick, flats, chords }: Props) {
  const { t, s } = useGame()
  const strip = useRef<HTMLDivElement>(null)
  const { tiles, boundaries, bass, written } = useMemo(() => notation(notes, flats), [notes, flats])
  // Reserve space below the ledger lines when a mixed-register part reaches C3.
  const deep = written.some((n) => n && n.y >= 90)
  const height = deep ? 300 : 240
  const current = tiles.findIndex((tile) => tile.start <= beat && beat < tile.start + tile.beats)
  const cursor = playing ? current : tiles.findIndex((tile) => tile.index === selected)
  useEffect(() => {
    const line = strip.current
    if (!line) return
    if (cursor < 0) {
      if (!playing) line.scrollLeft = line.scrollWidth
      return
    }
    const focus = line.querySelector<HTMLElement>('[data-tile="' + cursor + '"]')
    if (!focus) return
    const x = focus.offsetLeft - line.scrollLeft
    if (x < 0 || x + focus.offsetWidth > line.clientWidth) line.scrollLeft = focus.offsetLeft - 16
  }, [cursor, playing, tiles.length, deep])
  return (
    <div className={deep ? 'cp-score cp-deep' : 'cp-score'}>
      <svg viewBox={'0 -114 95 ' + height} className="cp-clef" fill={ink} aria-hidden>
        <g transform="translate(6 0)">
          {bass ? (
            <>
              <path d="M5 -20C5 -49 48 -50 48 -18C48 4 25 24 4 31Q2 31 3 29C22 19 36 4 36 -17C36 -44 14 -43 9 -26C17 -31 26 -21 19 -14C13 -8 5 -12 5 -20Z" />
              <circle cx="54" cy="-30" r="3.5" />
              <circle cx="54" cy="-10" r="3.5" />
            </>
          ) : (
            <>
              <path d="M35 -77 C42 -68 48 -52 44 -36 C41 -22 31 -12 20 -1 C9 10 5 18 5 25 C5 37 15 47 29 47 C43 47 52 38 52 26 C52 15 44 8 33 8 C18 8 14 22 25 30 Q25 32 23 31 C6 24 9 -1 30 -3 C46 -5 57 7 57 22 C57 38 46 50 29 50 C11 50 -1 37 -1 20 C-1 5 8 -6 21 -19 C33 -31 42 -43 41 -52 C41 -59 38 -65 36 -66 C30 -63 24 -50 24 -35 L21 -35 C21 -53 25 -69 35 -77Z" />
              <path
                d="M22.5 -38 C23 -11 42 46 39 61 C35 81 7 75 9 61"
                stroke={ink}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="15.5" cy="61" r="8" />
            </>
          )}
        </g>
        <text x="79" y="-6" textAnchor="middle" fontSize="45" fontFamily="Georgia,serif" fontWeight="bold">
          4
        </text>
        <text x="79" y="34" textAnchor="middle" fontSize="45" fontFamily="Georgia,serif" fontWeight="bold">
          4
        </text>
      </svg>
      <div ref={strip} className="cp-scroll" role="group" aria-label={t('Penklinė', 'Music staff')}>
        {!notes.length && (
          <strong className="cp-empty">
            {t('Paliesk klavišą ir čia atsiras nata!', 'Play a key to put your first note here!')}
          </strong>
        )}
        {tiles.map((tile, i) => {
          const n = written[i]
          const name = n ? noteName(n.pitch, flats, s.lang) : t('Pauzė', 'Rest')
          return (
            <button
              data-tile={i}
              key={i}
              className={'cp-cell' + (i === current && playing ? ' cp-now' : '')}
              disabled={playing}
              aria-label={
                tile.index + 1 + '. ' + name + (n ? ' · ' + letter(n.pitch, flats) : '') + ' · ' + tile.beats
              }
              onClick={() => onPick(tile.index)}
              aria-pressed={!playing && tile.index === selected}
            >
              <svg viewBox={'-40 -114 80 ' + height} aria-hidden overflow="visible">
                {tile.start % 4 === 0 && (
                  <text x="-28" y="-95" fill="#94613f" fontWeight="900" fontSize="19">
                    {chords[tile.start / 4]}
                  </text>
                )}
                {boundaries.includes(i) && <path d="M40 -40V40" stroke={ink} strokeWidth="2" />}
                {n ? (
                  <g transform={'translate(0 ' + n.y + ')'}>
                    {n.ledger.map((y) => (
                      <path key={y} d={'M-19 ' + (y - n.y) + 'h38'} stroke={ink} strokeWidth="2" />
                    ))}
                    {!!n.sign && (
                      <text x="-25" y="11" fill={ink} fontFamily="serif" fontSize="36" textAnchor="middle">
                        {{ sharp: '♯', flat: '♭', natural: '♮' }[n.sign]}
                      </text>
                    )}
                    <Note beats={tile.beats} color={noteColor(n.pitch, flats)} down={n.y <= 0} />
                    {tile.tiedOut && <path d="M9 10Q40 30 71 10Q40 23 9 10Z" fill={ink} />}
                  </g>
                ) : (
                  <Rest beats={tile.beats} />
                )}
                <text textAnchor="middle" fill={ink} y={height - 128} fontWeight="900" fontSize="18">
                  {name}
                </text>
              </svg>
            </button>
          )
        })}
        {notes.length > 0 && (
          <button
            className="cp-append"
            aria-pressed={!playing && selected < 0}
            title={t('Pridėti natų gale', 'Append notes')}
            aria-label={t('Pridėti natų gale', 'Append notes')}
            onClick={() => onPick(-1)}
            disabled={playing}
          >
            <Plus />
          </button>
        )}
      </div>
    </div>
  )
}
