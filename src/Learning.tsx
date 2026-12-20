import { recordBest, readBest, formatDate } from './village/records'
import { asset } from './assets.ts'
import { lazy, Suspense, useState, useRef, useEffect } from 'react'
import {
  Check,
  ChevronRight,
  Ear,
  Gauge,
  Guitar,
  MicVocal,
  Music,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'
import { audio } from './music'
import { families, instruments, narrate, replaySentence, setVoiceSpeed, stopVoice } from './instruments'
import { narrationLines } from './content/sentences'
import { Modal, Tabs, useGame } from './ui'
import { soundLessons } from './content/soundLessons'
export { SoundLesson } from './SoundLesson'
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
        <button
          className="btn primary"
          onClick={() => {
            void audio.unlock().catch(() => {})
            open('quiz')
          }}
        >
          <Ear />
          {t('Klausos iššūkis', 'Listening challenge')}
          <ChevronRight />
        </button>
        <div className="try-lessons">
          <button className="btn" onClick={() => open('guitar')}>
            <Guitar />
            {soundLessons.guitar.title[l]}
          </button>
          <button className="btn" onClick={() => open('voice')}>
            <MicVocal />
            {soundLessons.voice.title[l]}
          </button>
        </div>
        {families.map((name, i) => (
          <section key={i}>
            <h3>{name[l]}</h3>
            <div className="thumbnails">
              {instruments
                .filter((x) => x.family === i)
                .map((x) => (
                  <button
                    key={x.id}
                    onClick={() => {
                      void audio.unlock().catch(() => {})
                      open(x.id)
                    }}
                  >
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
  const [phase, setPhase] = useState<'voice' | 'preparing' | 'solo' | 'off' | 'error'>('off')
  const seq = useRef(0)
  function stop() {
    ++seq.current
    stopVoice()
    audio.stopDemo()
  }
  async function play(voice: boolean) {
    stop()
    const ticket = seq.current
    // Decode the sample during narration, before handing over to the instrument.
    const ready = audio.primeLesson(id).then(
      () => true,
      () => false,
    )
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
      setPhase('preparing')
      const available = await ready
      if (ticket !== seq.current) return
      if (!available) return setPhase('error')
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
    const hide = () => {
      if (document.hidden) {
        stop()
        setPhase('off')
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      stop()
    }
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
            {phase === 'voice' || phase === 'solo' || phase === 'preparing' ? (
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
          {phase === 'preparing' && (
            <small role="status">{t('Ruošiame garsą…', 'Getting the sound ready…')}</small>
          )}
          {id === 15 && (
            <small>
              {t(
                'Šis pavyzdys sukurtas iš trombono įrašų ir tik primena eufoniją.',
                'This example approximates the euphonium with processed trombone recordings.',
              )}
            </small>
          )}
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
// Keep the modeled euphonium available in the catalog, but use actual
// recordings in recognition questions and as distractors.
const recorded = instruments.map((i) => i.id).filter((id) => id !== 15)
const low = [2, 3, 8, 10, 13, 16]
const high = [0, 5, 6, 9, 22, 26]
function question(mode: number, previous?: number) {
  const pool = mode === 2 ? [...low, ...high] : recorded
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
  const { s, t, p, update, set, musician } = useGame()
  const [chain, count] = useState(0)
  const [celebrate, beat] = useState(false)
  const best = readBest(musician, 'instruments')
  const [mode, choose] = useState(0)
  const [round, change] = useState(() => question(0))
  const [guess, answer] = useState<number>()
  const [sound, setSound] = useState<'loading' | 'ready' | 'error' | 'stopped'>('loading')
  const seq = useRef(0)
  const replay = useRef<HTMLButtonElement>(null)
  const { id, choices, correct } = round
  const won = correct === guess
  const part = instruments[id]
  async function listen() {
    const ticket = ++seq.current
    audio.stopDemo()
    setSound('loading')
    try {
      await audio.primeLesson(id)
      if (ticket !== seq.current) return
      setSound('ready')
      await audio.soloDemo(id)
    } catch {
      if (ticket === seq.current) setSound('error')
    }
  }
  useEffect(() => {
    if (s.mute || !s.volume) setSound('stopped')
    else void listen()
    const hide = () => {
      if (document.hidden) {
        seq.current++
        audio.stopDemo()
        setSound('stopped')
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      seq.current++
      audio.stopDemo()
    }
  }, [round])
  function next(m: number) {
    beat(false)
    setSound('loading')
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
          <small className="quiz-chain">
            {t('Iš eilės', 'In a row')} {chain}
            {best && (
              <>
                {' '}
                · {celebrate ? t('Rekordas!', 'New best!') : t('Geriausia', 'Best')} {best.score} ·{' '}
                <time dateTime={best.at}>{formatDate(best.at, s.lang)}</time>
              </>
            )}
          </small>
        </h3>
        <button
          ref={replay}
          className="btn"
          aria-busy={sound === 'loading'}
          onClick={() => {
            if (s.mute || s.volume === 0) set({ mute: false, volume: s.volume || 0.7 })
            listen()
          }}
        >
          <RotateCcw />
          {sound === 'loading'
            ? t('Ruošiame garsą…', 'Getting the sound ready…')
            : sound === 'error'
              ? t('Bandyti dar kartą', 'Try again')
              : s.mute || !s.volume
                ? t('Įjungti garsą', 'Enable sound')
                : t('Klausytis dar kartą', 'Listen again')}
        </button>
        <div className="answers">
          {choices.map((i) => (
            <button
              key={i}
              disabled={won || sound !== 'ready'}
              className={'btn ' + (i === guess ? (won ? 'right' : 'wrong') : '')}
              onClick={() => {
                answer(i)
                if (i !== correct) count(0)
                if (i === correct) {
                  if (guess === undefined) {
                    count(chain + 1)
                    beat(recordBest(musician, 'instruments', chain + 1))
                  }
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
              <button
                className="btn primary"
                onClick={() => {
                  replay.current?.focus({ preventScroll: true })
                  next(mode)
                }}
              >
                <Play />
                {t('Kita užduotis', 'Next question')}
              </button>
            </>
          ) : sound === 'error' ? (
            t('Patikrink ryšį ir bandyk dar kartą.', 'Check your connection and try again.')
          ) : guess != null ? (
            t('Beveik! Paklausyk ir bandyk dar kartą.', 'Almost! Listen and try again.')
          ) : null}
        </div>
      </div>
    </Modal>
  )
}
