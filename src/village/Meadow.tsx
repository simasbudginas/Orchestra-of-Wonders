import { memo, type CSSProperties } from 'react'
import './meadow.css'

type Props = { night: boolean; season: number; rain: boolean; still: boolean }

// The two trails follow the paths in the painted map. The characters face
// their direction of travel while the feet, tail and ears move independently.
function Fox() {
  return (
    <svg viewBox="0 0 96 66" className="valley-fox">
      <ellipse cx="57" cy="61" rx="33" ry="4" fill="#42172980" />
      <g stroke="#58233a" strokeWidth="2.4" strokeLinejoin="round" fill="#ed7221">
        <path className="paw far" d="M37 45v13q13 6 8-2l3-12M63 44v13q13 6 8-2l1-15" fill="#87312a" />
        <g className="fox-coat">
          <g className="fox-tail">
            <path d="M45 42C26 14 14 35 3 19Q1 56 41 52" fill="#f98322" />
            <path d="M4 23q4 5 16 6l-4 5 7 3-7 2 2 7Q5 40 4 23" fill="#fff3cd" stroke="none" />
          </g>
          <path d="M34 47Q35 28 62 34L76 32Q79 55 59 55Q36 57 34 47Z" />
          <path d="M55 42q4 10 14 10l5-16" fill="#fff4cc" stroke="none" />
          <path d="M58 31L54 11Q53 3 67 15L80 15 84 7Q87 3 87 23L93 30L81 38Q64 45 52 33Z" fill="#fe9026" />
          <path d="M62 27q9 0 14 5l14-4q-12 17-28 9l-7-4" fill="#fff6de" stroke="none" />
          <circle cx="77" cy="24" r="2.8" fill="#260d19" stroke="none" />
          <path d="M90 29h3l-2 2M59 13l1 7 4-2Z" />
          <path d="M58 36q5 7 16 6l-1 5q-10 1-19-7l-6-4-1-5z" fill="#2bb8c2" />
        </g>
        <path
          className="paw close"
          d="M34 43l-2 16q17 4 10-2l3-12M57 47l-2 13q15 3 10-2l1-10"
          fill="#cc591f"
        />
      </g>
    </svg>
  )
}

function Rabbit() {
  return (
    <svg viewBox="0 0 62 80" className="valley-hare">
      <ellipse cx="32" cy="74" rx="25" ry="4" fill="#42172978" />
      <g className="hare-hop" fill="#ffefdb" stroke="#632842" strokeLinejoin="round" strokeWidth="2.5">
        <circle cx="9" cy="56" r="7" />
        <path d="M35 41Q14 39 13 61Q12 73 37 71Q45 70 42 57L53 64Q59 62 52 55L40 44Z" />
        <path d="M28 52Q10 49 17 70L38 72Q43 66 31 65Q36 55 28 52" fill="#eac4ab" />
        <g className="hare-ears">
          <path d="M39 31Q25 -9 14 6Q10 17 33 32M37 31Q33 -1 45 3Q54 10 43 32" />
          <path d="M18 10L32 27M44 9L40 26" strokeLinecap="round" strokeWidth="4" stroke="#ed947d" />
        </g>
        <path d="M27 44Q31 52 49 52L46 58Q31 57 23 48Z" fill="#ed557e" />
        <path d="M26 41Q23 19 47 27Q68 45 44 49Q30 49 26 41Z" />
        <circle cx="45" cy="35" r="2.5" fill="#261931" />
        <path d="M53 39h4l-2 2Z" fill="#ae4e63" />
      </g>
    </svg>
  )
}

const glints = [
  [32, 84],
  [34, 79],
  [41, 80],
  [36, 85],
  [43, 86],
  [23, 53],
  [51, 15],
  [92, 10],
  [60, 68],
  [17, 9],
  [42, 37],
  [59, 39],
  [50, 60],
]
function position(x: number, y: number, delay: number): CSSProperties {
  return { left: x + '%', top: y + '%', animationDelay: -delay + 's' }
}

function Meadow({ night, season, rain, still }: Props) {
  const snow = season === 3
  const particle = snow ? 'flakes' : rain ? 'rainfall' : ['petals', 'fireflies', 'leaves'][season]
  const count = rain ? 93 : snow ? 0 : night ? 37 : 21
  return (
    <div aria-hidden className={'meadow ' + particle + (still ? ' still' : '')}>
      <div className="fox-trail">
        <Fox />
      </div>
      <div className="hare-trail">
        <Rabbit />
      </div>
      {glints.map(([x, y], i) => (
        <i key={i} style={position(x, y, i * 1.83)} />
      ))}
      {[
        [6.8, 62],
        [87.6, 9.5],
      ].map(([x, y]) => [0, 1, 2].map((n) => <span key={x + '-' + n} style={position(x, y, n * 1.6)} />))}
      {Array.from({ length: count }, (_, i) => (
        <b
          key={i}
          style={{
            ...position((i * 37.39 + 7) % 105, (i * 21.76 + 5) % 100, i * 1.47 + 0.5),
            animationDuration: (rain && !snow ? 0.79 + (i % 7) * 0.069 : 7 + (i % 9)) + 's',
          }}
        />
      ))}
    </div>
  )
}
export default memo(Meadow)
