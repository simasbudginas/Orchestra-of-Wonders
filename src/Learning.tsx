import { asset } from './assets.ts'
import { lazy, Suspense, useState, useRef, useEffect } from 'react'
import { Check, ChevronRight, Ear, Gauge, Music, Play, RotateCcw, Square, Volume2 } from 'lucide-react'
import { audio } from './music'
import { families, instruments, narrate, replaySentence, setVoiceSpeed, stopVoice } from './instruments'
import { narrationLines } from './content/sentences'
import { Modal, Tabs, useGame } from './ui'
const Viewer = lazy(() => import('./Viewer'))

function Thumb({ id }: { id: number }) {
  return <img alt="" src={asset('/thumbs/' + id + '.webp')} />
}
export function Catalog() {
  const {
    s: { lang: l },
    t,
    open,
  } = useGame()
  return (
    <Modal title={t('Instrumentai', 'Instruments')} wide>
      <div className="library">
        <button className="btn primary" onClick={() => open('quiz')}>
          <Ear />
          {t('Klausos iššūkis', 'Listening challenge')}
          <ChevronRight />
        </button>
        {families.map((name, i) => (
          <section key={i}>
            <h3>{name[l]}</h3>
            <div className="thumbnails">
              {instruments
                .filter((x) => x.family === i)
                .map((x) => (
                  <button key={x.id} onClick={() => open(x.id)}>
                    <Thumb id={x.id} />
                    {x.name[l]}
                  </button>
                ))}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  )
}

export function Profile({ id }: { id: number }) {
  const { s, set, t, update, p } = useGame()
  const item = instruments[id]
  const lines = narrationLines(item, s.lang)
  const [sentence, setSentence] = useState(0)
  const [phase, setPhase] = useState<'voice' | 'solo' | 'off' | 'error'>('off')
  const seq = useRef(0)
  function stop() {
    ++seq.current
    stopVoice()
    audio.stopDemo()
  }
  async function play(voice: boolean) {
    stop()
    const ticket = seq.current
    try {
      if (voice && s.voice && !s.mute) {
        setPhase('voice')
        setSentence(0)
        await narrate(id, s.lang, s.voice, {
          speed: s.voiceSpeed,
          onTime: (time) =>
            setSentence(lines.reduce((current, line, i) => (line.start <= time ? i : current), 0)),
        })
      }
      if (ticket !== seq.current) return
      setPhase('solo')
      await audio.soloDemo(id)
      if (ticket === seq.current) setPhase('off')
    } catch {
      if (ticket === seq.current) setPhase('error')
    }
  }
  useEffect(() => {
    if (!p.heard.includes(id)) update({ heard: [...p.heard, id] })
    void play(true)
    return stop
  }, [id, s.lang])
  return (
    <Modal title={item.name[s.lang]} wide>
      <div className="profile">
        <div className="viewer">
          <Suspense fallback={<Thumb id={id} />}>
            <Viewer id={id} lang={s.lang} playing={phase === 'solo'} reduced={s.reduced} />
          </Suspense>
        </div>
        <section>
          <h3>{families[item.family][s.lang]}</h3>
          <p className="narration-text">
            {lines.map(({ text, start }, i) => (
              <span key={start} aria-current={phase === 'voice' && i === sentence ? 'true' : undefined}>
                {i ? ' ' : ''}
                {text}
              </span>
            ))}
          </p>
          <div className="narration-tools">
            <label>
              <Gauge size={17} />
              {t('Balso greitis', 'Voice speed')}
              <select
                value={s.voiceSpeed}
                onChange={(e) => {
                  const voiceSpeed = Number(e.currentTarget.value)
                  setVoiceSpeed(voiceSpeed)
                  set({ voiceSpeed })
                }}
              >
                {[0.8, 0.9, 1, 1.1, 1.2].map((rate) => (
                  <option value={rate} key={rate}>
                    {String(rate).replace('.', s.lang ? '.' : ',')}×
                  </option>
                ))}
              </select>
            </label>
            <button disabled={phase !== 'voice'} onClick={() => replaySentence(lines[sentence].start)}>
              <RotateCcw size={16} />
              {t('Pakartoti sakinį', 'Repeat sentence')}
            </button>
          </div>
          <div className="row">
            {phase === 'voice' || phase === 'solo' ? (
              <button
                className="btn"
                onClick={() => {
                  stop()
                  setPhase('off')
                }}
              >
                <Square size={15} fill="currentColor" />
                {t('Stabdyti', 'Stop')}
              </button>
            ) : (
              <button className="btn" disabled={s.mute || !s.voice} onClick={() => play(true)}>
                <Volume2 />
                {t('Pasakojimas', 'Narration')}
              </button>
            )}
            <button className="btn primary" disabled={s.mute || !s.volume} onClick={() => play(false)}>
              <Music />
              {phase === 'voice' ? t('Pereiti prie solo', 'Skip to solo') : t('Groti solo', 'Play solo')}
            </button>
          </div>
          {phase === 'error' && (
            <small role="alert">
              {t('Garso įkelti nepavyko. Bandyk dar kartą.', 'Could not load audio. Please try again.')}
            </small>
          )}
          {s.mute && <small>{t('Garsas išjungtas.', 'Sound is muted.')}</small>}
        </section>
      </div>
    </Modal>
  )
}

function sample<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}
function mixed(list: number[]) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[j], copy[i]] = [copy[i], copy[j]]
  }
  return copy
}
const low = [2, 3, 8, 10, 13, 15, 16]
const high = [0, 5, 6, 9, 22, 26]
function question(mode: number, previous?: number) {
  const pool = mode === 2 ? [...low, ...high] : instruments.map((i) => i.id)
  const id = sample(pool.filter((i) => i !== previous))
  const correct = mode === 0 ? id : mode === 1 ? instruments[id].family : +high.includes(id)
  const choices =
    mode === 2
      ? [0, 1]
      : mixed([
          correct,
          ...mixed((mode === 1 ? [0, 1, 2, 3, 4] : pool).filter((i) => i !== correct)).slice(0, 3),
        ])
  return { id, choices, correct }
}
export function Quiz() {
  const { s, t, p, update, set } = useGame()
  const [mode, choose] = useState(0)
  const [round, change] = useState(() => question(0))
  const [guess, answer] = useState<number>()
  const [failed, error] = useState(false)
  const { id, choices, correct } = round
  const won = correct === guess
  const part = instruments[id]
  function listen() {
    error(false)
    audio.soloDemo(id).catch(() => error(true))
  }
  useEffect(() => {
    listen()
    return () => audio.stopDemo()
  }, [round])
  function next(m: number) {
    choose(m)
    answer(undefined)
    change(question(m, id))
  }
  return (
    <Modal title={t('Klausos iššūkis', 'Listening challenge')}>
      <div className="quiz">
        <Tabs
          options={[t('Tembras', 'Timbre'), t('Šeima', 'Family'), t('Registras', 'Register')]}
          label={t('Užduotis', 'Challenge')}
          index={mode}
          select={next}
        />
        <h3>
          {
            [
              t('Koks instrumentas groja?', 'Which instrument is playing?'),
              t('Kuri tai šeima?', 'Which family is this?'),
              t('Koks instrumento registras?', 'Which register do you hear?'),
            ][mode]
          }
        </h3>
        <button
          className="btn"
          onClick={() => {
            if (s.mute || s.volume === 0) set({ mute: false, volume: s.volume || 0.7 })
            listen()
          }}
        >
          <RotateCcw />
          {failed
            ? t('Bandyti dar kartą', 'Try again')
            : s.mute || !s.volume
              ? t('Įjungti garsą', 'Enable sound')
              : t('Klausytis dar kartą', 'Listen again')}
        </button>
        <div className="answers">
          {choices.map((i) => (
            <button
              key={i}
              disabled={won}
              className={'btn ' + (i === guess ? (won ? 'right' : 'wrong') : '')}
              onClick={() => {
                answer(i)
                if (i === correct) {
                  audio.stopDemo()
                  audio.chime()
                  update({ quiz: p.quiz + 1 })
                }
              }}
            >
              {mode === 0 ? (
                <>
                  <Thumb id={i} />
                  {instruments[i].name[s.lang]}
                </>
              ) : mode === 1 ? (
                families[i][s.lang]
              ) : i ? (
                t('Aukštas', 'High')
              ) : (
                t('Žemas', 'Low')
              )}
            </button>
          ))}
        </div>
        <div role="status">
          {won ? (
            <>
              <h3>
                <Check />
                {part.name[s.lang]} · {families[part.family][s.lang]}
              </h3>
              <p>{part.intro[s.lang].split(/[.!?] /)[1]}.</p>
              <button className="btn primary" onClick={() => next(mode)}>
                <Play />
                {t('Kita užduotis', 'Next question')}
              </button>
            </>
          ) : guess != null ? (
            t('Beveik! Paklausyk ir bandyk dar kartą.', 'Almost! Listen and try again.')
          ) : null}
        </div>
      </div>
    </Modal>
  )
}
