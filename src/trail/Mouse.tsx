// A garden conductor in a cherry-red tailcoat. Hind feet, ears, tail and
// baton move independently about their joints.
export function Mouse() {
  return (
    <svg
      viewBox="0 0 154 148"
      fill="none"
      stroke="#573040"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <defs>
        <radialGradient id="fur9" cx=".62" cy=".35" r=".72">
          <stop stopColor="#fff5df" />
          <stop offset=".62" stopColor="#dfb191" />
          <stop offset="1" stopColor="#916459" />
        </radialGradient>
        <radialGradient id="ear9">
          <stop stopColor="#ec9993" />
          <stop offset="1" stopColor="#ffc9ac" />
        </radialGradient>
        <linearGradient id="coat9" x2=".28" y2="1">
          <stop stopColor="#ff8350" />
          <stop offset=".55" stopColor="#d33543" />
          <stop offset="1" stopColor="#7b183c" />
        </linearGradient>
      </defs>
      <g className="mouse-tail">
        <path d="M66 110 Q41 132 18 115 C-4 95 25 86 26 100" strokeWidth="6" />
        <path d="M66 110 Q41 132 18 115 C-4 95 25 86 26 100" strokeWidth="3" stroke="#fab99f" />
      </g>
      <g fill="#674054">
        {[62, 85].map((x, i) => (
          <g key={x} className={'boot boot-' + i}>
            <path d={`M${x} 104 l16 2 -2 23 -16 -1Z`} />
            <path fill="#472e3e" d={`M${x - 1} 124 l16 2 q13 0 12 10 q-11 5 -29 0Z`} />
            <path d={`M${x} 130 l10 1`} stroke="#ffc873" />
          </g>
        ))}
      </g>
      <g className="mouse-torso">
        <path
          d="M73 73 Q47 103 29 106 L52 115 44 120 Q61 127 72 112 L100 115 Q108 85 85 73Z"
          fill="url(#coat9)"
        />
        <path d="M49 111 Q67 112 74 85 L85 111" stroke="#ffe075" strokeWidth="3" />
        <path d="M77 80 L93 110 98 82Z" fill="#fff3cd" />
        <g className="mouse-ear">
          <circle cx="92" cy="27" r="20" fill="url(#fur9)" />
          <circle cx="92" cy="27" r="15" fill="url(#ear9)" stroke="none" />
        </g>
        <path
          d="M48 51 Q52 19 89 26 C109 32 112 54 125 55 Q138 67 110 78 Q78 91 56 70 Q49 65 48 51"
          fill="url(#fur9)"
        />
        <circle cx="52" cy="33" r="28" fill="url(#fur9)" />
        <circle cx="52" cy="33" r="21" fill="url(#ear9)" strokeWidth="1.2" />
        <path d="M41 40Q35 23 54 21" stroke="#ffead5" strokeWidth="3" />
        <ellipse cx="106" cy="66" rx="18" ry="10" fill="#fff2d6" stroke="none" />
        <ellipse cx="95" cy="49" rx="6" ry="9" fill="#301d2e" />
        <circle cx="97" cy="46" r="2.7" fill="#fff" stroke="none" />
        <ellipse cx="125" cy="57" rx="6" ry="5" fill="#553143" />
        <path d="M113 69Q103 77 99 68" strokeWidth="1.8" />
        <ellipse cx="81" cy="64" rx="9" ry="5" fill="#f58980" stroke="none" opacity=".8" />
        <path d="M110 62l28-1m-28 4 25 5M91 35q4-3 9 0" strokeWidth="1.5" />
        <path d="M78 80L64 73 66 86 78 84 90 91 92 77Z" fill="#1e787a" />
        <circle cx="79" cy="82" r="4" fill="#ffcd69" />
        <g className="mouse-arm">
          <path d="M68 85Q52 105 93 105L96 92 76 90" fill="url(#coat9)" />
          <path d="M88 93L86 103" strokeWidth="4" stroke="#ffe482" />
          <path d="M94 105L144 74" stroke="#613b48" strokeWidth="6" />
          <path d="M94 105L144 74" stroke="#fff1bc" strokeWidth="3" />
          <circle cx="100" cy="96" r="8" fill="url(#fur9)" />
          <path d="M139 66l5 4 6-1-2 6 3 6-7-1-5 5-1-7-6-3 6-3Z" fill="#ffdd70" strokeWidth="1.6" />
        </g>
      </g>
    </svg>
  )
}
