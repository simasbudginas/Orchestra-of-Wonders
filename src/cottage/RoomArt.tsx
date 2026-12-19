import { memo, useId } from 'react'
import { asset } from '../assets'

// Both rooms share the original parquet floor. Window frames, plants and
// attic beams are drawn relative to its skirting board in the 3:2 scene.
function RoomArt({ active }: { active: number }) {
  const id = useId()
  if (!active) return null
  const attic = active === 2
  const paint = (name: string) => 'url(#' + id + name + ')'
  const wood = paint('wood')
  const gold = paint('gold')
  return (
    <svg aria-hidden className="home-interior" viewBox="0 0 600 400" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id + 'wood'} x1="0" x2="0" y2="1">
          <stop stopColor="#fdc779" />
          <stop offset=".22" stopColor="#b66438" />
          <stop offset=".8" stopColor="#632741" />
          <stop offset="1" stopColor="#461935" />
        </linearGradient>
        <linearGradient id={id + 'gold'} x1="0" x2="1" y2=".3">
          <stop stopColor="#97511e" />
          <stop offset=".26" stopColor="#ffc267" />
          <stop offset=".59" stopColor="#fff5bf" />
          <stop offset="1" stopColor="#ec8a3d" />
        </linearGradient>
        <radialGradient id={id + 'wall'} cy=".76" r=".75">
          <stop stopColor={attic ? '#c06a62' : '#fffad1'} />
          <stop offset="1" stopColor={attic ? '#441e3b' : '#3b946f'} />
        </radialGradient>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={attic ? '#162959' : '#80caf2'} />
          <stop offset="1" stopColor={attic ? '#9b69a1' : '#fff4bf'} />
        </linearGradient>
        <pattern id={id + 'panel'} width={attic ? 38 : 29} height="48" patternUnits="userSpaceOnUse">
          <path d="M1 0V48" stroke="#371428" opacity=".32" strokeWidth="2" />
          <path d="M3 0V48" stroke="#ffefbd" opacity=".26" />
          <circle cx="7" cy="40" r="1" fill="#723341" />
        </pattern>
        <clipPath id={id + 'windows'}>
          {attic ? (
            <circle cx="300" cy="108" r="85" />
          ) : (
            [0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                transform={'translate(' + (i * 116 + 14) + ' 0)'}
                d="M0 181V79a54 54 0 01108 0V181Z"
              />
            ))
          )}
        </clipPath>
        <g id={id + 'flower'}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              transform={'rotate(' + a + ')'}
              cy="-5"
              rx="3.3"
              ry="5.6"
              fill="#ffcbd0"
              stroke="#e65d64"
              strokeWidth=".8"
            />
          ))}
          <circle r="3" fill="#ffa51d" stroke="#fff591" />
        </g>
      </defs>
      <rect width="600" height="232" fill={paint('wall')} />
      <rect width="600" height="225" fill={paint('panel')} />
      <rect y="214" width="600" height="18" fill={wood} />
      <g clipPath={paint('windows')}>
        <rect width="600" height="220" fill={paint('sky')} />
        <image
          href={asset(attic ? '/worlds/night.webp' : '/quick/valley.webp')}
          width="600"
          height="290"
          preserveAspectRatio="xMidYMin slice"
        />
        <path d="M0 0H120L40 230H0ZM135 0H170L90 230H55ZM370 0H440L360 230H290Z" opacity=".14" fill="white" />
      </g>
      {attic ? (
        <>
          <rect y="232" width="600" height="168" fill="#45216b" opacity=".37" />
          <ellipse cx="296" cy="254" rx="155" ry="15" fill="#fccd99" opacity=".23" />
          <circle cx="300" cy="108" r="87" stroke="#602635" strokeWidth="14" fill="none" />
          <g stroke={gold} fill="none">
            <circle cx="300" cy="108" r="88" strokeWidth="5" />
            <circle cx="300" cy="108" r="81" strokeWidth="2" />
          </g>
          <path d="M300 27V190M219 110H381" stroke="#fdd292" strokeWidth="5" />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? 'translate(600) scale(-1 1)' : undefined}>
              <path d="M0 171L252 0H0Z" fill="#55213b" />
              {[0, 1, 2, 3, 4].map((row) => (
                <path
                  key={row}
                  transform={'translate(0 ' + -40 * row + ')'}
                  d="M0 162L254 -10"
                  stroke="#a16152"
                  strokeWidth="4"
                />
              ))}
              <path d="M0 176L275 -10" stroke="#471d33" strokeWidth="36" />
              <path d="M0 175L275 -11" stroke={wood} strokeWidth="26" />
              <path d="M0 162L275 -24" stroke={gold} strokeWidth="3" />
              <path d="M5 -12Q95 76 251 -4" fill="none" stroke="#c27c4b" strokeWidth="2" />
              {[30, 68, 106, 144, 182, 220].map((x, i) => (
                <g key={x} transform={'translate(' + x + ' ' + [4, 18, 30, 30, 24, 10][i] + ')'}>
                  <path d="M0 0V20" stroke="#ffda8b" strokeWidth="1.5" />
                  <circle cy="20" r="17" fill="#ffb534" opacity=".15" />
                  <path d="M0 9L3 17L11 17L5 22L7 30L0 25L-7 30L-5 22L-11 17L-3 17Z" fill={gold} />
                </g>
              ))}
            </g>
          ))}
        </>
      ) : (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={'translate(' + (i * 116 + 14) + ' 0)'}>
              <path d="M0 181V79a54 54 0 01108 0V181Z" stroke="#214b47" fill="none" strokeWidth="8" />
              <path d="M0 181V79a54 54 0 01108 0V181Z" stroke={gold} fill="none" strokeWidth="3" />
              <path d="M54 26V181M0 80H108M16 40L54 80L92 40" stroke="#fff2b0" fill="none" strokeWidth="3" />
              <circle cx="54" cy="80" r="7" fill={gold} />
            </g>
          ))}
          <path d="M0 185H600" stroke="#206654" strokeWidth="13" />
          <path d="M0 181H600" stroke="#ffe0a6" strokeWidth="6" />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? 'translate(600) scale(-1 1)' : undefined}>
              <path d="M0 212Q45 143 7 38Q68 1 270 -2" stroke="#134f42" strokeWidth="4" fill="none" />
              {Array.from({ length: 25 }, (_, i) => (
                <g
                  key={i}
                  transform={
                    'translate(' +
                    (i < 14 ? i * 17 : 14 + 10 * Math.sin(i)) +
                    ' ' +
                    (i < 14 ? 24 - i * 1.6 + 7 * Math.sin(i) : (i - 13) * 17) +
                    ')'
                  }
                >
                  <ellipse
                    rx="18"
                    ry="7"
                    transform={'rotate(' + i * 51 + ')'}
                    fill={i % 2 ? '#26684d' : '#65a13f'}
                  />
                  <ellipse
                    rx="13"
                    ry="5"
                    transform={'rotate(' + (i * 51 + 74) + ')'}
                    fill={i % 2 ? '#8fb73a' : '#478038'}
                  />
                  {i % 3 === 0 && <use href={'#' + id + 'flower'} />}
                </g>
              ))}
            </g>
          ))}
        </>
      )}
    </svg>
  )
}
export default memo(RoomArt)
