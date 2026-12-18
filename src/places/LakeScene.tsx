import { memo } from 'react'
import { Star } from 'lucide-react'
import { asset } from '../assets'
import { useGame } from '../ui'
import { crossings } from './crossing'

export const LakeWater = memo(function LakeWater() {
  const { s } = useGame()
  return (
    <div className="lk-water" aria-hidden>
      <div
        className="lk-reflection"
        style={{ backgroundImage: 'url(' + asset('/worlds/night.webp') + ')' }}
      />
      <div className="lk-waves">
        {s.effects &&
          Array.from({ length: 59 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 17.366) % 100) + '%',
                top: ((i * 33.79) % 98) + '%',
                width: 1 + (i % 6) + '%',
                animationDelay: -i * 0.76 + 's',
              }}
            />
          ))}
      </div>
    </div>
  )
})

function Skiff() {
  return (
    <svg viewBox="0 0 220 166" aria-hidden>
      <defs>
        <linearGradient id="lk-hull" x2="0" y2="1">
          <stop stopColor="#f89046" />
          <stop offset=".31" stopColor="#bc481a" />
          <stop offset=".91" stopColor="#552034" />
        </linearGradient>
        <linearGradient id="lk-fur" x2=".15" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".7" stopColor="#f9e3ca" />
          <stop offset="1" stopColor="#d0979f" />
        </linearGradient>
        <radialGradient id="lk-light">
          <stop stopColor="#fffad0" />
          <stop offset=".32" stopColor="#ffdc64" stopOpacity=".78" />
          <stop offset="1" stopColor="#ffcf4c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round" stroke="#482044">
        <path d="M22 104Q100 88 196 102L162 127H34Z" fill="#6c2836" />
        <path d="M184 106V54q0-13-19-9" stroke="#e9b55b" fill="none" strokeWidth="5" />
        <path d="M164 45V62" stroke="#663050" strokeWidth="3" />
        <g className="lk-lantern">
          <circle cx="164" cy="73" r="44" stroke="none" fill="url(#lk-light)" />
          <path d="M151 64L164 52 177 64 172 88H156Z" fill="#a34a24" strokeWidth="3" />
          <path d="M155 65H173L170 84H158Z" fill="#fff9ba" stroke="#ffd04c" strokeWidth="2" />
          <path d="M164 64V84" stroke="#e9aa4d" />
        </g>
        <path d="M57 124Q48 81 85 77Q118 77 113 124" fill="#1ea4ad" strokeWidth="4" />
        <path d="M86 89V113" stroke="#fddc91" strokeWidth="5" />
        <path d="M69 82C38 91 45 102 26 94L30 83 21 75C45 91 42 65 70 70" fill="#fc6b49" strokeWidth="3" />
        <path d="M62 75Q81 85 109 75L112 84Q86 96 62 85Z" fill="#f45338" strokeWidth="3" />
        <g className="lk-skipper">
          <path d="M66 51C9 14 33 -20 73 38Q75 -7 93 6Q106 12 89 41" fill="url(#lk-fur)" strokeWidth="3" />
          <path
            d="M64 42Q28 14 42 14Q50 12 71 42M80 40Q79 5 90 12Q96 17 85 40"
            fill="#ee9798"
            stroke="none"
          />
          <path
            d="M55 48Q71 29 104 39Q121 44 121 58Q135 85 91 84Q47 85 49 63Q48 54 55 48"
            fill="url(#lk-fur)"
            strokeWidth="3"
          />
          <ellipse cx="70" cy="69" rx="8" ry="4" fill="#f68d9a" stroke="none" />
          <ellipse cx="86" cy="58" rx="6" ry="7" fill="#281534" />
          <ellipse cx="112" cy="58" rx="4" ry="6" fill="#281534" />
          <g fill="#fff" stroke="none">
            <circle cx="87" cy="55" r="2" />
            <circle cx="113" cy="56" r="1.7" />
          </g>
          <path d="M96 68q2 6 6 0q3 5 6 0" fill="none" strokeWidth="2" />
          <path d="M98 64Q102 61 106 64L102 68Z" fill="#b14752" />
        </g>
        <path
          d="M17 104Q106 124 200 98Q189 139 145 144H53Q32 142 17 104"
          fill="url(#lk-hull)"
          strokeWidth="3"
        />
        <path d="M33 123Q105 141 183 122" stroke="#ffb751" fill="none" />
        <path d="M12 101Q110 122 199 98" fill="none" stroke="#ffc460" strokeWidth="7" />
        <path d="M28 103Q109 120 186 100" fill="none" stroke="#fff1ab" strokeWidth="2" />
        <path
          d="M132 118L134 124 141 125 136 130 137 136 132 133 126 136 128 130 123 126 130 124Z"
          fill="#ffe58c"
          stroke="none"
        />
        <g className="lk-oar">
          <path d="M88 96L31 140 7 148 18 160 40 148 94 102Z" fill="#f7ad45" strokeWidth="2" />
          <path d="M87 95Q93 88 100 94Q110 100 101 105Q94 111 87 104Z" fill="url(#lk-fur)" />
        </g>
        <path
          d="M6 151Q25 157 45 151M67 149Q128 154 164 146M142 158Q171 159 181 152"
          stroke="#a2fbff"
          strokeWidth="3"
          fill="none"
        />
      </g>
    </svg>
  )
}

function Lotus() {
  return (
    <svg viewBox="0 0 100 62" className="lk-lotus">
      <ellipse cx="50" cy="50" rx="47" ry="10" fill="#0b3047" />
      <path
        d="M3 47Q19 27 50 42Q87 26 98 49Q88 61 68 56L50 49L55 58Q16 62 3 47Z"
        fill="#2b9c9b"
        stroke="#73eecc"
      />
      <g fill="currentColor" stroke="#ffdefb" strokeWidth="2">
        <path d="M50 50Q22 51 9 23Q29 19 50 39Q68 18 92 22Q81 52 50 50Z" />
        <path d="M50 50Q29 38 29 13Q47 22 50 34Q54 22 72 12Q71 38 50 50Z" />
        <path d="M50 50Q26 29 50 2Q74 29 50 50Z" />
      </g>
    </svg>
  )
}
export function Journey({ lit }: { lit: number }) {
  return (
    <div className="lk-route" aria-hidden>
      <div className="lk-trail" />
      {Array.from({ length: crossings }, (_, i) => (
        <div key={i} className={'lk-bloom' + (i < lit ? ' lit' : '')} style={{ left: 18.5 + 21 * i + '%' }}>
          <Star fill="currentColor" />
          <Lotus />
        </div>
      ))}
      <div className="lk-boat" style={{ left: 8 + 21 * lit + '%' }}>
        <Skiff />
      </div>
    </div>
  )
}
