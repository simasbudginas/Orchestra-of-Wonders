import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, Check, ChevronDown, Flower2, Music2, Palette, Speech, Type } from 'lucide-react'
import { useGame } from '../ui'
import { letter, noteColor, noteName, scale } from './notes'
import type { AcademySound } from './sound'
import Piano from './Piano'
import Staff from './Staff'
import './garden.css'

type Props = {
  sound: AcademySound
  blocked: boolean
  stars: number
  onComplete: (stars: number) => void
  onNext: () => void
}

const instruments = [
  { id: 25, cost: 0, name: ['Fortepijonas', 'Piano'] },
  { id: 4, cost: 3, name: ['Arfa', 'Harp'] },
  { id: 5, cost: 6, name: ['Fleita', 'Flute'] },
  { id: 26, cost: 12, name: ['Čelesta', 'Celesta'] },
]
const friends = [
  ['Laputė', 'Fox'],
  ['Voveraitė', 'Squirrel'],
  ['Ančiukas', 'Duckling'],
  ['Varliukas', 'Frog'],
  ['Zuikutis', 'Bunny'],
  ['Pelytė', 'Mouse'],
  ['Pelėdžiukas', 'Owl'],
]
const ink = '#46213b'
const cream = '#fff3d3'

function Friend({ index: i }: { index: number }) {
  const fur = ['#ea7535', '#bc602d', '#ffcb38', '#77ce52', '#fff6ec', '#b5a1b5', '#ab6251'][i]
  const eyeX = [11, 11, 11, 14, 10, 10, 12][i]
  const eyeY = [0, -1, -1, -10, 0, -1, -1][i]
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Ears, eye bumps and little tufts behind the face */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`} fill={fur} stroke={ink} strokeWidth="1.5">
          {i === 0 && (
            <>
              <path d="M7 -14Q15 -30 24 -31Q28 -18 23 -4Z" />
              <path fill="#913a36" stroke="none" d="M13 -14L22 -26L21 -9Z" />
            </>
          )}
          {i === 1 && (
            <>
              <path d="M10 -15Q11 -24 22 -32L22 -26L26 -29Q26 -13 21 -10Z" />
              <path fill="#ffb28b" stroke="none" d="M14 -14Q16 -18 21 -22L20 -11Z" />
            </>
          )}
          {i === 3 && <circle cx="14" cy="-10" r="13" />}
          {i === 4 && (
            <>
              <path d="M4 -13C1 -49 22 -49 16 -14Z" />
              <path fill="#ffacc0" stroke="none" d="M8 -14Q7 -34 13 -35Q16 -33 12 -14Z" />
            </>
          )}
          {i === 5 && (
            <>
              <circle cx="21" cy="-16" r="13" />
              <circle cx="21" cy="-16" r="8.5" stroke="none" fill="#ffadba" />
            </>
          )}
        </g>
      ))}
      <g fill={fur} stroke={ink} strokeWidth="1.5">
        {i === 0 ? (
          <path d="M-28 4Q-25 -5 -21 -12Q-10 -25 0 -19Q13 -26 22 -11L29 4Q23 19 0 24Q-23 19 -28 4Z" />
        ) : i === 1 ? (
          <path d="M-21 -2Q-22 -17 -7 -19L-5 -25L0 -21L6 -24L7 -19Q22 -17 21 -2C39 23 -39 31 -21 -2Z" />
        ) : i === 2 ? (
          <path d="M-24 0Q-24 -18 -6 -20Q-11 -24 -11 -28Q-4 -28 0 -23Q3 -29 10 -28L6 -20Q24 -18 24 0C31 29 -31 29 -24 0Z" />
        ) : i === 3 ? (
          <path d="M-24 -4C-39 28 39 28 24 -4M-5 -18Q0 -20 5 -18" stroke={ink} />
        ) : i === 6 ? (
          <path d="M-27 -25L-12 -20Q0 -24 12 -20L27 -25L25 -10C38 34 -38 34 -25 -10Z" />
        ) : (
          <ellipse rx="25" ry="22" cy="2" />
        )}
      </g>
      {i === 3 && <ellipse rx="24" ry="18" cy="0" fill={fur} />}
      {i === 0 && <path fill={cream} d="M-27 4Q-9 3 0 11Q9 3 27 4Q20 18 0 23Q-20 18 -27 4" />}
      {i === 1 && (
        <>
          <path fill={cream} d="M-24 4Q-12 8 0 6Q12 8 24 4Q24 20 0 20Q-24 20 -24 4" />
          <path d="M-4 12V17H4V12M0 13V17" stroke={ink} fill="white" strokeWidth="1" />
        </>
      )}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {i === 6 && <ellipse cx="11" cy="-1" rx="13" ry="15" fill={cream} />}
          {i === 3 && <circle cx="14" cy="-10" r="9" fill={cream} />}
          {i === 5 && <path d="M14 8l17 -3M14 10l15 3" stroke={ink} strokeWidth="1.1" />}
          <ellipse cx="17" cy={i === 3 ? 1 : 7} rx="4.3" ry="2.7" fill="#fe8191" opacity=".8" />
          <g transform={`translate(${eyeX} ${eyeY})`}>
            <g className="garden-eye">
              <ellipse rx={i === 6 || i === 3 ? 5 : 3.1} ry={i === 6 || i === 3 ? 6 : 4.2} fill="#34172a" />
              <circle cx={-side} cy="-1.6" r={i === 6 || i === 3 ? 1.8 : 1.2} fill="white" />
            </g>
          </g>
        </g>
      ))}
      {i === 2 ? (
        <path
          d="M-10 8Q0 -1 10 8Q0 21 -10 8Z M-9 8Q0 11 9 8"
          stroke="#b94d27"
          fill="#ff922e"
          strokeWidth="1.3"
        />
      ) : i === 3 ? (
        <path d="M-11 5Q0 15 11 5" stroke={ink} strokeWidth="2" fill="none" />
      ) : i === 6 ? (
        <path d="M-6 4Q0 -1 6 4L0 12Z" fill="#ffac32" stroke="#b95826" strokeWidth="1" />
      ) : (
        <>
          <path d="M-6 10Q-4 14 0 10Q4 14 6 10M0 10V7" stroke={ink} fill="none" strokeWidth="1.5" />
          <path d="M-4 5C-3 3 3 3 4 5Q4 8 0 9Q-4 8 -4 5" fill={i === 4 || i === 5 ? '#db6781' : ink} />
        </>
      )}
    </g>
  )
}

function Flower({ index }: { index: number }) {
  const id = useId()
  const petals = [8, 9, 10, 8, 7, 9, 8][index]
  return (
    <svg viewBox="-62 -62 124 157" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'p'} x2=".2" y2="1">
          <stop stopColor="white" />
          <stop offset=".23" stopColor="var(--petal)" />
          <stop offset=".62" stopColor="var(--petal)" />
          <stop offset="1" stopColor="#792659" />
        </linearGradient>
        <linearGradient id={id + 'l'} x2=".25" y2="1">
          <stop stopColor="#ccf486" />
          <stop offset=".4" stopColor="#73d679" />
          <stop offset="1" stopColor="#268c62" />
        </linearGradient>
      </defs>
      <path d="M0 24Q-5 50 0 80" fill="none" stroke="#448e55" strokeWidth="8" />
      <path d="M-1 35Q-5 50 -1 80" fill="none" stroke="#bcf58a" strokeWidth="3" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1) translate(0 ${index % 2 === 0 ? side * 4 : -side * 4})`}>
          <path d="M2 72Q7 46 39 50Q32 76 2 72Z" fill={`url(#${id}l)`} stroke="#236655" strokeWidth="1.6" />
          <path d="M2 72Q19 59 32 54" stroke="#dafaa1" strokeWidth="1.8" fill="none" />
        </g>
      ))}
      <g className="garden-bloom">
        {Array.from({ length: petals }, (_, j) => (
          <g key={j} transform={`rotate(${((j + 0.5) * 360) / petals})`}>
            <ellipse cy="-34" rx={128 / petals} ry="20" fill="#421a52" opacity=".7" />
            <ellipse cy="-34" rx={128 / petals - 1.1} ry="18.8" fill={`url(#${id}p)`} />
            <ellipse cx="-5" cy="-45" rx="2.3" ry="3.3" fill="white" opacity=".64" />
          </g>
        ))}
        <circle r="32" fill="#ffe996" stroke="#fff4cc" strokeWidth="2" />
        <circle r="29" fill="#ffb849" />
        <Friend index={index} />
      </g>
    </svg>
  )
}

export default function Garden({ sound, blocked, stars, onComplete, onNext }: Props) {
  const { s, t } = useGame()
  const [instrument, setInstrument] = useState(25)
  const [labels, setLabels] = useState(true)
  const [colors, setColors] = useState(true)
  const [pitch, setPitch] = useState<number>()
  const [heard, setHeard] = useState<number[]>([])
  const [voice, setVoice] = useState(true)
  const speech = useRef<number | undefined>(undefined)
  useEffect(() => {
    return () => window.clearTimeout(speech.current)
  }, [sound, blocked, voice, s.lang, s.mute])
  const done = heard.length === scale.length
  const active = pitch === undefined ? -1 : scale.indexOf(scale.includes(pitch) ? pitch : pitch - 1)
  const notes = scale.map((p, i) => (i === active ? pitch! : p))

  function play(p: number) {
    if (blocked) return
    sound.note(p, instrument)
    window.clearTimeout(speech.current)
    if (voice && scale.includes(p)) speech.current = window.setTimeout(() => sound.speak(p), 480)
    setPitch(p)
    if (!scale.includes(p) || heard.includes(p)) return
    setHeard([...heard, p])
    if (heard.length + 1 === scale.length) onComplete(3)
  }
  return (
    <section className="ak-garden">
      <div className="ak-panel garden-box">
        <div className="garden-top">
          <div className="garden-hint" role="status">
            {done ? (
              <>
                {t('Visos gėlės pražydo!', 'Every flower bloomed!')}
                <span aria-label={t('Trys žvaigždutės', 'Three stars')}>★★★</span>
              </>
            ) : (
              <>
                <Flower2 size={21} />
                {t('Paliesk visas gėles!', 'Tap every flower!')}
                <span>{heard.length} / 7</span>
              </>
            )}
          </div>
          {done && (
            <button className="btn primary" disabled={blocked} onClick={onNext}>
              {t('Toliau', 'Next')}
              <ArrowRight size={17} />
            </button>
          )}
          <div className="garden-options">
            <label>
              <Music2 size={17} />
              <select
                aria-label={t('Instrumentas', 'Instrument')}
                disabled={blocked}
                value={instrument}
                onChange={(event) => {
                  const id = Number(event.target.value)
                  setInstrument(id)
                  void sound.prepare([id]).catch(() => {})
                }}
              >
                {instruments.map(({ id, cost, name }) => (
                  <option key={id} value={id} disabled={stars < cost}>
                    {name[s.lang]}
                    {stars < cost ? ' · ' + cost + ' ★' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
            <button
              aria-pressed={voice}
              disabled={blocked}
              onClick={() => setVoice(!voice)}
              aria-label={t('Ištarti natą', 'Speak note names')}
            >
              <Speech size={18} />
              <span>{t('Balsas', 'Voice')}</span>
            </button>
            <button
              aria-pressed={labels}
              disabled={blocked}
              onClick={() => setLabels(!labels)}
              aria-label={t('Natų pavadinimai', 'Note names')}
            >
              <Type size={17} />
              <span>{t('Natos', 'Names')}</span>
            </button>
            <button
              aria-pressed={colors}
              disabled={blocked}
              onClick={() => setColors(!colors)}
              aria-label={t('Spalvos', 'Colors')}
            >
              <Palette size={17} />
              <span>{t('Spalvos', 'Colors')}</span>
            </button>
          </div>
        </div>
        <div className="garden-bed">
          {scale.map((p, i) => {
            const name = noteName(p, false, s.lang)
            const visited = heard.includes(p)
            return (
              <button
                key={p}
                className={'garden-flower' + (p === pitch ? ' selected' : '')}
                disabled={blocked}
                style={
                  { '--petal': colors ? noteColor(p) : '#f8e6bf', '--phase': -i * 1.1 + 's' } as CSSProperties
                }
                aria-label={friends[i][s.lang] + ' · ' + name + (visited ? t(' · išgirsta', ' · heard') : '')}
                onClick={() => play(p)}
              >
                <Flower index={i} />
                {visited && (
                  <i aria-hidden>
                    <Check size={16} />
                  </i>
                )}
                {labels && (
                  <b>
                    {name}
                    <small>{letter(p)[0]}</small>
                  </b>
                )}
              </button>
            )
          })}
        </div>
        <div className="ak-paper garden-staff">
          <Staff alignColumns notes={notes} active={active} labels={labels} colors={colors} />
        </div>
      </div>
      <Piano
        low={60}
        high={71}
        onNote={play}
        disabled={blocked}
        highlight={pitch}
        labels={labels}
        colors={colors}
      />
    </section>
  )
}
