import { memo, useId, type CSSProperties } from 'react'
import { playingPose, type Pose } from './PlayingPose'
import './artist.css'

type Props = {
  animal: number
  dress: boolean
  color: string
  instrument: number
  action: 'idle' | 'walk' | 'play' | 'wave'
  reduced?: boolean
  portrait?: boolean
}

// The first five portraits share the ordering of the original cottage soloists.
const coats = [
  ['#ffd286', '#e97830', '#8c381f'],
  ['#fff8e4', '#f8dec8', '#b28277'],
  ['#edb681', '#ba704f', '#67352b'],
  ['#e7d6c9', '#ad9088', '#695265'],
  ['#f0d7b1', '#b87d57', '#693740'],
  ['#e0e1e9', '#8996b6', '#3c425f'],
  ['#ffedb2', '#e1a15e', '#8d4737'],
  ['#ffdb98', '#d68b53', '#974335'],
  ['#ffc585', '#c75a37', '#712943'],
]
const ink = '#442036'
const cream = '#fff2d6'
const trims = {
  milk: ['#fffff8', '#fff0d4', '#cfa38b'],
  blush: ['#ffcead', '#f38a8b', '#b44866'],
  shoe: ['#874762', '#482439', '#201930'],
  medal: ['#ffce57', '#ffffb6', '#d8872b', '#ffe096', '#86371b'],
  brass: ['#9e4620', '#ffcf4f', '#fffab7', '#f7a523', '#863719', '#ffc748'],
  steel: ['#5c5268', '#bcecff', '#fffff8', '#847e98', '#304458', '#f4e3cc'],
  maple: ['#ffdf8a', '#de7131', '#892d16', '#591527'],
  ebony: ['#62536a', '#302235', '#170e21'],
}
type Paint = {
  [name in keyof typeof trims | 'cloth' | 'fur' | 'light' | 'shadow' | 'grain' | 'cheek']: string
}
function Materials({ id, fur, color }: { id: string; fur: string[]; color: string }) {
  const gradients = { ...trims, fur }
  return (
    <defs>
      {Object.entries(gradients).map(([key, stops]) => {
        const colors = stops.map((stopColor, i) => (
          <stop key={i} offset={i / (stops.length - 1)} stopColor={stopColor} />
        ))
        return ['brass', 'medal', 'steel', 'ebony'].includes(key) ? (
          <linearGradient key={key} id={id + key} x2="95%" y2="25%">
            {colors}
          </linearGradient>
        ) : (
          <radialGradient key={key} id={id + key} cx="35%" cy="21%" r="80%">
            {colors}
          </radialGradient>
        )
      })}
      <radialGradient id={id + 'cloth'} cx="32%" cy="24%" r="85%">
        <stop stopColor={color} />
        <stop offset=".5" stopColor={color} />
        <stop offset="1" stopColor="#2e152d" />
      </radialGradient>
      <radialGradient id={id + 'light'} cx="32%" cy="17%" r="70%">
        <stop stopColor="#fff8d5" stopOpacity=".5" />
        <stop offset="1" stopColor="#fff8d5" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 'cheek'}>
        <stop stopColor="#ff737f" stopOpacity=".82" />
        <stop offset="1" stopColor="#ff7280" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 'shadow'}>
        <stop stopColor="#241227" stopOpacity=".78" />
        <stop offset="1" stopColor="#200f20" stopOpacity="0" />
      </radialGradient>
      <pattern id={id + 'grain'} width="5.6" height="4.3" patternUnits="userSpaceOnUse">
        <path stroke="#532236" strokeOpacity=".13" strokeWidth=".55" d="M.8 .5l-.5 1M4 3l.7 .6M2 3l.55-.45" />
        <path stroke="#fffacc" strokeOpacity=".27" strokeWidth=".56" d="M1 3l.3 .5M3 1l.85 .1M5 .8l.45 .9" />
      </pattern>
    </defs>
  )
}

type Detail = { n: number; p: Paint; dress: boolean }
const sides = [1, -1]
const mirror = (s: number) => (s === 1 ? undefined : 'translate(200) scale(-1 1)')
function Tail({ n, p }: Detail) {
  if (n === 4) return null
  let d
  switch (n) {
    case 0:
      d = 'M84 153Q62 173 35 159Q11 144 25 110C39 132 64 116 73 148Z'
      break
    case 1:
    case 2:
    case 7:
      d = 'M80 162C56 178 47 142 69 141Q84 143 80 162Z'
      break
    case 8:
      d =
        'M95 147C70 170 61 134 72 106C92 53 24 48 13 83C5 111 42 119 45 98C49 114 23 125 35 148C47 176 85 168 95 147Z'
      break
    case 5:
      d = 'M88 155 C43 178 47 164 30 134 Q20 109 40 122 C56 132 44 168 84 146Z'
      break
    case 6:
      d = 'M84 153C52 177 22 141 39 126C51 119 49 150 78 144Z'
      break
    default:
      return (
        <path
          transform="translate(0 1)"
          className="toy-tail"
          d="M77 149C28 176 13 130 33 126C51 122 42 139 33 133"
          fill="none"
          stroke="#dc8b80"
          strokeWidth="4"
        />
      )
  }
  return (
    <g className="toy-tail">
      <path d={d} fill={n === 1 || n === 7 ? p.milk : p.fur} />
      <path d={d} fill={p.grain} />
      {n === 0 && (
        <path
          d="M25 110Q11 144 35 159Q28 149 40 151L35 138L47 135L45 128L57 125Q34 123 25 110"
          fill={p.milk}
        />
      )}
      {n === 5 && <path d="M30 134Q20 109 40 122L48 132Z M34 142L49 138L53 148L41 153Z" fill="#404364" />}
      {n === 8 && (
        <path
          d="M43 101C57 81 30 80 34 95C26 89 27 79 42 75C37 72 34 74 31 73C77 60 63 102 56 119Q49 145 65 152Q30 141 48 113Q52 93 43 101"
          fill={p.light}
        />
      )}
    </g>
  )
}

function Ears({ n, p }: Detail) {
  return sides.map((s) => (
    <g key={s} transform={mirror(s)}>
      <g className="toy-ear" style={{ animationDelay: s === 1 ? '-.8s' : '-3.1s' }}>
        {n === 1 ? (
          <>
            <path d="M70 56C26 -6 70 -19 83 44Z" fill={p.fur} />
            <path d="M72 48Q51 17 61 10Q71 5 78 44Z" fill={p.blush} />
          </>
        ) : n === 2 || n === 3 ? (
          <>
            <circle cx="66" cy={n === 3 ? 44 : 49} r={n === 3 ? 26 : 18} fill={p.fur} />
            <circle cx="66" cy={n === 3 ? 44 : 49} r={n === 3 ? 19 : 12} fill={p.blush} />
            <path d="M55 48Q55 34 67 34" fill="none" stroke="#ffe2c8" strokeWidth="2" opacity=".64" />
          </>
        ) : n === 6 ? (
          <>
            <path d="M71 48C37 40 28 99 53 104Q75 108 71 48" fill="#753931" />
            <path d="M61 49Q41 55 42 86Q49 76 48 84Q53 64 61 62Z" fill={p.light} />
          </>
        ) : n === 7 ? (
          <>
            <path d="M75 65Q41 60 42 27Q71 28 80 54" fill={p.fur} />
            <path d="M73 58Q48 53 48 34Q66 40 73 58" fill={p.blush} />
          </>
        ) : n === 4 ? (
          <path d="M61 66Q57 54 54 33Q66 47 83 46" fill={p.fur} />
        ) : (
          <>
            <path
              d={n === 8 ? 'M56 64Q47 42 64 18L63 28L70 20Q66 34 82 45Z' : 'M56 69Q46 18 58 22Q78 29 89 46Z'}
              fill={p.fur}
            />
            <path d="M60 59Q53 33 61 33Q72 37 77 48Z" fill={p.blush} />
          </>
        )}
      </g>
    </g>
  ))
}

function Ribbon({ p, dress, small = false }: Pick<Detail, 'p' | 'dress'> & { small?: boolean }) {
  return (
    <g>
      {sides.map((s) => (
        <g key={s} transform={'scale(' + s + ' 1)'}>
          {dress && !small && <path d="M-1 0L-8 21L-10 15L-15 17L-8 -2" fill={p.cloth} />}
          <path
            d="M0 -2Q-22 -19 -18 -4C-22 12 -16 11 0 4Z"
            fill={p.cloth}
            stroke="#492235"
            strokeOpacity=".52"
            strokeWidth="1.3"
          />
          <path d="M-4 -1Q-19 -13 -17 -3Q-12 -6 -4 -1" fill="#fff6d8" opacity=".58" />
          <path d="M-10 2L-2 0L-3 3" fill="#461631" opacity=".4" />
        </g>
      ))}
      <circle r="5.6" fill={p.medal} />
      <circle r="3.3" fill={p.milk} />
    </g>
  )
}
const head =
  'M58 67Q66 34 97 38L93 34Q103 34 109 40Q116 40 119 37L119 42Q137 47 142 69L146 77L143 78C158 121 48 123 55 82L52 83Q56 74 58 67Z'
function Face(detail: Detail) {
  const { n, p, dress } = detail
  const owl = n === 4
  const long = n === 0 || n === 6 || n === 7
  return (
    <g className="toy-nod">
      <Ears {...detail} />
      <path d={head} fill={p.fur} />
      {owl ? (
        <path d="M102 57C66 28 36 96 87 108L103 113C152 105 156 47 123 49Q108 49 102 57" fill={p.milk} />
      ) : n === 0 || n === 8 || n === 7 ? (
        <path
          d="M56 75Q84 75 96 88L103 85Q111 86 119 81Q136 74 145 75L143 78C158 121 48 123 55 82L52 83Z"
          fill={p.milk}
        />
      ) : n === 6 ? (
        <path d="M77 47C42 58 59 101 81 89C99 79 99 39 77 47" fill="#894331" />
      ) : n === 5 ? (
        <path
          d="M66 51Q73 48 80 45L85 59ZM87 40L103 38L97 57ZM112 40L126 47L114 58ZM56 72L70 77L55 82ZM144 73L134 76L144 79Z"
          fill="#424365"
          opacity=".72"
        />
      ) : null}
      {n === 7 && (
        <path
          d="M73 57l3 3M85 50l2 3M95 45l2 4M117 47l-2 3M126 53l-2 3M133 60l-3 2"
          stroke="#fff1d0"
          strokeWidth="4"
        />
      )}
      {!owl && <ellipse cx="104" cy="93" rx={long ? 21 : 17} ry={long ? 14 : 12} fill={p.milk} />}
      <path d={head} fill={p.grain} />
      <path d="M74 48Q92 38 116 46" fill="none" stroke="#ffe9b7" opacity=".25" strokeWidth="3" />
      {sides.map((s) => (
        <g
          key={s}
          transform={`translate(${s === 1 ? 83 : 124} ${owl ? 74 : 75}) scale(${s * (owl ? 1.48 : 1)} ${owl ? 1.48 : 1})`}
        >
          <ellipse cx="-8" cy={owl ? 10 : 14} rx="13" ry="7" fill={p.cheek} />
          <path d="M-13 12l1 2M-9 13l1 2M-5 12l1 2" stroke="#ffedd0" opacity=".9" />
          {!owl && <path d="M-7 -13Q-4 -16 0 -15" fill="none" stroke={ink} strokeWidth="1.7" opacity=".68" />}
          {owl && <circle r="11.5" fill={p.medal} />}
          <g className="toy-eye">
            <ellipse rx="7.4" ry="9" fill="#fff3dc" />
            <ellipse cy="-.6" rx="6.8" ry="8.6" fill="#351e29" />
            <path d="M-5 1Q0 6 6 0Q0 12 -5 1" fill={n === 5 ? '#90dbcd' : '#e2a56d'} />
            <ellipse cy="-1" rx="5.4" ry="6" fill="#1d1322" />
            <circle cx={-2 * s} cy="-4" r="2.55" fill="#fff" />
            <circle cx={3 * s} cy=".4" r="1.15" fill="#fff6cd" />
            {dress && (
              <path d="M-4 -4Q-7 -4 -9 -7M-2 -6Q-5 -7 -6 -9" fill="none" strokeWidth="1.6" stroke={ink} />
            )}
          </g>
          {(n === 5 || n === 3) && <path d="M-8 17l-26 -4M-8 19l-24 4" stroke={ink} opacity=".68" />}
        </g>
      ))}
      {owl ? (
        <path d="M94 90Q104 79 113 90L104 100Z" fill={p.medal} stroke="#c07540" />
      ) : (
        <g transform="translate(104 89)">
          <path d="M-8 7Q-5 11 0 7Q4 11 8 6M0 7V0" fill="none" stroke={ink} strokeWidth="1.65" />
          <path d="M-7 0C-12 -8 12 -8 7 0Q0 9 -7 0" fill={n === 1 || n === 3 || n === 5 ? p.blush : p.shoe} />
          <ellipse cx="-2" cy="-3" rx="3" ry="1.2" fill="#fff2db" opacity=".65" />
        </g>
      )}
      {dress && (
        <g transform="translate(74 48) rotate(-23)">
          <Ribbon {...detail} />
        </g>
      )}
    </g>
  )
}

function Suit(detail: Detail) {
  const { p, dress } = detail
  const skirt = 'M82 124Q77 142 57 161Q98 180 144 161Q121 141 119 124Z'
  const coat = 'M99 143L89 161L69 158Q77 138 70 115Q94 98 129 114Q124 143 132 158L109 161Z'
  return dress ? (
    <g>
      <path d="M74 110Q99 103 126 110L120 136H79Z" fill={p.cloth} />
      <path
        d="M58 156L54 164 Q61 173 68 170Q74 177 81 174Q90 181 98 177Q108 181 117 174Q127 178 133 170Q140 172 147 165L143 155"
        fill={p.milk}
      />
      <path d={skirt} fill={p.cloth} />
      <path
        d="M80 139L63 159L74 166L87 139L81 168L91 170L95 140L94 171L105 171L102 139L115 169L122 167L111 139L134 164L140 160L118 138"
        fill={p.light}
      />
      <path d={skirt} fill={p.grain} />
      <path d="M61 159Q97 175 139 159" fill="none" stroke={cream} strokeWidth="3.4" strokeDasharray=".1 5" />
      <path d="M67 154Q99 167 133 154" fill="none" stroke="#ffe492" strokeWidth="1.5" />
      <path d="M80 130Q100 135 120 130L122 136Q101 140 77 136Z" fill={p.medal} />
      <path d="M80 110Q85 128 101 118Q115 129 123 109" fill={p.milk} />
      <circle cx="101" cy="119" r="5" fill={p.medal} />
      <path
        d="M88 149l3 -4l1 5l5 2l-5 1l-2 5l-2 -5l-5 -2Z M114 144l2 4l4 2l-4 1l-2 4l-1 -4l-4 -1l4 -2"
        fill="#fff0b8"
      />
    </g>
  ) : (
    <g>
      <path d={coat} fill={p.cloth} />
      <path d={coat} fill={p.grain} />
      <path d="M84 108L100 149L119 108" fill={p.milk} />
      <path d="M84 108L76 125L86 127L81 130L100 148M119 108L125 124L117 126L121 130L100 148" fill={p.shoe} />
      <path d="M75 150L89 153M111 153L125 150" stroke="#fdd790" strokeWidth="2" />
      <circle cx="100" cy="130" r="2.25" fill={p.medal} />
      <circle cx="100" cy="139" r="2.25" fill={p.medal} />
      <g transform="translate(102 115) scale(.8)">
        <Ribbon {...detail} small />
      </g>
    </g>
  )
}

// Project the wrist offset onto the curved sleeve. Its start stays at the
// shoulder. Short, folded arms share the displacement with the wrist joint.
function sleeve(x: number, y: number, shoulder: number) {
  const dx = x - shoulder
  const dy = y - 118
  const lengthSquared = Math.max(dx * dx + dy * dy, 18 * 18)
  return {
    transformOrigin: shoulder + 'px 118px',
    '--reach-x': dx / lengthSquared,
    '--reach-y': dy / lengthSquared,
  } as CSSProperties
}

function Artist({ animal: n, color, dress, instrument, action, portrait, reduced }: Props) {
  const id = 'artist' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  // Every player owns a palette, including when a second picker renders
  // the same musician alongside a live performance.
  const p = Object.fromEntries(
    [...Object.keys(trims), 'cloth', 'fur', 'light', 'shadow', 'grain', 'cheek'].map((key) => [
      key,
      'url(#' + id + key + ')',
    ]),
  ) as Paint
  const detail = { n, dress, p }
  const play = action === 'play' && !portrait
  const pose: Pose = play
    ? playingPose(instrument, p)
    : action === 'wave'
      ? { left: [60, 87], right: [132, 144] }
      : { left: [62, 143], right: [137, 144] }
  const points = [pose.left, pose.right]
  const limb = (i: number) => [i ? 'toy-right' : 'toy-left', pose.motion?.[i] ?? ''].join(' ')
  const animated = !reduced && !portrait
  const beat = play ? 'var(--beat,.56s)' : action === 'walk' ? '.37s' : '1.85s'
  const style = { '--toy-time': beat, '--toy-delay': -0.37 * n + 's' } as CSSProperties
  return (
    <svg
      viewBox={portrait ? (n === 1 ? '31 -1 138 138' : '42 15 116 116') : '0 0 200 200'}
      aria-hidden="true"
      focusable="false"
      className={
        'toy-artist toy-' + action + (animated ? ' toy-live' : '') + (portrait ? ' toy-portrait' : '')
      }
      width="100%"
      height="100%"
      style={style}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Materials id={id} fur={coats[n] ?? coats[0]} color={color} />
      {!portrait && (
        <>
          <ellipse cx="102" cy="189" rx={play ? 80 : 60} ry="11" fill={p.shadow} />
          <Tail {...detail} />
          {sides.map((s) => (
            <g key={s} transform={mirror(s)}>
              <g
                className={
                  'toy-foot ' +
                  (s === 1 ? 'toy-left' : 'toy-right') +
                  (play && instrument === 24 && s === 1 ? ' toy-pedal' : '')
                }
              >
                <rect x="81" y="146" width="16" height="38" rx="7" fill={dress ? p.milk : p.shoe} />
                <path d="M80 176Q88 173 95 176L98 186Q94 193 73 190C64 190 67 179 80 176" fill={p.shoe} />
                <path d="M69 188Q79 192 96 188" stroke="#c58149" strokeWidth="2" fill="none" />
                <path d="M73 183Q77 179 82 180" stroke="#fbb489" strokeWidth="1.5" fill="none" />
                {dress && <circle cx="85" cy="178" r="3.1" fill={p.medal} />}
              </g>
            </g>
          ))}
        </>
      )}
      <g className="toy-breathe">
        <g className="toy-accent">
          <Suit {...detail} />
          <Face {...detail} />
          {points.map(([x, y], i) => {
            const start = i ? 122 : 77
            const path = `M${start} 118Q${i ? 139 : 62} ${Math.max(y, 125) + 6} ${x} ${y}`
            return (
              <g key={i}>
                <g className={'toy-arm ' + limb(i)} style={play ? sleeve(x, y, start) : undefined}>
                  <path d={path} fill="none" stroke={p.fur} strokeWidth="12" />
                  <path
                    d={path}
                    pathLength={100}
                    fill="none"
                    stroke={p.cloth}
                    strokeWidth="15"
                    strokeDasharray={dress ? '24 100' : '68 100'}
                  />
                </g>
                <ellipse cx={start} cy="119" rx={dress ? 11 : 9} ry={dress ? 11 : 9} fill={p.cloth} />
                <ellipse cx={start} cy="119" rx={dress ? 11 : 9} ry={dress ? 11 : 9} fill={p.light} />
                {dress && (
                  <path
                    d={`M${start - 8} 121q8 8 16 0`}
                    fill="none"
                    stroke="#ffe59e"
                    strokeWidth="1.5"
                    strokeDasharray=".6 2.8"
                  />
                )}
              </g>
            )
          })}
        </g>
      </g>
      {pose.art}
      {!portrait &&
        points.map(([x, y], i) => (
          <g
            key={i}
            className={'toy-hand ' + limb(i)}
            style={play ? { transformOrigin: `${x}px ${y}px` } : undefined}
          >
            {i ? pose.rightTool : pose.leftTool}
            <ellipse cx={x} cy={y + 2} rx="8.3" ry="7.6" fill="#421f36" opacity=".5" />
            <ellipse cx={x} cy={y} rx="8.1" ry="7.4" fill={p.fur} />
            <circle cx={x + (i ? -4 : 4)} cy={y - 4} r="3.6" fill={p.fur} />
            <path d={`M${x - 4} ${y + 1}l1 3m2 -2l1 3`} stroke="#674338" opacity=".52" />
          </g>
        ))}
    </svg>
  )
}

export default memo(Artist)
