import type { ReactNode } from 'react'
type Metal = { brass: string; medal: string; steel: string; milk: string; maple: string; ebony: string }
export type Pose = {
  left: [number, number]
  right: [number, number]
  art?: ReactNode
  leftTool?: ReactNode
  rightTool?: ReactNode
  motion?: [string, string]
}
const dark = '#451429'
const line = '#ffefbf'
const indices = (n: number) => Array.from({ length: n }, (_, i) => i)

// Loose tools travel with their wrist. The two motion names address the
// screen-left and screen-right paws respectively, including their sleeves.
function strings(id: number, p: Metal): Pose {
  if (id === 4)
    return {
      left: [116, 135],
      right: [140, 124],
      motion: ['toy-strum toy-harp', 'toy-harp'],
      art: (
        <g>
          <path d="M75 187L109 113Q126 125 157 76L166 84V179L137 190Z" fill="#723428" opacity=".23" />
          {indices(12).map((i) => (
            <path
              key={i}
              d={`M${106 + i * 4.8} ${115 - i * i * 0.28}v${24 + i * 3.4 + i * i * 0.28}`}
              stroke={i % 4 === 0 ? '#ff6464' : line}
              strokeWidth="1.5"
            />
          ))}
          <path d="M76 183L108 110L120 113L100 178Z" fill={p.maple} stroke={dark} strokeWidth="2" />
          <path
            d="M81 183L112 110M104 111C129 135 164 58 167 90V185M81 185H170"
            fill="none"
            stroke={p.brass}
            strokeWidth="10"
          />
          <path
            d="M104 110C130 132 158 63 167 87M163 93V177M81 182H167"
            fill="none"
            stroke={line}
            strokeWidth="1.5"
          />
          <circle cx="166" cy="85" r="9" fill={p.medal} />
          <circle cx="111" cy="111" r="6" fill={p.medal} />
          <path d="M79 189H172L161 180H90" fill={p.maple} />
        </g>
      ),
    }
  if (id === 27)
    return {
      left: [96, 139],
      right: [143, 119],
      motion: ['toy-strum toy-pick', 'toy-fret'],
      art: (
        <g transform="translate(95 139) rotate(-21)">
          <path
            d="M-39 1C-40 -19 -23 -27 -7 -19C8 -11 10 -25 24 -14Q32 -8 30 1Q31 10 24 16C11 24 4 13 -7 20C-24 29 -41 18 -39 1"
            stroke={dark}
            strokeWidth="4"
            fill={p.maple}
          />
          <circle r="11" fill={dark} stroke={line} strokeWidth="1.6" />
          <path d="M-21 -10V10" stroke={p.ebony} strokeWidth="7" />
          <rect x="14" y="-6" width="60" height="12" rx="1" fill={p.ebony} />
          <path d="M72 -6L93 -8V8L72 6" fill={p.maple} />
          {indices(14).map((i) => (
            <path key={i} d={`M${15 + i * 4} -5V5`} stroke="#e0afa1" />
          ))}
          {indices(6).map((i) => (
            <g key={i}>
              <path d={`M-20 ${(i - 2.5) * 1.5}H87`} stroke={line} strokeWidth=".55" />
              <circle cx={77 + (i % 3) * 6} cy={i < 3 ? -8 : 8} r="2" fill={p.medal} />
            </g>
          ))}
        </g>
      ),
    }
  const violin = id <= 1
  const transform = [
    'translate(98 115) rotate(74) scale(.8)',
    'translate(99 118) rotate(68) scale(.97)',
    'translate(115 146) rotate(25) scale(1.05)',
    'translate(127 142) rotate(22) scale(1.36)',
  ][id]
  return {
    left: violin ? [105, 141] : [85, 130],
    right: violin ? [130, 105] : id === 2 ? [130, 112] : [143, 103],
    motion: [violin ? 'toy-bow' : 'toy-cello', violin ? 'toy-stop' : 'toy-stop-low'],
    leftTool: violin ? (
      <g>
        <path d="M108 153L91 92" stroke={line} strokeWidth="1.5" />
        <path d="M103 153Q89 126 90 91" stroke="#57232a" strokeWidth="2.7" fill="none" />
      </g>
    ) : (
      <g>
        <path d="M67 125L159 156" stroke={line} strokeWidth="2" />
        <path d="M67 121Q114 134 159 154" stroke="#57232a" strokeWidth="2.8" fill="none" />
      </g>
    ),
    art: (
      <g transform={transform}>
        {!violin && <path d="M0 26V43" stroke={p.steel} strokeWidth="3.3" />}
        <path
          d="M-19 8Q-12 0 -18 -8C-23 -40 23 -40 18 -8Q11 0 19 8C36 41 -36 41 -19 8"
          stroke={dark}
          strokeWidth="2.9"
          fill={p.maple}
        />
        <path
          d="M-18 10C-22 26 -6 31 1 29M-13 -21Q-17 -16 -14 -10"
          stroke={line}
          strokeWidth="1.6"
          opacity=".8"
          fill="none"
        />
        <path
          d="M-12 -7Q-8 -10 -10 -2L-12 4Q-14 9 -9 7M12 -7Q8 -10 10 -2L12 4Q14 9 9 7"
          stroke={dark}
          strokeWidth="2.1"
          fill="none"
        />
        <path d="M-4 -1L-3 -67H3L5 -1M-4 30L-6 13H6L3 30Z" fill={p.ebony} />
        <path d="M-7 -61H7M-7 -55H7" stroke={dark} strokeWidth="3" />
        <circle cy="-68" r="5" stroke={dark} fill={p.maple} />
        <path d="M-7 6H7" stroke={line} strokeWidth="2" />
        {indices(4).map((i) => (
          <path key={i} d={`M${i * 1.65 - 2.5} 15V-58`} stroke={line} strokeWidth=".6" />
        ))}
      </g>
    ),
  }
}

function woodwinds(id: number, p: Metal): Pose {
  const keys = (count: number, x: number, y: number, dx: number, dy: number) =>
    indices(count).map((i) => (
      <circle
        key={i}
        className="toy-pad"
        cx={x + i * dx}
        cy={y + i * dy}
        r="2.3"
        stroke="#443242"
        strokeWidth=".8"
        fill={p.steel}
      />
    ))
  if (id <= 6)
    return {
      left: id === 5 ? [125, 106] : [118, 104],
      right: id === 5 ? [152, 110] : [140, 107],
      motion: ['toy-flute', 'toy-flute'],
      art: (
        <g transform={`translate(104 96) rotate(10) scale(${id === 6 ? 0.69 : 1})`}>
          <rect x="-12" y="0" width="99" height="9.5" rx="3" fill={id === 6 ? p.ebony : p.steel} />
          <path d="M-10 2H83M-10 0V10M15 0V10M67 0V10M84 0V10" stroke={line} strokeWidth="1.5" />
          <ellipse cx="0" cy="3" rx="4" ry="2" fill={dark} />
          {keys(10, 20, 7.3, 6.6, 0)}
        </g>
      ),
    }
  if (id === 11)
    return {
      left: [117, 119],
      right: [117, 141],
      motion: ['toy-reed', 'toy-reed'],
      art: (
        <g>
          <path d="M104 96Q133 98 116 118L113 125" stroke="#442336" strokeWidth="5" fill="none" />
          <path
            d="M110 97Q128 99 118 114L103 147Q99 163 116 169Q136 175 149 140L124 133Q124 158 116 155Q111 154 126 116Q134 95 110 97"
            fill={p.brass}
            stroke="#92432d"
            strokeWidth="1.2"
          />
          <ellipse
            cx="139"
            cy="138"
            rx="16"
            ry="7"
            transform="rotate(19 139 138)"
            fill={p.maple}
            stroke={line}
            strokeWidth="2"
          />
          {keys(8, 124, 111, -2.5, 6)}
        </g>
      ),
    }
  if (id === 10)
    return {
      left: [107, 132],
      right: [122, 108],
      motion: ['toy-reed', 'toy-reed'],
      art: (
        <g>
          <path d="M104 96Q131 83 126 113L110 149" stroke={p.steel} strokeWidth="3.6" fill="none" />
          <path
            d="M122 114L99 168Q89 178 82 164L148 54L161 61L101 156L118 114Z"
            fill={p.maple}
            stroke={dark}
            strokeWidth="1.5"
          />
          <path d="M145 58L158 66" stroke={line} strokeWidth="7" />
          {keys(8, 133, 91, -6, 9)}
        </g>
      ),
    }
  const bass = id === 8
  const length = bass ? 74 : id === 7 ? 59 : 54
  return {
    left: [111, 116],
    right: [122, 138],
    motion: ['toy-reed', 'toy-reed'],
    art: (
      <g transform="translate(104 96) rotate(-25)">
        <path
          d="M0 0V13"
          stroke={id === 9 ? '#ffbf6d' : bass ? p.steel : '#31273b'}
          strokeWidth={id === 9 ? 3 : 6}
        />
        <rect x="-5.5" y="11" width="11" height={length - 9} rx="2" fill={p.ebony} />
        <path d="M-5 12H5M-5 36H5M-5 50H5" stroke={p.steel} strokeWidth="3" />
        {keys(bass ? 10 : 7, -1, 18, 0, 5)}
        {bass ? (
          <path d="M-5 69Q-3 101 27 68L11 62Q6 76 5 69Z" fill={p.steel} />
        ) : (
          <path
            transform={`translate(0 ${length})`}
            d={id === 7 ? 'M-5 -3Q-6 8 -14 15H14Q7 7 5 -3Z' : 'M-6 -3L-9 12H9L6 -3Z'}
            fill={p.ebony}
            stroke="#bca298"
          />
        )}
      </g>
    ),
  }
}

function brass(id: number, p: Metal): Pose {
  const valves = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      {indices(3).map((i) => (
        <g key={i} transform={`translate(${i * 7})`}>
          <rect x="-3.3" y="0" width="6.6" height="28" rx="2" fill={p.brass} />
          <path className="toy-valve" d="M0 -7V4M-2 -7H2" stroke={p.steel} strokeWidth="3" />
        </g>
      ))}
    </g>
  )
  const bell = (x: number, y: number, angle: number, size: number) => (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path d="M-34 -4Q-8 -5 0 -19V19Q-8 5 -34 4Z" fill={p.brass} stroke="#8c4527" />
      <ellipse rx="7.5" ry="19" fill={p.maple} stroke={line} strokeWidth="2" />
      <ellipse rx="3.7" ry="12" fill={dark} opacity=".53" />
    </g>
  )
  const tubing = (d: string, w = 8) => (
    <g fill="none">
      <path d={d} stroke="#7b392b" strokeWidth={w + 1.6} />
      <path d={d} stroke={p.brass} strokeWidth={w} />
      <path d={d} stroke="#fff9ba" strokeWidth="1.3" opacity=".7" />
    </g>
  )
  if (id === 13)
    return {
      left: [111, 110],
      right: [144, 122],
      motion: ['toy-grip', 'toy-slide'],
      art: (
        <g>
          {tubing('M104 96L144 113 M145 126L83 101Q67 91 89 87L143 97', 6.5)}
          {bell(161, 99, 9, 0.87)}
        </g>
      ),
      rightTool: tubing('M130 108L180 129Q192 138 177 140L125 119M144 114L140 125', 4.2),
    }
  if (id === 12)
    return {
      left: [106, 116],
      right: [131, 94],
      motion: ['toy-grip', 'toy-press'],
      art: (
        <g transform="rotate(11 104 96)">
          {tubing('M104 96H150Q163 111 149 114H116Q105 114 111 102H168', 6.2)}
          {valves(122, 91)}
          {bell(179, 102, 2, 0.81)}
        </g>
      ),
    }
  if (id === 14)
    return {
      left: [82, 137],
      right: [111, 116],
      motion: ['toy-grip', 'toy-press'],
      art: (
        <g>
          {tubing(
            'M104 97C80 97 64 115 73 141C84 166 137 166 127 129C122 105 85 105 84 130C84 152 119 153 117 131Q114 111 93 126Q82 139 105 142L143 126',
            6,
          )}
          {valves(99, 119)}
          {bell(153, 123, -26, 1.12)}
        </g>
      ),
    }
  return {
    left: [107, 136],
    right: id === 15 ? [122, 111] : [125, 117],
    motion: ['toy-grip', 'toy-press'],
    art: (
      <g transform={id === 15 ? 'translate(22 16) scale(.8)' : 'translate(0)'}>
        {tubing('M104 97Q86 97 86 119V151C86 186 146 183 146 149V111', 13)}
        {tubing('M140 123V150C140 172 114 172 114 151V118C114 107 99 107 99 120V146Q100 154 105 154', 6.3)}
        {valves(115, 120)}
        {bell(161, 78, -72, id === 16 ? 1.52 : 1.13)}
        {tubing('M146 117L151 102', 12)}
      </g>
    ),
  }
}
function percussion(id: number, p: Metal): Pose {
  const stick = (x: number, y: number, tx: number, ty: number, mallet = false) => (
    <g>
      <path
        d={`M${x - (tx - x) * 0.35} ${y - (ty - y) * 0.35}L${tx} ${ty}`}
        stroke="#562831"
        strokeWidth="4"
      />
      <path
        d={`M${x - (tx - x) * 0.35} ${y - (ty - y) * 0.35}L${tx} ${ty}`}
        stroke="#f1b668"
        strokeWidth="2.7"
      />
      <circle
        cx={tx}
        cy={ty}
        r={mallet ? 5.8 : 2.4}
        fill={mallet ? p.milk : line}
        stroke={dark}
        strokeWidth=".8"
      />
    </g>
  )
  const stand = (x: number, y: number) => (
    <g stroke={p.steel} strokeWidth="3.3" fill="none">
      <path d={`M${x} ${y}V180l-17 9m17 -9l17 9`} />
    </g>
  )
  const drum = (x: number, y: number, w: number, h: number, timpani = false) => (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={
          timpani
            ? `M${-w} 0C${-w} ${h * 1.48} ${w} ${h * 1.48} ${w} 0`
            : `M${-w} 0V${h}q${w} 12 ${w * 2} 0V0`
        }
        fill={p.maple}
        stroke={timpani ? dark : p.steel}
        strokeWidth="2.5"
      />
      {indices(5).map((i) => (
        <path key={i} d={`M${(w * (i - 2)) / 2.3} 2v${timpani ? 8 : h}`} stroke={p.steel} strokeWidth="3" />
      ))}
      <ellipse rx={w} ry="6" fill={p.milk} stroke={p.steel} strokeWidth="3" />
    </g>
  )
  const cymbal = (x: number, y: number, a: number) => (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <ellipse rx="25" ry="5.6" fill={p.brass} stroke={line} strokeWidth="1.2" />
      <ellipse cy="-3" rx="8" ry="5" fill={p.medal} />
      <circle cy="-7" r="3" fill={p.ebony} />
    </g>
  )
  const bass = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="7" r={r} fill={p.maple} stroke={dark} />
      <circle r={r} fill={p.milk} stroke={p.steel} strokeWidth="4.5" />
      <circle r={r * 0.6} fill="none" stroke="#a27e6a" strokeOpacity=".37" />
      <path d="M-5 5V-6Q6 -8 3 -2Q2 -5 -3 -4V5A4 3 0 1 1 -5 5" fill={dark} />
    </g>
  )
  const motion: [string, string] = ['toy-mallet', 'toy-mallet']
  switch (id) {
    case 17:
      return {
        left: [68, 119],
        right: [134, 122],
        motion: ['toy-mallet toy-tuned', 'toy-mallet toy-tuned'],
        leftTool: stick(68, 119, 87, 135, true),
        rightTool: stick(134, 122, 141, 139, true),
        art: (
          <g>
            {stand(74, 146)}
            {stand(137, 146)}
            {drum(74, 140, 33, 31, true)}
            {drum(138, 144, 26, 28, true)}
          </g>
        ),
      }
    case 18:
      return {
        left: [69, 121],
        right: [137, 121],
        motion,
        leftTool: stick(69, 121, 99, 137),
        rightTool: stick(137, 121, 116, 137),
        art: (
          <g>
            {stand(102, 143)}
            {drum(102, 139, 36, 20)}
          </g>
        ),
      }
    case 19:
      return {
        left: [66, 128],
        right: [142, 125],
        motion,
        leftTool: stick(66, 128, 87, 147, true),
        rightTool: stick(142, 125, 124, 145, true),
        art: bass(100, 152, 36),
      }
    case 20:
      return {
        left: [77, 130],
        right: [125, 129],
        motion: ['toy-clash', 'toy-clash'],
        leftTool: <g transform="translate(85 130) rotate(-6) scale(1.8 1.06)">{cymbal(0, 0, -88)}</g>,
        rightTool: <g transform="translate(118 130) rotate(6) scale(1.8 1.06)">{cymbal(0, 0, 88)}</g>,
      }
    case 21:
      return {
        left: [83, 140],
        right: [126, 112],
        motion: ['toy-strum toy-triangle', 'toy-grip'],
        leftTool: stick(83, 140, 121, 130),
        art: (
          <g fill="none">
            <path d="M126 107V120" stroke={dark} strokeWidth="2.8" />
            <path
              d="M147 148L127 117Q125 113 122 118L100 154Q98 158 104 158H147"
              stroke="#514769"
              strokeWidth="6"
            />
            <path
              d="M147 148L127 117Q125 113 122 118L100 154Q98 158 104 158H147"
              stroke={p.steel}
              strokeWidth="4.7"
            />
          </g>
        ),
      }
    case 22:
      return {
        left: [67, 124],
        right: [139, 122],
        motion: ['toy-mallet toy-tuned toy-bars', 'toy-mallet toy-tuned toy-bars'],
        leftTool: stick(67, 124, 86, 144, true),
        rightTool: stick(139, 122, 126, 139, true),
        art: (
          <g>
            {stand(65, 150)}
            {stand(143, 150)}
            <path d="M48 154H158" stroke={p.ebony} strokeWidth="10" />
            {indices(12).map((i) => (
              <g key={i} transform={`translate(${54 + i * 9} 146)`}>
                <rect x="-3.5" y="1" width="7" height={28 - 1.6 * i} rx="3" fill={p.brass} />
                <rect
                  x="-4"
                  y={-13 + i * 0.65}
                  width="8"
                  height={28 - i * 1.3}
                  rx="2"
                  fill={i % 3 === 0 ? '#ab422e' : p.maple}
                  stroke={dark}
                  strokeWidth=".9"
                />
                <circle r="1" fill={line} />
              </g>
            ))}
          </g>
        ),
      }
    case 23:
      return {
        left: [101, 129],
        right: [143, 142],
        motion: ['toy-strum toy-slap', 'toy-mallet toy-shake'],
        rightTool: (
          <g transform="translate(125 129) rotate(25)">
            <ellipse rx="20" ry="24" fill={p.milk} stroke="#b53f38" strokeWidth="7" />
            {indices(8).map((i) => (
              <ellipse
                key={i}
                transform={`rotate(${i * 45})`}
                cy="-22"
                rx="6"
                ry="4"
                fill={p.steel}
                stroke="#635267"
              />
            ))}
          </g>
        ),
      }
    default:
      return {
        left: [71, 115],
        right: [132, 122],
        motion: ['toy-mallet toy-hat', 'toy-mallet toy-snare'],
        leftTool: stick(71, 115, 56, 131),
        rightTool: stick(132, 122, 112, 137),
        art: (
          <g>
            {stand(51, 126)}
            {stand(149, 122)}
            {cymbal(51, 129, 10)}
            {cymbal(149, 122, -11)}
            {drum(79, 142, 18, 14)}
            {drum(124, 142, 21, 15)}
            {drum(52, 155, 17, 19)}
            {drum(151, 154, 22, 22)}
            {bass(99, 165, 25)}
            <path d="M99 187v-11" stroke={p.steel} strokeWidth="3" />
            <circle className="toy-kick" cx="99" cy="177" r="4" fill={p.maple} stroke={dark} />
          </g>
        ),
      }
  }
}

function keys(celesta: boolean, p: Metal): Pose {
  const paint = celesta ? p.milk : p.ebony
  return {
    left: [89, 136],
    right: [125, 135],
    motion: ['toy-strum toy-key', 'toy-strum toy-key'],
    art: (
      <g>
        <path
          d="M63 150L59 187H68L74 149M141 149L146 187H154L152 149"
          fill={paint}
          stroke={dark}
          strokeWidth="1.2"
        />
        {celesta ? (
          <g>
            <rect
              x="57"
              y="143"
              width="104"
              height="27"
              rx="4"
              fill={paint}
              stroke="#aa7052"
              strokeWidth="2"
            />
            <rect x="63" y="150" width="92" height="15" rx="4" fill={p.ebony} />
            {indices(15).map((i) => (
              <rect key={i} x={66 + i * 6} y="151" width="4" height={13 - i * 0.62} fill={p.brass} />
            ))}
          </g>
        ) : (
          <g>
            <path d="M66 138L177 96L180 104L96 138" fill={paint} stroke="#52383f" strokeWidth="1.5" />
            <path d="M156 105L166 145" stroke={p.medal} strokeWidth="4.5" />
            <path d="M77 138Q126 121 168 126L183 143Q174 160 148 154" fill={p.ebony} />
            <path d="M79 134L155 127" stroke={p.medal} strokeWidth="2.1" />
          </g>
        )}
        <path d="M54 131H161L168 145V157H48V143Z" fill={paint} stroke="#603339" strokeWidth="1.3" />
        {indices(24).map((i) => (
          <path
            key={i}
            transform={`translate(${53 + i * 4.6} 132)`}
            d="M0 0H4.4V14H-.3"
            fill={line}
            stroke="#9e8179"
            strokeWidth=".65"
          />
        ))}
        {indices(23).map((i) =>
          [2, 6].includes(i % 7) ? null : (
            <rect key={i} x={56 + i * 4.6} y="132" width="3.3" height="8.5" fill="#17172d" />
          ),
        )}
        <path d="M51 151H166" stroke={p.medal} strokeWidth="2" />
        <path d="M105 157V184" stroke={paint} strokeWidth="9" />
        <path d="M97 183H118M101 179v4m6 -4v4m6 -4v4" stroke={p.medal} strokeWidth="4" />
      </g>
    ),
  }
}

export function playingPose(id: number, p: Metal): Pose {
  if (id < 5 || id === 27) return strings(id, p)
  if (id < 12) return woodwinds(id, p)
  if (id < 17) return brass(id, p)
  if (id < 25) return percussion(id, p)
  return keys(id === 26, p)
}
