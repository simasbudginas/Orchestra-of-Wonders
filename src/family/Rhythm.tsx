import { useEffect, useState } from 'react'
import { ArrowRight, Check, Drum, Ear, Play, RotateCcw, Send, Square, Trophy } from 'lucide-react'
import { useGame } from '../ui'
import { award, blankScores, rhythmScore, type RoundProps } from './games'
import useSequence from './useSequence'

const emptyBar = () => Array<boolean>(8).fill(false)
type Phase = 'create' | 'listen' | 'answer' | 'feedback'
type Track = 'pattern' | 'answer' | 'tap'

export default function Rhythm({ players, sound, blocked, onScores, onFinish }: RoundProps) {
  const { t } = useGame()
  const [phase, setPhase] = useState<Phase>('create')
  const [scores, score] = useState(() => blankScores(players.length))
  const [turn, advance] = useState(0)
  const [pattern, write] = useState(emptyBar)
  const [answer, fill] = useState(emptyBar)
  const [track, listenTo] = useState<Track>('pattern')
  const { play, playing, step, error, stop } = useSequence(sound, blocked)
  const owner = turn % players.length
  const copying = (owner + 1) % players.length
  const creating = phase === 'create'
  const player = players[creating ? owner : copying]
  const bar = creating ? pattern : answer
  const update = creating ? write : fill
  const active = creating ? owner : copying
  const editable = creating || phase === 'answer'
  const tapping = playing && track === 'tap'
  const beat = tapping ? step - 2 : step
  const timing = [0.64, 0.52, 0.4][players[copying].level]
  const last = turn === players.length - 1
  const points = 2 * rhythmScore(pattern, answer)
  useEffect(() => {
    onScores(scores, active)
  }, [scores, active, onScores])

  function toggle(i: number) {
    if (blocked || !editable || playing) return
    if (!bar[i]) sound.note(38, 24, 0.24)
    update(bar.map((value, j) => (j === i ? !value : value)))
  }
  function tap() {
    if (!tapping || beat < 0 || blocked) return
    sound.note(38, 24, 0.24)
    update((old) => old.map((on, i) => i === beat || on))
  }
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (blocked || event.metaKey || event.altKey || event.ctrlKey || event.repeat || event.defaultPrevented)
        return
      if (tapping && event.code === 'Space') {
        event.preventDefault()
        tap()
      }
      if (/^[1-8]$/.test(event.key)) toggle(Number(event.key) - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function playBar(which: Track) {
    listenTo(which)
    const start = which === 'tap' ? 2 : 0
    const target = which === 'pattern' ? pattern : answer
    void play(
      8 + start,
      timing,
      (i, delay) => {
        const b = i - start
        if (which === 'tap' && i === 0) update(emptyBar())
        sound.note(42, 24, 0.2, delay, b % 4 === 0 ? 0.85 : 0.45)
        if (which !== 'tap' && target[b]) sound.note(38, 24, 0.26, delay)
      },
      () => {
        if (phase === 'listen') setPhase('answer')
      },
      [24],
    )
  }
  function next() {
    if (blocked || playing) return
    stop()
    if (creating) return setPhase('listen')
    if (phase === 'answer') {
      score(award(scores, copying, points))
      setPhase('feedback')
    } else if (last) onFinish(scores)
    else {
      advance(turn + 1)
      write(emptyBar())
      fill(emptyBar())
      setPhase('create')
    }
  }
  const message = error
    ? t('Paliesk „Klausytis“ dar kartą.', 'Try playing the beat again.')
    : tapping
      ? beat < 0
        ? t('Pasiruošk…', 'Get ready…')
        : t('Mušk ritmą!', 'Tap the beat!')
      : creating
        ? player.name + t(', sukurk ritmą.', ', make a rhythm.')
        : phase === 'listen'
          ? player.name + t(', įsiklausyk į ritmą.', ', listen to the rhythm.')
          : phase === 'answer'
            ? t('Atkurk išgirstą ritmą.', 'Rebuild the rhythm you heard.')
            : player.name + '  +' + points
  return (
    <div className="fm-panel fm-board">
      <div className="fm-turn">
        <span>
          {players[owner].name} → {players[copying].name}
        </span>
        <span>
          {turn + 1} / {players.length}
        </span>
      </div>
      <h2 className="fm-title" role="status">
        {message}
      </h2>
      <p>
        {tapping
          ? t(
              'Bakstelėk būgną arba spausk tarpo klavišą, kol langelis šviečia.',
              'Tap the drum or press Space while a beat is lit.',
            )
          : editable
            ? t(
                'Pažymėk dūžius langeliuose arba klavišais 1–8. Tušti langeliai reiškia pauzes.',
                'Choose drum hits by tapping the squares or pressing 1–8. Leave gaps for rests.',
              )
            : phase === 'feedback'
              ? t(
                  'Žalios žymės rodo atitikusius dūžius, rausvos – skirtumus.',
                  'Green marks match, pink marks show differences.',
                )
              : t(
                  'Girdėsi aštuonis tiksėjimus. Prisimink, kada skamba būgnas.',
                  'Listen for the drum over eight ticks. Remember which beats it plays on.',
                )}
      </p>
      <div className="fm-pattern">
        {bar.map((hit, i) => {
          const revealed =
            phase === 'feedback' ||
            (!creating && player.level === 0 && phase === 'answer') ||
            (!creating && player.level < 2 && track === 'pattern' && i === beat)
          const matching = phase === 'feedback' && (hit || pattern[i])
          return (
            <button
              key={i}
              className={
                (hit ? 'filled ' : '') +
                (beat === i ? 'current ' : '') +
                (matching ? (hit === pattern[i] ? 'matched' : 'different') : '')
              }
              disabled={blocked || playing || !editable}
              aria-pressed={hit}
              aria-keyshortcuts={String(i + 1)}
              aria-label={
                t('Dūžis ', 'Beat ') +
                (i + 1) +
                (revealed && pattern[i] ? t(' · pavyzdys', ' · original beat') : '')
              }
              onClick={() => toggle(i)}
            >
              <small>{i + 1}</small>
              {hit ? <Drum /> : <span>·</span>}
              {revealed && pattern[i] && <i />}
            </button>
          )
        })}
      </div>
      <div className="fm-flow">
        {playing ? (
          <>
            {tapping && (
              <button
                className="btn primary fm-tap"
                aria-keyshortcuts="Space"
                onPointerDown={(e) => {
                  if (!e.button) tap()
                }}
                onClick={(e) => {
                  if (e.detail === 0) tap()
                }}
              >
                <Drum />
                {t('Būgnas', 'Drum')}
              </button>
            )}
            <button className="btn" onClick={stop}>
              <Square />
              {t('Stabdyti', 'Stop')}
            </button>
          </>
        ) : (
          <>
            <button
              className={'btn' + (phase === 'listen' ? ' primary' : '')}
              disabled={blocked || (creating && !pattern.some(Boolean))}
              onClick={() => playBar('pattern')}
            >
              <Ear />
              {creating || phase === 'listen' ? t('Klausytis', 'Listen') : t('Pavyzdys', 'Original')}
            </button>
            {!creating && phase !== 'listen' && (
              <button
                className="btn"
                disabled={blocked || !answer.some(Boolean)}
                onClick={() => playBar('answer')}
              >
                <Play />
                {t('Mano ritmas', 'My rhythm')}
              </button>
            )}
            {editable && (
              <button className="btn" onClick={() => playBar('tap')} disabled={blocked}>
                <Drum />
                {t('Įmušti ritmą', 'Tap a rhythm')}
              </button>
            )}
            {editable && bar.some(Boolean) && (
              <button
                className="round"
                disabled={blocked}
                aria-label={t('Išvalyti', 'Clear')}
                onClick={() => update(emptyBar())}
              >
                <RotateCcw />
              </button>
            )}
            {phase !== 'listen' && (
              <button
                className="btn primary"
                disabled={blocked || (editable && !bar.some(Boolean))}
                onClick={next}
              >
                {creating ? (
                  <>
                    <Send />
                    {t('Perduoti', 'Pass it on')}
                  </>
                ) : phase === 'answer' ? (
                  <>
                    <Check />
                    {t('Tikrinti', 'Check')}
                  </>
                ) : last ? (
                  <>
                    <Trophy />
                    {t('Rezultatai', 'Results')}
                  </>
                ) : (
                  <>
                    {t('Toliau', 'Next')}
                    <ArrowRight />
                  </>
                )}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
