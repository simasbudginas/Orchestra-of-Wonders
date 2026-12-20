import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Ear, Hand, Mic, RotateCcw, Square, Trophy } from 'lucide-react'
import { useGame } from '../ui'
import { award, blankScores, type RoundProps } from './games'
import { kits } from './relay'
import { clapCall, compareClaps, hearClaps } from './claps'
import useSequence from './useSequence'
import './claps.css'

type Props = Omit<RoundProps, 'onFinish'> & {
  kit: number
  back: () => void
  onFinish: (totals: number[], rounds: number) => void
}
type Phase = 'listen' | 'ready' | 'request' | 'calibrate' | 'count' | 'echo' | 'done'

export default function ClapEcho({
  players,
  blocked,
  sound,
  kit,
  onFinish,
  onScores,
  back,
  series,
  onLap,
}: Props) {
  const { t } = useGame()
  const [scores, score] = useState(() => blankScores(players.length))
  const [turn, nextTurn] = useState(0)
  const active = turn % players.length
  const round = (series.carry.rhythm?.rounds ?? 0) + Math.floor(turn / players.length) + 1
  const player = players[active]
  const { beats, beatMs } = clapCall(player.level, round)
  const { play, playing, step, error, stop } = useSequence(sound, blocked)
  const [phase, setPhase] = useState<Phase>('listen')
  const [mic, showMic] = useState(false)
  const [unavailable, warn] = useState(false)
  const [count, display] = useState(0)
  const [reply, show] = useState<number[]>([])
  const release = useRef<() => void>(undefined)
  const timing = useRef<number>(undefined)
  const start = useRef<number>(undefined)
  const sounds = useRef<number[]>([])
  const { pitch, id } = kits[kit][38]
  const result = compareClaps(beats, beatMs, reply)
  const finished = phase === 'done'
  const responding = phase === 'echo' || phase === 'count' || phase === 'request' || phase === 'calibrate'
  function close() {
    release.current?.()
    release.current = undefined
    clearInterval(timing.current)
    start.current = undefined
    showMic(false)
  }
  function cancel() {
    close()
    stop()
    setPhase('listen')
    show([])
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) cancel()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', cancel)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', cancel)
      close()
    }
  }, [stop])
  useEffect(() => {
    if (blocked) cancel()
  }, [blocked])
  useEffect(() => {
    onScores(scores, active)
  }, [scores, active, onScores])

  function listen() {
    show([])
    setPhase('listen')
    void play(
      8,
      beatMs / 2000,
      (i, delay) => {
        if (beats.includes(i / 2)) sound.note(pitch, id, 0.25, delay)
      },
      () => setPhase('ready'),
      [id],
    )
  }
  function hit(time: number) {
    if (start.current === undefined || time < start.current - 100 || blocked) return
    const hits = sounds.current
    if (hits.length >= 12 || time - (hits[hits.length - 1] ?? -Infinity) < 140) return
    hits.push(time)
    show(hits.slice())
    if (!release.current) sound.note(pitch, id, 0.2)
  }
  useEffect(() => {
    function tap(event: KeyboardEvent) {
      if (
        phase !== 'echo' ||
        mic ||
        !['Space', 'KeyA'].includes(event.code) ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return
      event.preventDefault()
      if (!event.repeat) hit(performance.now())
    }
    window.addEventListener('keydown', tap)
    return () => window.removeEventListener('keydown', tap)
  })
  function respond(useMic: boolean) {
    if (blocked || playing || responding) return
    close()
    sound.stop()
    show([])
    sounds.current = []
    warn(false)
    function begin() {
      const prep = useMic ? 720 : 0
      const zero = performance.now() + prep + beatMs * 3
      start.current = zero
      showMic(useMic)
      function update() {
        const since = performance.now() - zero
        if (since < -beatMs * 3) return setPhase('calibrate')
        if (since >= 4.5 * beatMs) {
          close()
          setPhase('done')
          return
        }
        display(since < 0 ? Math.ceil(-since / beatMs) : Math.min(4, Math.floor(since / beatMs) + 1))
        setPhase(since < 0 ? 'count' : 'echo')
      }
      timing.current = window.setInterval(update, 25)
      update()
    }
    if (!useMic) return begin()
    setPhase('request')
    release.current = hearClaps(begin, hit, () => {
      close()
      warn(true)
      setPhase('ready')
    })
  }
  function accept(finish: boolean) {
    const total = award(scores, active, result.points)
    if (finish) return onFinish(total, round)
    if (active === players.length - 1) onLap(total, round)
    score(total)
    nextTurn(turn + 1)
    cancel()
  }

  const headline = playing
    ? t('Klausykis', 'Listen')
    : phase === 'listen'
      ? t('Plojimų aidas', 'Clap echo')
      : phase === 'request'
        ? t('Laukiame leidimo…', 'Waiting for permission…')
        : phase === 'calibrate'
          ? t('Tylos akimirką…', 'A moment of quiet…')
          : phase === 'count'
            ? t('Pasiruošk', 'Get ready') + ' · ' + count
            : phase === 'echo'
              ? (mic ? t('Plok!', 'Clap!') : t('Paliesk!', 'Tap!')) + ' · ' + count
              : finished
                ? result.exact
                  ? t('Ritmai sutapo!', 'Rhythms match!')
                  : t('Palygink ritmus', 'Compare the rhythms')
                : t('Tavo eilė!', 'Your turn!')
  const tip = error
    ? t('Bandyk dar kartą.', 'Try again.')
    : unavailable
      ? t('Mikrofonas nepasiekiamas. Rinkis lietimą.', 'Microphone unavailable. Choose tapping.')
      : finished
        ? reply.length === 0
          ? t('Garso negirdėjau. Pamėgink paliesti.', 'No beats detected. Try tapping.')
          : t('Sutapo', 'Matched') +
            ' ' +
            result.hits +
            ' / ' +
            beats.length +
            ' · ' +
            t('Užfiksuota', 'Detected') +
            ' ' +
            reply.length
        : phase === 'request'
          ? t('Gali rinktis ir lietimą.', 'You can also use touch.')
          : responding
            ? mic
              ? t('Plok po trijų ženklų.', 'Clap after three counts.')
              : t(
                  'Po trijų ženklų liesk delną arba spausk tarpo klavišą.',
                  'After three counts tap the hand or press Space.',
                )
            : phase === 'ready'
              ? t('Pakartok ritmą po trijų ženklų.', 'Echo the rhythm after three counts.')
              : t('Įsimink, kada skamba garsai.', 'Remember when the sounds play.')
  return (
    <section className="fm-panel clap-echo">
      <div className="clap-head">
        <button onClick={back} aria-label={t('Grįžti prie instrumentų', 'Back to instruments')}>
          <ArrowLeft />
        </button>
        <strong>
          {player.name} · {t('Ratas', 'Round')} {round}
        </strong>
        {mic && (
          <b role="status">
            <Mic />
            {t('Įjungtas', 'Live')}
          </b>
        )}
      </div>
      <h2 className="fm-title" role="status">
        {headline}
      </h2>
      <p>{tip}</p>
      <div className="clap-beats" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <i
            key={i}
            className={
              (playing && Math.floor(step / 2) === i) || (phase === 'echo' && count === i + 1) ? 'lit' : ''
            }
          >
            {i + 1}
          </i>
        ))}
      </div>
      <div className="clap-timing">
        {(finished || playing) && (
          <div>
            <Ear />
            {beats.map((beat, i) => (
              <i
                key={i}
                className="note"
                style={{
                  left: (beat / 4) * 100 + '%',
                  visibility: finished || step >= beat * 2 ? 'visible' : 'hidden',
                }}
              />
            ))}
          </div>
        )}
        {(phase === 'echo' || finished) && (
          <div>
            <Hand />
            {reply.map((at, i) => (
              <i
                key={i}
                className="tap"
                style={{ left: Math.min(100, ((at - reply[0]) / beatMs) * 25) + '%' }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="clap-controls fm-flow">
        {responding || playing ? (
          <>
            {(phase === 'count' || phase === 'echo') && !mic && (
              <button
                className="btn primary clap-pad"
                onPointerDown={(e) => {
                  e.preventDefault()
                  hit(performance.now())
                }}
                onClick={(e) => {
                  if (e.detail === 0) hit(performance.now())
                }}
              >
                <Hand />
                {t('Paliesk', 'Tap')}
              </button>
            )}
            <button className="btn" onClick={cancel}>
              <Square />
              {t('Stabdyti', 'Stop')}
            </button>
          </>
        ) : (
          <>
            <button
              className={phase === 'listen' ? 'btn primary' : 'btn'}
              onClick={listen}
              disabled={blocked}
            >
              {finished ? <RotateCcw /> : <Ear />}
              {finished ? t('Kartoti', 'Retry') : t('Klausytis', 'Listen')}
            </button>
            {(phase === 'ready' || (finished && !reply.length)) && (
              <>
                <button className="btn primary" disabled={blocked} onClick={() => respond(false)}>
                  <Hand />
                  {t('Liesiu', 'Tap along')}
                </button>
                <button className="btn" disabled={blocked} onClick={() => respond(true)}>
                  <Mic />
                  {t('Įjungti mikrofoną', 'Use microphone')}
                </button>
              </>
            )}
            {finished && reply.length > 0 && (
              <>
                {active === players.length - 1 && (
                  <button className="btn" onClick={() => accept(true)}>
                    <Trophy />
                    {t('Rezultatai', 'Results')}
                  </button>
                )}
                <button className="btn primary" onClick={() => accept(false)}>
                  {t('Toliau', 'Next')}
                  <ArrowRight />
                </button>
              </>
            )}
          </>
        )}
      </div>
      {(phase === 'ready' || phase === 'request' || mic) && (
        <small>
          {t(
            'Garsas tikrinamas tik čia. Jo nesaugome.',
            'Sound is checked on this device only. Nothing is recorded.',
          )}
        </small>
      )}
      {finished && !result.exact && (
        <small>
          {t(
            'Triukšmas gali trukdyti. Pabandyk dar sykį arba paliesk.',
            'Noise can interfere. Try again or tap instead.',
          )}
        </small>
      )}
    </section>
  )
}
