import type { Drum } from './relay'

// The two tappable drums use the same head and shell colours as the sequencer.
export default function RelayDrum({ drum }: { drum: Drum }) {
  const snare = drum === 38
  const id = 'relay-' + drum
  return (
    <svg viewBox="0 0 120 90" aria-hidden>
      <defs>
        <linearGradient id={id + '-rim'} x2="0.9" y2="0.4">
          <stop stopColor="#fbb440" />
          <stop offset=".27" stopColor="#fff7c0" />
          <stop offset=".45" stopColor="#ffa11e" />
          <stop offset=".69" stopColor="#fff196" />
          <stop offset="1" stopColor="#df7420" />
        </linearGradient>
        <linearGradient id={id + '-shell'}>
          <stop stopColor={snare ? '#952644' : '#084e8a'} />
          <stop offset=".4" stopColor={snare ? '#ff8b89' : '#52fcff'} />
          <stop offset=".75" stopColor={snare ? '#f34353' : '#2484db'} />
          <stop offset="1" stopColor={snare ? '#a01a4a' : '#022958'} />
        </linearGradient>
        <radialGradient id={id + '-skin'} cx=".37" cy=".35" r=".7">
          <stop stopColor="#fffef0" />
          <stop offset=".7" stopColor={snare ? '#ffe5cd' : '#b0e8ff'} />
          <stop offset="1" stopColor={snare ? '#ffa28f' : '#218cc3'} />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="82" rx="45" ry="5" fill="#03011766" />
      {snare ? (
        <g transform="rotate(-8 60 45)" stroke="#782440" strokeWidth="2">
          <path d="M12 30v28a48 20 0 1 0 96 0V30" fill={'url(#' + id + '-shell)'} />
          <path d="M11 52a49 19 0 0 0 98 0v8a49 19 0 0 1-98 0Z" fill={'url(#' + id + '-rim)'} />
          <path
            d="M16 39L32 66 44 48 59 72 75 48 90 66 104 37"
            strokeWidth="3"
            stroke="#fff1bc"
            strokeLinejoin="round"
            fill="none"
          />
          <ellipse cx="60" cy="31" rx="51" ry="21" fill={'url(#' + id + '-rim)'} />
          <ellipse cx="60" cy="29" rx="45" ry="16.5" fill={'url(#' + id + '-skin)'} />
          <path d="M21 25Q48 8 89 19" fill="none" stroke="#fffdf3" strokeWidth="3" />
          {[17, 43, 75, 103].map((x, i) => (
            <circle key={x} cx={x} cy={i === 0 || i === 3 ? 41 : 50} r="3.5" fill="#ffe381" />
          ))}
        </g>
      ) : (
        <g stroke="#12234d" strokeWidth="2.4">
          <path d="M28 52L15 79M89 52L106 79" stroke="#ffc252" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="51" cy="42" rx="38" ry="37" fill={'url(#' + id + '-rim)'} />
          <path d="M52 5H70V80H51a35 37 0 1 1 1-75" fill={'url(#' + id + '-shell)'} />
          <path d="M26 18L50 20M15 42H32M24 64H45" stroke="#ffe590" strokeWidth="5" />
          <circle cx="70" cy="43" r="39" fill={'url(#' + id + '-rim)'} />
          <circle cx="70" cy="43" r="32" fill={'url(#' + id + '-skin)'} />
          <path d="M70 21l6 15 16 1-12 11 4 16-14-9-14 9 4-16-12-11 16-1Z" stroke="#2472ab" fill="#275f9d" />
        </g>
      )}
    </svg>
  )
}
