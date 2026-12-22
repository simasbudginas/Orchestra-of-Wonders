import { useEffect, useMemo, useState, type RefObject } from 'react'
import type { Work } from '../catalog/works'
import { example } from './example'
import type { Chapter } from './taleCards'

function Owl() {
  return (
    <g transform="translate(78 19)">
      <path d="M37 180 Q44 214 55 221 L68 207 Q85 230 96 207 L115 215 L126 163" fill="#663458" />
      <ellipse cx="81" cy="148" rx="65" ry="64" fill="url(#owl-copper)" stroke="#452343" />
      <ellipse cx="81" cy="158" rx="52" ry="53" fill="url(#owl-ivory)" />
      {[-24, -8, 8, 24].map((x, i) => (
        <path
          key={x}
          transform={'translate(' + (81 + x) + ' ' + (140 + Math.cos(i) * 6) + ')'}
          d="M-7 0 Q0 8 7 0 Q0 19 -7 0"
          fill="#ba744b"
          opacity=".55"
        />
      ))}
      <path d="M22 124 Q-9 141 3 202 Q34 203 48 156" fill="url(#owl-wing)" stroke="#642452" />
      <g className="owl-hand">
        <path
          d="M116 132 Q145 128 165 149 L189 127 Q195 161 173 179 Q137 189 115 151"
          fill="url(#owl-wing)"
          stroke="#552144"
          strokeLinejoin="round"
        />
        <path d="M136 151 Q162 171 182 148 Q164 181 136 151" fill="#f3a761" />
        <g transform="translate(183 138) rotate(33)">
          <path d="M0 10 V-87" stroke="#fff4b1" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 10V-13" stroke="#ca7846" strokeWidth="7" strokeLinecap="round" />
          <use href="#th-star" transform="translate(0 -87)" fill="#fff49c" stroke="#ffb540" />
        </g>
      </g>
      <g className="owl-face">
        <path
          d="M14 47 Q0 28 4 6 L36 22 Q83 -1 128 22 L157 6 Q158 32 148 50 C186 135 -26 145 14 47"
          fill="url(#owl-copper)"
          stroke="#622540"
        />
        <path d="M79 55 C29 -8 -29 97 80 119 C195 96 131 -10 79 55" fill="url(#owl-ivory)" />
        {[-1, 1].map((side) => (
          <g key={side} transform={'translate(' + (80 + side * 35) + ' 70)'}>
            <ellipse rx="23" ry="26" fill="#fffdea" />
            <g className="owl-blink">
              <circle cx="4" cy="-2" r="20" fill="#472043" />
              <circle cx="4" cy="0" r="18" fill="url(#owl-amber)" />
              <circle cx="5" cy="-4" r="14" fill="#241439" />
              <circle cx="-1" cy="-9" r="6" fill="#fff" />
              <circle cx="11" cy="2" r="3" fill="#fff" />
            </g>
            <ellipse cx={side * 10} cy="26" rx="12" ry="5" fill="#ed6f5c" opacity=".58" />
            <circle r="30" fill="none" stroke="#82363a" strokeWidth="5" />
            <circle r="29" cy="-1" fill="none" stroke="#ffce55" strokeWidth="3.5" />
          </g>
        ))}
        <path d="M75 68 Q80 63 85 68" fill="none" stroke="#db8632" strokeWidth="4" />
        <path className="owl-beak" d="M68 85 Q80 80 92 85 Q80 113 68 85" fill="#852e35" stroke="#ba5a24" />
        <path d="M68 85 Q80 69 92 85 L80 94 Z" fill="url(#owl-amber)" stroke="#a94a26" />
        <path d="M55 20 Q81 9 105 20 Q82 13 80 40 Q79 13 55 20" fill="#ffda91" />
      </g>
      <path
        d="M80 124 Q48 102 53 130 Q51 151 80 131 Q110 151 108 129 Q112 106 80 124"
        fill="#0b7080"
        stroke="#074156"
      />
      <circle cx="80" cy="128" r="9" fill="url(#owl-amber)" />
      <path
        d="M-59 212 Q20 183 80 201 Q143 183 221 212 L204 231 L80 217 L-38 231Z"
        fill="#391530"
        stroke="#ffd574"
        strokeWidth="5"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={'translate(80 0) scale(' + side + ' 1)'}>
          <path d="M0 185 Q32 159 99 170 L132 209 Q56 196 0 214 Z" fill="url(#owl-ivory)" stroke="#e6ab54" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              transform={'translate(0 ' + 6 * i + ')'}
              d="M14 187 Q47 174 93 178"
              stroke="#bf6e39"
              fill="none"
              opacity=".62"
            />
          ))}
        </g>
      ))}
    </g>
  )
}

function Songbird({ gold = false }: { gold?: boolean }) {
  return (
    <g>
      <path d="M10 19 Q52 11 67 3 L57 18 L67 25 L17 36Z" fill="#2f446c" />
      <ellipse cy="8" rx="35" ry="36" fill={gold ? '#da612e' : '#143e71'} />
      <ellipse cx="-5" cy="15" rx="26" ry="28" fill="url(#owl-ivory)" />
      <path
        className="owl-flap"
        d="M10 10 Q37 0 51 -34 Q79 31 16 28Z"
        fill={gold ? '#ffbd52' : '#59d6dc'}
        stroke="#fff5c3"
      />
      <circle cx="-14" cy="-9" r="24" fill={gold ? '#ffbc33' : '#54c1eb'} />
      <path d="M-33 -9 L-50 -2L-32 4Z" fill="#fff67e" />
      <circle cx="-20" cy="-12" r="8" fill="#201837" />
      <circle cx="-22" cy="-15" r="3" fill="white" />
    </g>
  )
}
function MusicScene({ id }: { id: Chapter }) {
  if (id === 'spring' || id === 'joy')
    return (
      <g>
        {Array.from({ length: id === 'spring' ? 2 : 3 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (398 + i * 75) +
              ' ' +
              (i === 1 ? 116 : 165) +
              ') scale(' +
              (i === 0 ? -1 : 1) +
              ' 1)'
            }
          >
            <g className="owl-soar" style={{ animationDelay: -i * 0.52 + 's' }}>
              <Songbird gold={i === 1} />
            </g>
          </g>
        ))}
      </g>
    )
  if (id === 'bells')
    return (
      <g transform="translate(465 121)">
        {[-1, 1].map((side) => (
          <g key={side} transform={'translate(' + side * 49 + ' 0) rotate(' + -side * 27 + ')'}>
            <g className="owl-jingle">
              <ellipse rx="11" ry="15" cy="-49" stroke="#ffb751" strokeWidth="8" fill="none" />
              <circle cy="39" r="13" fill="#ef8522" stroke="#892d25" strokeWidth="3" />
              <path
                d="M-50 30 Q-32 19 -32 -11 A32 32 0 0 1 32 -11 Q32 19 50 30Z"
                fill="url(#owl-amber)"
                stroke="#ad4925"
                strokeWidth="3"
              />
              <rect
                x="-55"
                y="26"
                width="110"
                height="14"
                rx="7"
                fill="#ffc859"
                stroke="#ae5725"
                strokeWidth="3"
              />
              <path d="M-22 -13 Q-20 -26 -12 -27" stroke="white" strokeWidth="7" strokeLinecap="round" />
            </g>
          </g>
        ))}
        <path
          d="M0 -46 Q-76 -96 -54 -43 L-33 -34 L-44 4 L1 -32 L42 5 L31 -34 L55 -45 Q66 -94 0 -46"
          fill="#de3557"
          stroke="#9d1c48"
          strokeWidth="3"
        />
        <circle cy="-44" r="16" fill="#ff6372" />
      </g>
    )
  if (id === 'birthday' || id === 'wish') {
    const cake = id === 'birthday'
    return (
      <g transform="translate(467 142)">
        <g className="owl-soar">
          <ellipse rx="122" ry="20" cy="47" fill="#fff3cf" stroke="#dfa955" strokeWidth="5" />
          <path
            d={
              cake
                ? 'M-92 35 V-38 Q0 -71 92 -38 V35 Q0 71 -92 35'
                : 'M-88 38 Q-78 -108 0 -82 Q78 -108 88 38 Q0 70 -88 38'
            }
            fill={cake ? '#e96772' : '#763925'}
            stroke="#6b3036"
            strokeWidth="3"
          />
          <path
            d={
              cake
                ? 'M-93 -39 Q-90 -64 0 -63 Q90 -64 93 -39 V1 Q78 22 64 -4 Q53 -10 39 15 Q20 38 6 8 Q0 -3 -20 11 Q-43 45 -59 5 Q-72 -15 -92 1Z'
                : 'M-73 -29 Q-55 -99 0 -86 Q52 -95 71 -36 Q68 16 44 -16 Q23 -44 8 -8 Q-12 26 -20 -6 Q-21 -31 -43 -18 Q-72 1 -73 -29'
            }
            fill="url(#owl-ivory)"
          />
          {cake ? (
            [-1, 0, 1].map((i) => (
              <g transform={'translate(' + i * 50 + ' ' + (i === 0 ? -10 : 0) + ')'} key={i}>
                <rect x="-7" y="-89" width="14" height="50" rx="4" fill="#329bb3" />
                <path
                  className="owl-glint"
                  d="M0 -89 Q-22 -96 3 -122 Q18 -94 0 -89"
                  fill="#ffcf31"
                  stroke="#fff9d8"
                  strokeWidth="3"
                />
              </g>
            ))
          ) : (
            <>
              <path
                d="M0 -75 Q-10 -119 -66 -109 Q-57 -72 0 -75 Q64 -74 72 -108 Q23 -121 0 -75"
                fill="#44a567"
              />
              {[-17, 0, 17].map((x) => (
                <circle key={x} cx={x} cy={x ? -78 : -90} r="12" fill="#db3252" />
              ))}
            </>
          )}
        </g>
      </g>
    )
  }
  if (id === 'cancan')
    return (
      <g transform="translate(473 145)">
        {[-1, 1].map((side) => (
          <g transform={'translate(' + side * 55 + ' 0) scale(' + side + ' 1)'} key={side}>
            <g className="owl-kick" style={{ animationDelay: side === 1 ? '-.43s' : '0s' }}>
              <path d="M-16 -65 L16 -65 L17 2 L-12 2Z" fill="url(#owl-ivory)" />
              <path
                d="M-20 -16 L23 -16 L26 0 Q28 14 60 7 Q86 18 62 32 L0 33 L-1 44 L-19 44Z"
                fill="#d53e65"
                stroke="#671737"
                strokeWidth="5"
              />
              <path d="M-18 -9H22 M-12 23H63" stroke="#ffcd73" strokeWidth="5" />
              <path
                d="M-30 -64 Q-10 -48 2 -61 Q19 -41 34 -59 L23 -96 L-22 -96Z"
                fill="#ed6796"
                stroke="#ffdc9a"
                strokeWidth="4"
              />
            </g>
          </g>
        ))}
      </g>
    )
  if (id === 'night')
    return (
      <g className="owl-soar">
        <path d="M483 32 A81 81 0 1 0 550 157 A95 95 0 0 1 483 32" fill="url(#owl-amber)" stroke="#fffabd" />
        <use href="#th-star" fill="#fff8b6" transform="translate(531 85) scale(2.3)" className="owl-glint" />
      </g>
    )
  if (id === 'king')
    return (
      <g transform="translate(368 142) rotate(-17)">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={'translate(' + i * 45 + ' ' + (i % 2 === 0 ? 36 : -10) + ') rotate(70)'}>
            <g className="owl-step" style={{ animationDelay: i * 0.31 + 's' }}>
              <path
                d="M-7 20 Q-12 11 -16 -2 Q-18 -14 -5 -18 Q11 -24 15 -13 Q13 -4 11 0 Q8 2 9 16 Q8 27 -7 20"
                fill="#ffe189"
              />
              {[-1, 0, 1].map((n) => (
                <circle key={n} cx={n * 12} cy={-23 + n * 3} r={5} fill="#fff4c4" />
              ))}
            </g>
          </g>
        ))}
      </g>
    )
  if (id === 'tell')
    return (
      <g transform="translate(480 130) scale(-1 1)">
        <g className="owl-gallop">
          <path d="M54 -11 Q98 -16 104 17 L120 19 Q106 47 86 31 L61 10" fill="#61354c" />
          {[-1, 1].map((side) => (
            <g key={side} transform={'translate(' + side * 33 + ' 13) scale(' + side + ' 1)'}>
              {[0, 1].map((i) => (
                <g key={i} className="owl-leg" style={{ animationDelay: -i * 0.16 + 's' }}>
                  <path
                    d="M0 -12 Q-20 -18 -14 22 L9 58 L20 58 L4 19 L12 0"
                    fill={i ? '#dd9250' : '#a65938'}
                  />
                  <path d="M10 54 L24 57 L23 65 L11 62" fill="#552838" />
                </g>
              ))}
            </g>
          ))}
          <path
            d="M-60 -12 Q-24 -24 41 -18 Q83 -15 61 14 Q27 39 -42 29 Q-72 26 -68 -5 L-73 -31 Q-117 -9 -105 -46 L-76 -78 L-70 -92 L-62 -76 Q-38 -79 -34 -10"
            fill="#df9553"
            stroke="#833f35"
          />
          <path d="M-70 -78 Q-38 -101 -19 -44 L-12 -30 L-41 -45L-55 -62" fill="#5b3246" />
          <circle cx="-78" cy="-56" r="6" fill="#221426" />
          <circle cx="-80" cy="-58" r="2" fill="#fff" />
          <path d="M-28 -20L-23 4Q1 12 27 3L31 -20" fill="#18879b" stroke="#ffe997" strokeWidth="4" />
        </g>
      </g>
    )
  return (
    <g transform="translate(364 98)">
      <rect x="-12" y="12" width="216" height="90" rx="16" fill="#854038" stroke="#ffde6e" strokeWidth="4" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={'translate(' + i * 32 + ' 0)'}>
          <g className="owl-key" style={{ animationDelay: i * 0.22 + 's' }}>
            <rect y="27" width="30" height="62" rx="4" fill="url(#owl-ivory)" />
            <circle cx="15" cy="0" r="10" fill="#fff4ba" />
            <rect x="3" y="15" width="24" height="6" rx="3" fill="#d0edff" />
          </g>
        </g>
      ))}
    </g>
  )
}

export default function Theatre({
  id,
  playing,
  music,
  reduced,
  scenes,
  score,
  index,
}: {
  id?: Chapter
  scenes?: string[]
  score?: { work: Work; audio: RefObject<HTMLAudioElement | null>; start: number }
  playing: boolean
  music: boolean
  reduced: boolean
  index: number
}) {
  return (
    <svg
      className={
        'tale-show' + (playing ? ' playing' : '') + (music ? ' music' : '') + (reduced ? ' still' : '')
      }
      viewBox="0 0 620 250"
      aria-hidden
    >
      <defs>
        <linearGradient id="owl-copper" x2="0" y2="1">
          <stop stopColor="#fba863" />
          <stop offset=".48" stopColor="#b65436" />
          <stop offset="1" stopColor="#6d2342" />
        </linearGradient>
        <linearGradient id="owl-ivory" x2="0" y2="1">
          <stop stopColor="#fffbe0" />
          <stop offset="1" stopColor="#ffd180" />
        </linearGradient>
        <linearGradient id="owl-amber" x2="0" y2="1">
          <stop stopColor="#fff993" />
          <stop offset="1" stopColor="#f0881d" />
        </linearGradient>
        <linearGradient id="owl-wing" x2="0" y2="1">
          <stop stopColor="#ca6a44" />
          <stop offset="1" stopColor="#70334c" />
        </linearGradient>
        <path id="th-star" d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" />
      </defs>
      <Owl />
      <g key={index} className="owl-reveal">
        {scenes ? (
          <g transform="translate(446 126)">
            <circle r="88" fill="#381e56ba" stroke="url(#owl-ivory)" strokeWidth="4" />
            <circle r="80" fill="none" stroke="#ffe8aa" strokeDasharray="3 8" strokeWidth="3" />
            <text className="owl-jingle" fontSize="95" textAnchor="middle" y="30">
              {index === 4 ? '❔' : scenes[Math.min(index, 2)]}
            </text>
          </g>
        ) : score ? (
          <Melody {...score} {...{ music, playing, reduced }} />
        ) : (
          id && <MusicScene id={id} />
        )}
      </g>
      {Array.from({ length: score ? 0 : music ? 10 : 4 }, (_, i) => (
        <g
          key={i}
          transform={'translate(' + (321 + ((i * 113) % 252)) + ' ' + (117 + ((i * 83) % 114)) + ')'}
        >
          <g className="owl-float" style={{ animationDelay: -i * 0.69 + 's' }}>
            {i % 2 === 0 ? (
              <use href="#th-star" fill="#fff9af" />
            ) : (
              <path
                d="M0 0V-29 l19 -4 V-10 a8 6 -20 1 0 4 4 V-41 L-4 -35 V-5 a8 6 -20 1 0 4 5"
                fill="#fff8b4"
              />
            )}
          </g>
        </g>
      ))}
    </svg>
  )
}

// Follow the same sample clock as the voice player, even after a pause or seek.
function Melody({
  work,
  audio,
  start,
  music,
  playing,
  reduced,
}: {
  work: Work
  audio: RefObject<HTMLAudioElement | null>
  start: number
  music: boolean
  playing: boolean
  reduced: boolean
}) {
  const notes = useMemo(() => example(work, false), [work])
  const [position, highlight] = useState({ active: -1, offset: 0 })
  useEffect(() => {
    if (!music || !playing || reduced) return
    let frame = 0
    function tick() {
      const time = audio.current!.currentTime - start
      let current = -1
      while (current + 1 < notes.length && notes[current + 1].time <= time) current++
      const resting = current >= 0 && notes[current].time + notes[current].duration <= time
      const offset = Math.floor(Math.max(current, 0) / 8) * 8
      const active = resting ? -1 : current
      highlight((old) => (old.active === active && old.offset === offset ? old : { active, offset }))
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [music, playing, audio, notes, start, reduced])
  const { active, offset } = position
  const pitches = notes.map((n) => n.pitch)
  const low = Math.min(...pitches)
  const span = Math.max(5, Math.max(...pitches) - low)
  return (
    <g transform="translate(311 50)">
      <rect width="281" height="151" rx="34" fill="#230d47c9" stroke="url(#owl-copper)" strokeWidth="4" />
      {notes.slice(offset, offset + 8).map(({ pitch }, i) => {
        const lit = offset + i === active
        return (
          <g
            key={i}
            transform={'translate(' + (24 + i * 33) + ' ' + (121 - (67 * (pitch - low)) / span) + ')'}
          >
            {lit && <circle r="16" fill="#fc8d36" stroke="#fff1aa" strokeWidth="3" />}
            <ellipse rx="12" ry="9" transform="rotate(-20)" fill={lit ? '#401344' : 'url(#owl-ivory)'} />
            <path d="M10 0 V-33" stroke={lit ? '#fff' : '#ffdf88'} strokeWidth="5" strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}
