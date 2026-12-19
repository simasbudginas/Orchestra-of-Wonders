import { useId } from 'react'
import { stock, type Item } from './decor'
import type { SoloInstrument } from './house'

// Shared pigments keep the storybook illustrations consistent at room and shelf sizes.
const pigments = {
  gold: ['#bd6917', '#fff2a3', '#e59a30', '#8c3910'],
  cherry: ['#561936', '#d56838', '#913525', '#461928'],
  silk: ['#732949', '#ffb9cf', '#e14f88', '#7c204a'],
  spruce: ['#0d3940', '#46c494', '#15847c', '#113351'],
  dusk: ['#241333', '#7561c4', '#373878', '#18122e'],
  wine: ['#552046', '#de6772', '#9b254b', '#4a1235'],
  cream: ['#f8a669', '#fff8db', '#ffe7b0', '#d6804e'],
  blue: ['#143b74', '#7ee9ff', '#3092e0', '#223773'],
  ebon: ['#17101c', '#604665', '#2d223c', '#100f1d'],
  cloud: ['#b69ea7', '#fffdeb', '#f9decc', '#bd7a7e'],
  amber: ['#c44925', '#ffd88f', '#fb913e', '#a33a20'],
  honey: ['#ac552c', '#ffe09c', '#cd854a', '#643334'],
}
type Pigment = keyof typeof pigments
type Paint = (name: Pigment) => string
const sides = [-1, 1]
const edge = '#532438'
const sun = '#ffdd84'
const cream = '#fff2ca'
const ink = '#241628'
function Star({ x, y, r = 1, fill = sun }: { x: number; y: number; r?: number; fill?: string }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + r + ')'}
      fill={fill}
      stroke="none"
      d="M0-12 3-4 12-4 5 2 7 11 0 6 -7 11 -5 2 -12-4 -3-4Z"
    />
  )
}
function Bow({ x, y, k = 1, paint }: { x: number; y: number; k?: number; paint: Paint }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'} fill={paint('wine')} stroke={edge}>
      <path d="M-1 0Q-28-21-26 0T-1 0Q28-21 26 0T1 0L17 23 7 20 2 24 0 0 -7 24 -13 21 -20 24 Z" />
      <circle r="6" fill={paint('gold')} />
    </g>
  )
}
function Eyes({ x, y, d, r }: { x: number; y: number; d: number; r: number }) {
  return (
    <g stroke="none">
      {sides.map((side) => (
        <g key={side} transform={'translate(' + (x + side * d) + ' ' + y + ')'}>
          <ellipse rx={r} ry={r * 1.17} fill={ink} />
          <circle cx={-r * 0.31} cy={-r * 0.48} r={r * 0.37} fill="#fff" />
          <circle cx={r * 0.38} cy={r * 0.39} r={r * 0.15} fill="#fff6c8" />
          <ellipse cx={side * 10} cy={r + 6} rx="10" ry="5" fill="#fd7e79" opacity=".55" />
        </g>
      ))}
    </g>
  )
}

type Actor = { id: Item; avatar: number; solo?: SoloInstrument; pitch?: number }

function Solo({
  solo,
  pitch,
  paint,
  fur,
  coat,
}: Pick<Actor, 'solo' | 'pitch'> & { paint: Paint; fur: string; coat: string }) {
  const pitchX = Math.max(-31, Math.min(42, ((pitch ?? 64) - 65) * 3.2))
  const gold = paint('gold')
  const paw = (x: number, y: number, shoulder: number) => (
    <g>
      <path
        d={'M' + shoulder + ' 135 Q' + shoulder * 1.6 + ' 148 ' + x + ' ' + y}
        stroke={coat}
        strokeWidth="17"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx={x} cy={y} rx="11" ry="9" fill={fur} />
      <path d={'M' + (x - 3) + ' ' + (y + 4) + 'v4m6 -4v4'} strokeWidth="1" fill="none" />
    </g>
  )
  if (solo === 'violin')
    return (
      <g>
        <g transform="translate(15 140) rotate(72) scale(.43) translate(-90 -135)">
          <Instrument paint={paint} id="violin" mounted />
        </g>
        {paw(40 + pitchX / 5, 151, 22)}
        <g className="home-bow">
          <path d="M-23 181L19 74" stroke="#512323" strokeWidth="5" />
          <path d="M-20 181L22 74" stroke="#fff1ba" strokeWidth="2" />
          <path d="M-20 175L-14 160" stroke="#191332" strokeWidth="7" />
          {paw(-15, 161, -24)}
        </g>
      </g>
    )
  if (solo === 'harp')
    return (
      <g>
        <g transform="translate(9 103) scale(.51)">
          <Instrument paint={paint} id="harp" />
        </g>
        {paw(33 + pitchX / 4, 164, 25)}
        {paw(27 + pitchX / 4, 142, -23)}
      </g>
    )
  return (
    <g>
      <rect x="-78" y="156" width="156" height="27" rx="4" fill={paint('ebon')} stroke={gold} />
      {sides.map((side) => (
        <g key={side} transform={'translate(' + 63 * side + ' 183)'}>
          <path d="M-9 0 H9 L5 32 H-5Z" fill={paint('ebon')} />
          <rect x="-7" y="30" width="14" height="5" rx="2" fill={gold} />
        </g>
      ))}
      <rect x="-71" y="160" width="142" height="17" fill={cream} strokeWidth="1" />
      {Array.from({ length: 19 }, (_, i) => (
        <g key={i} transform={'translate(' + (i * 7 - 63) + ' 160)'}>
          <path d="M0 0V17" strokeWidth=".6" />
          {![2, 6].includes(i % 7) && <path d="M0 0V10" stroke={ink} strokeWidth="4" />}
        </g>
      ))}
      {pitch !== undefined && (
        <rect x={pitchX - 4} y="160" width="8" height="16" stroke="none" fill="#ffb02c" />
      )}
      {paw(Math.min(-10, pitchX - 10), pitchX < 0 ? 162 : 156, -23)}
      {paw(Math.max(11, pitchX + 7), pitchX > 0 ? 162 : 156, 23)}
    </g>
  )
}

function Musician({ id, avatar, paint, solo, pitch }: Actor & { paint: Paint }) {
  const coat = paint(id === 'velvet' ? 'spruce' : id === 'rose' ? 'silk' : id === 'sky' ? 'dusk' : 'wine')
  const fur = paint((['amber', 'cream', 'honey', 'cloud', 'honey'] as const)[avatar] || 'amber')
  const gold = paint('gold')
  const rabbit = avatar === 1,
    mouse = avatar === 3,
    owl = avatar === 4
  return (
    <g stroke={edge} strokeWidth="2" strokeLinejoin="round">
      <g transform="translate(90 0)">
        {sides.map((side) => (
          <g transform={'scale(' + side + ' 1)'} key={side}>
            <path d="M14 171V211H37L30 170Z" fill={fur} />
            <path d="M11 202Q24 205 35 199 58 207 48 218H11Z" fill={coat} />
            <path d="M11 217H49" stroke={sun} strokeWidth="3" />
            {!solo && (
              <>
                <path d="M20 124Q48 128 55 154L43 168Q26 162 12 140Z" fill={coat} />
                <circle cx="49" cy="158" r="13" fill={fur} />
              </>
            )}
          </g>
        ))}
        <path d="M-23 119Q-21 152-42 186Q0 198 42 186Q21 152 23 119Z" fill={coat} />
        <path fill={cream} d="M-22 119 0 165 22 119Z" />
        <path d="M-30 128L-16 149 -23 151 0 169 23 151 16 149 30 128M0 168V188" fill="none" stroke={sun} />
        {id === 'rose' && (
          <g>
            <path
              fill={paint('silk')}
              d="M-25 150Q-69 167-67 188Q-56 195-43 189Q-29 198-16 192Q0 199 16 192Q29 198 43 189Q56 195 67 188Q69 167 25 150Z"
            />
            <path
              d="M-16 156Q-45 169-45 185M-5 156Q-17 172-17 188M16 156Q45 169 45 185M5 156Q17 172 17 188"
              fill="none"
              stroke="#ffd0c9"
              strokeWidth="3"
            />
          </g>
        )}
        <path d="M-27 150Q0 157 27 150V158Q0 166-27 158Z" fill={gold} />
        <Star x={0} y={156} r={0.7} fill={cream} />
        {id === 'sky' &&
          [-24, -10, 11, 24].map((x, i) => <Star key={x} x={x} y={i % 2 ? 175 : 181} r={0.43} />)}
        <Bow x={0} y={132} k={0.65} paint={paint} />
        <g className={solo ? 'home-head' : undefined}>
          {sides.map((side) => (
            <g key={side} transform={'scale(' + side + ' 1)'}>
              {avatar === 0 ? (
                <>
                  <path fill={fur} d="M22 62Q37 31 63 20L59 79Z" />
                  <path fill="#fa9478" d="M31 57 56 33 51 74Z" />
                </>
              ) : rabbit ? (
                <>
                  <path fill={fur} d="M8 52C-4 1 36-19 42 29L39 66Z" />
                  <path fill="#fcb0a0" d="M19 54C12 15 34 3 32 39L32 51Z" stroke="none" />
                </>
              ) : !owl ? (
                <>
                  <circle cx="46" cy="52" r={mouse ? 29 : 22} fill={fur} />
                  <circle
                    cx="46"
                    cy="52"
                    r={mouse ? 19 : 13}
                    fill={mouse ? '#ff9792' : '#aa5743'}
                    stroke="none"
                  />
                </>
              ) : null}
            </g>
          ))}
          <path
            d={
              owl
                ? 'M-54 30Q-25 52 0 39Q25 52 54 30L54 77Q60 128 0 127Q-60 128-54 77Z'
                : 'M-55 82C-55 24 55 24 55 82Q67 125 0 128Q-67 125-55 82Z'
            }
            fill={fur}
          />
          {avatar === 0 ? (
            <path
              d="M0 94Q35 72 64 79L54 89L64 94Q49 120 0 126Q-49 120-64 94L-54 89L-64 79Q-35 72 0 94Z"
              fill={cream}
              stroke="none"
            />
          ) : owl ? (
            <>
              {sides.map((side) => (
                <circle key={side} fill={cream} cx={side * 25} cy="84" r="25" stroke={gold} strokeWidth="4" />
              ))}
            </>
          ) : (
            <ellipse cy="102" rx="26" ry="17" fill="#fff0d4" stroke="none" />
          )}
          <Eyes x={0} y={84} d={23} r={owl ? 12 : 7.8} />
          {owl ? (
            <path fill={gold} d="M-8 100 0 113 8 100 0 96Z" />
          ) : (
            <>
              <path d="M-11 105Q-6 114 0 107Q6 114 11 105M0 106V101" fill="none" />
              <path fill={mouse || rabbit ? '#e57c81' : ink} d="M-8 97Q0 91 8 97Q5 104 0 104Q-5 104-8 97Z" />
            </>
          )}
          {id === 'rose' ? (
            <g transform="translate(-36 46)rotate(-30)">
              <Bow x={0} y={0} k={1} paint={paint} />
            </g>
          ) : id === 'sky' ? (
            <g transform="translate(9 5)rotate(10)">
              <path d="M-46 51Q-9 17-11-3Q21 4 35 51Z" fill={coat} />
              <ellipse cx="-5" cy="51" rx="54" ry="6" fill={gold} />
              <Star x={1} y={31} r={1.2} />
            </g>
          ) : id === 'crown' ? (
            <g fill={gold}>
              <path d="M-29 49-36 15-15 28 0 4 15 28 36 15 29 49Q0 42-29 49Z" />
              <path fill={paint('silk')} d="M0 21 9 31 0 41-9 31Z" />
            </g>
          ) : (
            <>
              <path d="M-26 48Q-12 17 26 31L40 46Q13 42-26 48Z" fill={coat} />
              <path d="M-35 48Q-13 39 35 45" stroke={gold} fill="none" strokeWidth="5" />
            </>
          )}
        </g>
        {solo && <Solo {...{ solo, pitch, paint, fur, coat }} />}
      </g>
    </g>
  )
}

function Furniture({ id, paint }: { id: Item; paint: Paint }) {
  const gold = paint('gold'),
    wood = paint('cherry'),
    rose = paint('wine')
  switch (id) {
    case 'rug':
      return (
        <g>
          <ellipse
            cx="90"
            cy="30"
            rx="88"
            ry="27"
            fill={paint('dusk')}
            stroke="#ffe0a3"
            strokeWidth="3"
            strokeDasharray="1 2"
          />
          <ellipse cx="90" cy="30" rx="82" ry="25" fill="none" stroke={gold} />
          <ellipse
            cx="90"
            cy="30"
            rx="77"
            ry="22"
            fill="none"
            stroke={sun}
            strokeWidth="1.3"
            strokeDasharray="2 2"
          />
          <g transform="translate(90 30) scale(1 .27)" fill="#a14a5f" stroke={sun}>
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} transform={'rotate(' + 30 * i + ')'} d="M0 0Q-38-38 0-68Q38-38 0 0Z" />
            ))}
            <circle r="28" fill={paint('spruce')} />
            <Star x={0} y={0} r={1.8} />
          </g>
          {sides.map((side) => (
            <g
              key={side}
              transform={'translate(90 30)scale(' + side + ' 1)'}
              fill="none"
              stroke={sun}
              strokeWidth="1.2"
            >
              <path d="M55 0C77 0 67-13 56-8S35 0 27-4M55 0C77 0 67 13 56 8S35 0 27 4" />
              <Star x={53} y={0} r={0.41} />
            </g>
          ))}
        </g>
      )
    case 'chair':
      return (
        <g>
          <rect x="26" y="12" width="128" height="117" rx="34" fill={rose} stroke={gold} strokeWidth="5" />
          <path d="M46 9Q90-9 134 9Q122 4 90 18Q58 4 46 9" fill={gold} />
          <path
            d="M39 28L124 114M69 21L143 95M109 21L149 61M141 28L56 114M111 21L37 95M71 21L31 61"
            stroke="#8e244586"
            strokeWidth="4"
          />
          {[55, 90, 125].map((x) => (
            <circle key={x} cx={x} cy="58" r="4" fill={gold} stroke="none" />
          ))}
          <circle cx="90" cy="88" r="28" fill={paint('spruce')} stroke={sun} strokeWidth="3" />
          <Star x={90} y={88} r={1.5} fill={gold} />
          <rect x="19" y="106" width="142" height="39" rx="13" fill={wood} />
          {sides.map((side) => (
            <g key={side} transform={'translate(90 0)scale(' + side + ' 1)'}>
              <path d="M47 140 53 161H69L66 140Z" fill={wood} />
              <rect x="45" y="79" width="34" height="58" rx="12" fill={rose} />
              <ellipse cx="62" cy="85" rx="20" ry="17" fill={rose} stroke={sun} />
              <circle cx="62" cy="85" r="5" fill={gold} />
            </g>
          ))}
          <rect x="30" y="105" width="120" height="26" rx="12" fill={rose} stroke={sun} />
          <path d="M35 139H145" stroke={gold} strokeWidth="4" />
        </g>
      )
    case 'lamp':
      return (
        <g>
          <path d="M83 94H97V245Q141 244 140 266H40Q39 244 83 245Z" fill={gold} />
          <ellipse cx="90" cy="261" rx="51" ry="7" fill={gold} />
          {[122, 140, 231].map((y, i) => (
            <circle cx="90" cy={y} r={i === 1 ? 10 : 17} fill={gold} key={y} />
          ))}
          <path d="M130 94V152" stroke={gold} strokeWidth="3" />
          <ellipse cx="130" cy="158" rx="6" ry="11" fill={paint('wine')} />
          <path d="M11 95 53 13H127L169 95Z" fill={paint('cream')} stroke={gold} strokeWidth="4" />
          {[43, 68, 112, 137].map((x, i) => (
            <path key={i} d={'M' + x + ' 95L' + (67 + 15 * i) + ' 13'} fill="none" stroke="#edd08e" />
          ))}
          <ellipse cx="90" cy="95" rx="80" ry="16" stroke={gold} strokeWidth="4" fill="#ffffc3" />
          <circle cx="90" cy="12" r="10" fill={gold} />
        </g>
      )
    case 'books':
      return (
        <g>
          <rect x="15" y="20" width="150" height="195" rx="4" fill={wood} />
          <path d="M8 33Q90-21 172 33V43H8Z" fill={wood} stroke={gold} strokeWidth="4" />
          <Star x={90} y={23} r={1.12} />
          {[45, 98, 151].map((y, row) => (
            <g transform={'translate(0 ' + y + ')'} key={y}>
              <rect x="28" width="124" height="46" fill="#32162a" />
              {Array.from({ length: 7 }, (_, i) => {
                const h = 32 + ((13 * i + row * 7) % 15)
                return (
                  <g key={i} transform={'translate(' + (30 + i * 17) + ' ' + (46 - h) + ')'}>
                    <rect
                      width="15"
                      rx="2"
                      height={h}
                      fill={paint((['wine', 'dusk', 'spruce', 'honey'] as const)[(i + row) % 4])}
                      strokeWidth="1"
                    />
                    <path d={'M2 5H13M2 ' + (h - 5) + 'H13'} stroke={sun} />
                    <circle cx="7.5" cy={h / 2} r="2" fill={sun} stroke="none" />
                  </g>
                )
              })}
              <path d="M22 47H158" stroke={gold} strokeWidth="3" />
            </g>
          ))}
        </g>
      )
    case 'table':
      return (
        <g>
          <path d="M80 79V102Q68 129 32 119L27 132H153L148 119Q112 129 100 102V79Z" fill={wood} />
          <rect x="5" y="67" width="170" height="19" rx="9" fill={wood} />
          <ellipse cx="90" cy="65" rx="85" ry="14" fill={gold} />
          <g fill={paint('cloud')} stroke="#a55535">
            <path d="M34 33Q4 14 12 49Q16 59 34 54L39 46Q20 56 18 42T34 40Z" />
            <path d="M35 22Q14 61 46 65H76Q102 61 107 44L119 29Q94 41 83 38L76 22Z" />
            <ellipse cx="56" cy="22" rx="22" ry="6" fill={gold} />
            <circle cx="56" cy="12" r="6" fill={gold} />
            <path d="M131 48Q163 40 158 57T133 62L134 56Q153 63 151 53T131 55Z" />
            <path d="M99 48Q99 70 119 70Q139 70 139 48Z" />
            <ellipse cx="119" cy="48" rx="20" ry="5" fill="#984e3e" />
          </g>
          <Star x={56} y={45} fill={paint('silk')} r={1.2} />
        </g>
      )
    default:
      return (
        <g>
          <path d="M12 142V12H93V145Z" fill={wood} />
          <rect
            x="20"
            y="17"
            width="64"
            height="80"
            rx="29"
            fill={paint('silk')}
            stroke={gold}
            strokeWidth="3"
          />
          <path d="M14 71 90 63 167 89 161 141 17 120Z" fill={paint('cream')} />
          <rect
            x="26"
            y="50"
            width="54"
            height="30"
            rx="12"
            fill={paint('cloud')}
            transform="rotate(-12 33 67)"
          />
          <path d="M48 82Q94 52 104 63L162 90 91 135 44 120Z" fill={paint('dusk')} stroke={sun} />
          <Star x={82} y={90} r={1.4} />
          <Star x={61} y={106} r={0.73} />
          <rect x="88" y="92" width="79" height="51" rx="10" fill={wood} stroke={gold} />
          {[11, 93, 88, 167].map((x, i) => (
            <g transform={'translate(' + x + ' ' + (i < 2 ? 0 : 45) + ')'} key={x}>
              <rect x="-5" y="16" width="10" height={i < 2 ? 127 : 98} fill={wood} />
              <circle cy="13" r="9" fill={gold} />
            </g>
          ))}
          <Star x={128} y={116} r={1.43} />
        </g>
      )
  }
}

function Instrument({ id, paint, mounted }: { id: Item; paint: Paint; mounted?: boolean }) {
  const gold = paint('gold'),
    wood = paint('cherry'),
    ebony = paint('ebon')
  switch (id) {
    case 'piano':
      return (
        <g>
          <rect x="14" y="12" width="152" height="132" rx="4" fill={ebony} />
          <rect x="8" y="8" width="164" height="10" rx="4" fill={ebony} stroke={gold} />
          <rect x="27" y="22" width="126" height="51" rx="3" fill="none" stroke={gold} strokeWidth="1.5" />
          <rect x="36" y="100" width="108" height="37" fill="none" stroke={gold} />
          <rect x="21" y="136" width="138" height="7" fill={ebony} />
          {sides.map((side) => (
            <g key={side} transform={'translate(90 0) scale(' + side + ' 1)'}>
              <path d="M56 93Q52 104 63 108L61 144H75L72 108Q82 100 80 94Z" fill={ebony} />
              <rect x="57" y="143" width="21" height="7" rx="3" fill={gold} />
              <Star x={49} y={46} r={0.95} fill={gold} />
              <path d="M0 37Q14 31 29 35L33 66Q19 63 0 68Z" fill={cream} strokeWidth="1" />
              <path
                d="M6 45 24 43M6 48 25 46M6 51 25 49M6 54 26 52M6 57 26 55"
                strokeWidth="1"
                stroke="#996054"
              />
              <path d="M10 55V44L19 43V50" strokeWidth="1.1" fill="none" />
              <ellipse cx="9" cy="55" rx="2.5" ry="1.7" fill={ink} stroke="none" />
              <ellipse cx="18" cy="51" rx="2.5" ry="1.7" fill={ink} stroke="none" />
            </g>
          ))}
          <path d="M85 130 81 148H91L90 130M93 130 96 148H105L99 130Z" fill={gold} />
          <rect x="7" y="73" width="166" height="22" rx="4" fill={ebony} stroke={gold} />
          {Array.from({ length: 24 }, (_, i) => (
            <g key={i} transform={'translate(' + (18 + i * 6) + ' 75)'} strokeWidth=".7">
              <rect width="6" height="14" fill="#fff3cd" />
            </g>
          ))}
          {Array.from({ length: 23 }, (_, i) =>
            [2, 6].includes(i % 7) ? null : (
              <rect key={i} x={22 + i * 6} y="75" width="4" height="9" fill="#130f20" stroke="none" />
            ),
          )}
        </g>
      )
    case 'harp':
      return (
        <g>
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              d={'M' + (29 + 8 * i) + ' 34 V' + (192 - i * 11)}
              stroke={i % 4 ? cream : '#b9483b'}
              strokeWidth="2"
            />
          ))}
          <path d="M20 216Q60 170 128 25H161L68 216Z" fill={wood} stroke={gold} strokeWidth="5" />
          <path d="M28 211V30M136 22Q99 15 83 40Q58 62 25 22" fill="none" stroke="#873516" strokeWidth="19" />
          <path d="M28 211V30M136 22Q99 15 83 40Q58 62 25 22" fill="none" stroke={gold} strokeWidth="15" />
          <path d="M18 45H39M18 181H39" stroke={wood} strokeWidth="9" />
          <circle cx="27" cy="23" r="16" fill={gold} />
          <Star x={27} y={23} fill={wood} />
          <rect x="8" y="203" width="82" height="22" rx="9" fill={gold} />
        </g>
      )
    case 'violin':
      return (
        <g transform="rotate(10 90 135)">
          <path
            fill={wood}
            d="M90 110C29 85 32 149 53 150Q72 157 52 176C19 189 24 258 90 253C156 258 161 189 128 176Q108 157 127 150C148 149 151 85 90 110Z"
            stroke={gold}
            strokeWidth="5"
          />
          <path d="M81 11Q90 2 99 11L96 113H84Z" fill={wood} />
          <path d="M82 44H98L103 169H77Z" fill={ebony} />
          <path d="M79 212 85 249H95L101 212Z" fill={ink} />
          <path d="M70 193H110" stroke={sun} strokeWidth="8" />
          {sides.map((side) => (
            <g key={side} transform={'translate(90 0) scale(' + side + ' 1)'}>
              <path
                d="M18 207Q26 211 21 198Q14 179 28 172Q33 171 29 178"
                strokeWidth="4"
                fill="none"
                stroke={ink}
              />
              <path d="M6 25H17M6 38H17" stroke={ink} strokeWidth="6" />
              <path d="M2 32V215M5 32V215" stroke={sun} strokeWidth="1.3" />
            </g>
          ))}
          {!mounted && (
            <>
              <path d="M137 38 151 246M137 38Q137 139 143 244" fill="none" stroke={cream} strokeWidth="4" />
              <path d="M137 38 151 246" fill="none" stroke={ink} strokeWidth="3" />
            </>
          )}
        </g>
      )
    default:
      return (
        <g>
          <path d="M9 67H171V136Q90 173 9 136Z" fill={paint('wine')} stroke={gold} strokeWidth="5" />
          <path
            d="M9 67 34 145 61 85 90 154 119 85 146 145 171 67"
            stroke={gold}
            strokeWidth="5"
            fill="none"
          />
          <ellipse cx="90" cy="66" rx="81" ry="22" fill={paint('cream')} stroke={gold} strokeWidth="7" />
          {sides.map((side) => (
            <g key={side} transform={'translate(90 0) scale(' + side + ' 1)'}>
              <path d="M67 16-31 63" stroke={wood} strokeWidth="8" strokeLinecap="round" />
              <ellipse cx="-31" cy="63" rx="9" ry="7" fill={paint('honey')} />
            </g>
          ))}
        </g>
      )
  }
}
function Pet({ id, paint }: { id: Item; paint: Paint }) {
  const cat = id === 'cat'
  if (id === 'bird')
    return (
      <g>
        <path d="M76 141 69 154H55M98 141 90 154H78" stroke={paint('gold')} strokeWidth="7" />
        <path d="M46 111 6 79Q10 125 64 129" fill={paint('blue')} />
        <ellipse cx="86" cy="103" rx="50" ry="44" fill={paint('blue')} />
        <ellipse cx="103" cy="113" rx="31" ry="27" fill={paint('cream')} />
        <path d="M89 89Q53 77 25 121Q89 133 89 89" fill={paint('dusk')} />
        <path d="M99 35Q73 18 98 11Q115 12 114 36" fill={paint('blue')} />
        <circle cx="110" cy="63" r="38" fill={paint('blue')} />
        <Eyes x={119} y={56} d={15} r={6} />
        <path d="M113 74Q123 61 146 73L126 83Z" fill={paint('gold')} />
        <Bow x={110} y={97} k={0.65} paint={paint} />
      </g>
    )
  const fur = paint(cat ? 'cream' : 'honey')
  return (
    <g transform={cat ? 'translate(0 0)' : 'translate(0 13)'}>
      <path
        d={cat ? 'M146 113Q175 94 156 57Q141 29 163 19' : 'M140 123Q176 111 161 83'}
        stroke={edge}
        strokeLinecap="round"
        strokeWidth="23"
        fill="none"
      />
      <path
        d={cat ? 'M146 113Q175 94 156 57Q141 29 163 19' : 'M140 123Q176 111 161 83'}
        stroke={paint('amber')}
        strokeLinecap="round"
        strokeWidth="18"
        fill="none"
      />
      <ellipse fill={fur} cx="106" cy={cat ? 91 : 114} rx="55" ry={cat ? 32 : 42} />
      <ellipse cx={cat ? 83 : 68} cy={cat ? 94 : 116} rx="32" ry={cat ? 21 : 40} fill={cream} stroke="none" />
      <g transform={'translate(' + (cat ? 63 : 70) + ' ' + (cat ? 69 : 64) + ')'}>
        {cat ? (
          <path d="M-50 0-47-58-10-28H10L47-58 50 0" fill={paint('amber')} />
        ) : (
          <path d="M0-32C-48-63-72-45-63 2S-24-11 0-26C24-11 54 49 63 2S48-63 0-32Z" fill={paint('cherry')} />
        )}
        <ellipse rx="50" ry="38" fill={fur} />
        {!cat && <ellipse cx="21" cy="-6" rx="18" ry="24" fill="#884129" />}
        {cat && <path d="M-16-34-11-19 -3-32 4-17 11-35" stroke="#d87d46" strokeWidth="6" fill="none" />}
        <Eyes x={0} y={-3} d={21} r={7} />
        <path d="M-7 9Q0 5 7 9L0 16Z" fill={cat ? '#eb8a83' : ink} />
        <path d="M-13 18Q-9 24 0 18Q9 23 13 18" fill="none" />
        {cat &&
          sides.map((side) => (
            <path
              key={side}
              d="M23 15 58 10M23 19 57 24"
              transform={'scale(' + side + ' 1)'}
              stroke={edge}
              strokeWidth="2"
            />
          ))}
        <Bow x={0} y={35} k={0.54} paint={paint} />
      </g>
      {sides.map((side) => (
        <ellipse key={side} fill={fur} cx={70 + side * 24} cy={cat ? 117 : 150} rx="19" ry="9" />
      ))}
    </g>
  )
}

function Ornament({ id, paint }: { id: Item; paint: Paint }) {
  const gold = paint('gold')
  switch (id) {
    case 'flowers':
      return (
        <g>
          <path d="M81 98Q55 6 8 34Q8 79 81 98Q160 92 169 39Q106 10 81 98" fill={paint('spruce')} />
          {[
            [34, 73],
            [146, 76],
            [67, 51],
            [109, 39],
            [92, 73],
          ].map(([x, y], i) => (
            <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
              {Array.from({ length: 6 }, (_, j) => (
                <ellipse
                  key={j}
                  cy="-17"
                  rx="12"
                  ry="17"
                  transform={'rotate(' + j * 60 + ')'}
                  fill={paint(i % 2 ? 'silk' : 'cloud')}
                  stroke="#cc675f"
                  strokeWidth="1.4"
                />
              ))}
              <circle r="10" fill={gold} />
            </g>
          ))}
          <path d="M25 92H155L137 147Q90 159 43 147Z" fill={paint('honey')} />
          {[98, 111, 124, 137].map((y) => (
            <path
              key={y}
              d={'M' + (0.27 * y + 4) + ' ' + y + 'Q90 ' + (y + 12) + ' ' + (176 - 0.27 * y) + ' ' + y}
              stroke={gold}
              strokeWidth="5"
            />
          ))}
          <Bow x={90} y={107} k={1.2} paint={paint} />
        </g>
      )
    case 'kite':
      return (
        <g>
          <path d="M90 143Q47 192 127 204" fill="none" stroke={edge} strokeWidth="4" />
          <path d="M90 6 163 66 90 153 17 66Z" fill={paint('silk')} stroke={gold} strokeWidth="6" />
          <path d="M90 6V66H163ZM17 66H90V153Z" fill={paint('blue')} stroke={gold} strokeWidth="3" />
          <Star x={90} y={66} r={1.9} fill={cream} />
          <Bow x={81} y={170} k={0.6} paint={paint} />
          <Bow x={117} y={200} k={0.54} paint={paint} />
        </g>
      )
    case 'pumpkin':
      return (
        <g>
          <path d="M80 43Q80 13 97 5L109 12 100 48" fill={paint('spruce')} />
          {[44, 132, 88].map((cx) => (
            <ellipse key={cx} cx={cx} cy="77" rx="40" ry="49" fill={paint('amber')} stroke="#c6562c" />
          ))}
          <path d="M90 30Q60-10 33 16Q57 49 90 30" fill={paint('spruce')} />
          <path
            d="M42 70Q55 50 68 70M110 70Q123 50 136 70M73 87Q90 107 107 87"
            stroke="#8a3431"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )
    case 'tree':
      return (
        <g>
          <rect x="63" y="184" width="54" height="79" fill={paint('cherry')} />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d="M90 22 174 158Q90 189 6 158Z"
              transform={'translate(' + i * 15 + ' ' + (64 - i * 27) + ')scale(' + (1 - i * 0.17) + ')'}
              fill={paint('spruce')}
              stroke="#16534c"
            />
          ))}
          <path
            d="M49 105Q112 109 118 74M43 149Q117 157 129 130M25 205Q127 198 144 178"
            fill="none"
            stroke={gold}
            strokeWidth="5"
          />
          {[65, 95, 118, 48, 140, 79, 99, 44, 124].map((x, i) => (
            <circle cx={x} cy={90 + i * 16} r="10" fill={paint(i % 2 ? 'silk' : 'gold')} key={i} />
          ))}
          <Star x={90} y={33} r={2.5} fill={gold} />
        </g>
      )
    case 'diploma':
      return (
        <g>
          <rect x="7" y="7" width="166" height="122" fill={cream} stroke={gold} strokeWidth="12" />
          <rect x="18" y="18" width="144" height="100" fill="none" stroke={paint('cherry')} />
          <Star x={90} y={39} r={1.35} fill={gold} />
          <path
            d="M40 58H140M49 70H131M39 82H141M52 95Q60 75 60 100T92 94"
            stroke="#773433"
            strokeWidth="3"
            fill="none"
          />
          <circle r="14" cx="123" cy="99" fill={paint('wine')} stroke={gold} />
        </g>
      )
    case 'medal':
      return (
        <g>
          <path d="M23 5 66 139H117L70 5Z" fill={paint('wine')} />
          <path d="M157 5 114 139H63L110 5Z" fill={paint('blue')} />
          <circle cx="90" cy="142" r="61" fill={gold} />
          <circle cx="90" cy="142" r="49" fill="none" stroke={cream} strokeWidth="5" />
          <Star x={90} y={139} r={3.5} fill={paint('wine')} />
        </g>
      )
    default:
      return (
        <g>
          <path
            d="M89 98C0 104-13 0 54 32M91 98C180 104 193 0 126 32"
            stroke={gold}
            strokeWidth="12"
            fill="none"
          />
          <path
            d="M32 13H148Q144 99 103 107L97 149Q104 163 133 168V181H47V168Q76 163 83 149L77 107Q36 99 32 13Z"
            fill={gold}
          />
          <ellipse cx="90" cy="14" rx="61" ry="10" fill={paint('honey')} stroke={gold} strokeWidth="7" />
          <Star x={90} y={62} fill={cream} r={2.5} />
          <rect
            x="36"
            y="174"
            width="108"
            height="26"
            rx="5"
            fill={paint('cherry')}
            stroke={gold}
            strokeWidth="4"
          />
        </g>
      )
  }
}

export default function Craft({ id, avatar, solo, pitch }: Actor) {
  const code = useId()
  const paint: Paint = (tone) => 'url(#' + code + tone + ')'
  const props = { id, paint, avatar, solo, pitch }
  const group = stock[id].group
  return (
    <svg
      aria-hidden
      className="cottage-craft"
      viewBox={'0 0 180 ' + stock[id].height}
      stroke={edge}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        {Object.entries(pigments).map(([pigment, stops]) => (
          <linearGradient key={pigment} id={code + pigment} x2=".95" y2=".3">
            {stops.map((color, i) => (
              <stop key={i} offset={[0, 0.25, 0.68, 1][i]} stopColor={color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {group === 'furniture' ? (
        <Furniture {...props} />
      ) : group === 'music' ? (
        <Instrument {...props} />
      ) : group === 'pets' ? (
        <Pet {...props} />
      ) : group === 'dress' ? (
        <Musician {...props} />
      ) : (
        <Ornament {...props} />
      )}
    </svg>
  )
}
