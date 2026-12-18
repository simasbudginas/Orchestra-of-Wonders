import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleDot,
  Ear,
  Infinity,
  Music2,
  Play,
  RotateCcw,
  Send,
  Square,
  Trophy,
  Wand2,
  X,
} from 'lucide-react'
import { useGame } from '../ui'
import { award, blankScores, type RoundProps } from './games'
import {
  compare,
  drums,
  emptyBar,
  idea,
  recordIndex,
  relay,
  steps,
  tempo,
  type Drum,
  type Hit,
} from './relay'
import RelayDrum from './RelayDrum'
import useSequence from './useSequence'
import './relay.css'

type Phase = 'create' | 'listen' | 'answer' | 'feedback'
type Track = 'pattern' | 'answer' | 'tap' | 'lap'
const limits = [1, 3, 5, 10, 0]
const countIn = 4

export default function Rhythm({ players, sound, blocked, onScores, onFinish }: RoundProps) {
  const { t, s } = useGame()
  const [phase, setPhase] = useState<Phase>('create')
  const [scores, score] = useState(() => blankScores(players.length))
  const [turn, advance] = useState(0)
  const [limit, setLimit] = useState(3)
  const [pattern, write] = useState(emptyBar)
  const [answer, fill] = useState(emptyBar)
  const [lap, saveBar] = useState<Hit[][]>([])
  const [track, listenTo] = useState<Track>('pattern')
  const [take, setTake] = useState(emptyBar)
  const [cursor, seek] = useState(0)
  const [flash, light] = useState<Drum>()
  const recorded = useRef(emptyBar())
  const startMs = useRef<number>(undefined)
  const suggestion = useRef(0)
  const fade = useRef<number>(undefined)
  const { play, playing, step, error, stop } = useSequence(sound, blocked)
  const { from, to, round, last } = relay(turn, players.length)
  const creating = phase === 'create'
  const answered = phase === 'feedback'
  const active = creating ? from : to
  const editable = creating || phase === 'answer'
  const bar = creating ? pattern : answer
  const update = creating ? write : fill
  const hasNotes = bar.some(Boolean)
  const tapping = playing && track === 'tap'
  const concert = playing && track === 'lap'
  const lead = tapping || concert || phase === 'listen' ? countIn : 0
  const beat = step - lead
  const index = beat % steps
  const bpm = tempo(round, players[to].level)
  const interval = 30 / bpm
  const result = compare(pattern, answer)
  const end = last && round === limit
  const lapBars = [...lap, pattern]
  const segment = Math.max(0, Math.floor(beat / steps))
  const visible = tapping ? take : concert ? lapBars[segment] : bar
  const playback = track === 'answer' ? answer : track === 'lap' ? lapBars[segment] : pattern
  const ready = playing && beat < 0
  const highlight =
    playing &&
    !tapping &&
    index >= 0 &&
    ((phase !== 'listen' && phase !== 'answer') || track === 'answer' || players[to].level !== 2)
  const soloist = concert ? segment : active
  const drumName = (drum: Drum) =>
    drum === 38 ? t('Mažasis būgnas', 'Snare drum') : t('Didysis būgnas', 'Bass drum')

  useEffect(() => {
    onScores(scores, soloist)
  }, [scores, soloist, onScores])
  useEffect(() => () => clearTimeout(fade.current), [])

  function strike(drum: Drum) {
    sound.note(drum, 24, 0.28)
    light(drum)
    clearTimeout(fade.current)
    fade.current = window.setTimeout(() => light(undefined), 125)
  }
  function toggle(drum: Drum, i: number) {
    if (blocked || !editable || playing) return
    if (bar[i] !== drum) strike(drum)
    update((old) => old.map((hit, j) => (j === i ? (hit === drum ? 0 : drum) : hit)))
    seek((i + 1) % steps)
  }
  function tap(drum: Drum) {
    if (blocked || !editable || (playing && !tapping)) return
    if (tapping) {
      if (startMs.current === undefined) return
      const slot = recordIndex(performance.now() - startMs.current, interval * 1000)
      if (slot < 0) return
      recorded.current[slot] = drum
      setTake(recorded.current.slice())
    } else {
      update((old) => old.map((hit, i) => (i === cursor ? drum : hit)))
      seek((cursor + 1) % steps)
    }
    strike(drum)
  }
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        blocked ||
        !editable ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.repeat ||
        event.defaultPrevented
      )
        return
      if (event.code === 'Space' && !tapping && event.target instanceof HTMLButtonElement) return
      if (['KeyA', 'Space', 'KeyD'].includes(event.code)) {
        event.preventDefault()
        tap(event.code === 'KeyD' ? 36 : 38)
      }
      if (/^[1-8]$/.test(event.key)) toggle(38, Number(event.key) - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function playBar(which: Track, handoff = false) {
    listenTo(which)
    const start = which === 'tap' || which === 'lap' || handoff ? countIn : 0
    const target = which === 'lap' ? lapBars.flat() : which === 'answer' ? answer : pattern
    if (which === 'tap') {
      recorded.current = emptyBar()
      setTake(emptyBar())
      startMs.current = undefined
    }
    void play(
      target.length + start,
      interval,
      (i, delay) => {
        const b = i - start
        if (which === 'tap' && b === 0) startMs.current = performance.now() + delay * 1000 + s.delay
        sound.note(42, 24, 0.16, delay, b < 0 ? 0.86 : b % 2 === 0 ? 0.54 : 0.26)
        if (which !== 'tap' && target[b]) sound.note(target[b], 24, 0.28, delay)
      },
      () => {
        if (handoff) setPhase('answer')
        // Discard incomplete takes on Stop, mute and backgrounding.
        if (which === 'tap' && recorded.current.some(Boolean)) {
          update(recorded.current)
          seek(0)
        }
      },
      [24],
    )
  }
  function pass() {
    setPhase('listen')
    seek(0)
    playBar('pattern', true)
  }
  function check() {
    score(award(scores, to, result.points))
    setPhase('feedback')
    if (result.points === 200) {
      const chord = [60, 64, 67, 72]
      chord.forEach((pitch, i) => sound.note(pitch, 25, 0.26, 0.085 * i, 0.5))
    }
  }
  function next() {
    stop()
    if (end) setLimit(limit + 1)
    saveBar(last ? [] : lapBars)
    advance(turn + 1)
    write(answer)
    fill(emptyBar())
    seek(0)
    setPhase('create')
  }
  function replace(next: Hit[]) {
    update(next)
    seek(0)
  }
  function message() {
    if (error) return t('Pabandyk paleisti dar kartą.', 'Try playing again.')
    if (ready)
      return (
        (concert ? t('Pasiruoškite', 'Get ready') : players[active].name + t(', pasiruošk', ', get ready')) +
        ' · ' +
        Math.min(2, Math.ceil(-beat / 2))
      )
    if (tapping) return t('Mušk ritmą!', 'Play your rhythm!')
    if (concert) return t('Rato koncertas', 'Round performance') + ' · ' + players[segment].name
    if (answered)
      return (result.points === 200 ? t('Tobulai!', 'Perfect!') : players[to].name) + ' +' + result.points
    if (phase === 'listen') return players[to].name + t(', įsiklausyk!', ', listen!')
    if (phase === 'answer') return players[to].name + t(', atkartok ritmą!', ', echo the rhythm!')
    return (
      players[from].name +
      (turn ? t(', pakeisk ritmą!', ', remix the rhythm!') : t(', sukurk ritmą!', ', make a rhythm!'))
    )
  }
  function hint() {
    if (tapping)
      return t(
        'Po keturių tiksėjimų mušk būgnus arba spausk A ir D.',
        'After four ticks tap the drums or press A and D.',
      )
    if (concert) return t('Visų šio rato ritmai iš eilės.', 'All your rhythms from this round, back to back.')
    if (answered) {
      if (result.points === 200)
        return last
          ? t('Visi dūžiai sutampa. Pasiklausyk viso rato!', 'Every hit matches. Listen to the full round!')
          : t('Visi dūžiai sutampa. Perduok ritmą toliau!', 'Every hit matches. Pass the beat on!')
      return [
        t('Tikslūs', 'Correct') + ' ' + result.matches,
        t('Kitas būgnas', 'Other drum') + ' ' + result.changed,
        t('Praleisti', 'Missed') + ' ' + result.missed,
        t('Papildomi', 'Extra') + ' ' + result.extra,
      ].join(' · ')
    }
    if (phase === 'listen')
      return t('Įsimink, kada skamba mažasis ir didysis būgnai.', 'Remember when you hear each drum.')
    if (phase === 'answer')
      return players[to].level === 0
        ? t(
            'Paliesk pažymėtus langelius. Viename stulpelyje telpa vienas dūžis.',
            'Tap the marked pads. Only one hit fits in each column.',
          )
        : t(
            'Pažymėk išgirstus dūžius. Gali perklausyti pavyzdį.',
            'Mark the hits you heard. Replay the pattern if you need to.',
          )
    return turn
      ? t(
          'Pakeisk dūžius langeliuose arba išbandyk naują idėją.',
          'Change some hits on the pads or try a fresh idea.',
        )
      : t(
          'Pažymėk dūžius langeliuose arba įmušk ritmą būgnais.',
          'Mark hits on the pads or record on the drums.',
        )
  }
  return (
    <section className="fm-panel rb-game">
      <div className="rb-top">
        <div className="rb-route">
          <strong className={'seat-' + from}>{players[from].name}</strong>
          <ArrowRight />
          <strong className={'seat-' + to}>{players[to].name}</strong>
        </div>
        {creating && turn === 0 ? (
          <div className="rb-limits" role="group" aria-label={t('Ratų skaičius', 'Number of rounds')}>
            <span>{t('Ratai', 'Rounds')}</span>
            {limits.map((n) => (
              <button
                key={n}
                disabled={blocked || playing}
                aria-label={n ? String(n) : t('Be pabaigos', 'Endless')}
                aria-pressed={limit === n}
                onClick={() => setLimit(n)}
              >
                {n || <Infinity />}
              </button>
            ))}
          </div>
        ) : (
          <span className="rb-progress">
            {t('Ratas', 'Round')} {round} / {limit || '∞'} · {t('Perdavimas', 'Pass')} {from + 1} /{' '}
            {players.length}
          </span>
        )}
      </div>
      <div className="rb-guide">
        <h2 className="fm-title" role="status">
          {message()}
        </h2>
        <p>{hint()}</p>
      </div>
      <div className="rb-kit">
        <div className="rb-measure">
          <small>{bpm} BPM</small>
          {visible.map((_, i) => (
            <span key={i} className={index === i ? 'now' : ''}>
              {i % 2 === 0 ? i / 2 + 1 : '&'}
            </span>
          ))}
        </div>
        {drums.map((drum, d) => {
          const key = d ? 'D' : 'A'
          const pulse = flash === drum || (highlight && playback[index] === drum)
          return (
            <div key={drum} className={'rb-lane rb-' + drum}>
              <button
                type="button"
                className={'rb-drum' + (pulse ? ' pulse' : '')}
                aria-label={drumName(drum)}
                aria-keyshortcuts={key}
                title={drumName(drum) + ' · ' + key}
                disabled={blocked || !editable || (playing && !tapping)}
                onPointerDown={(e) => {
                  if (e.button === 0) tap(drum)
                }}
                onClick={(e) => {
                  if (e.detail === 0) tap(drum)
                }}
              >
                <RelayDrum drum={drum} />
                <kbd>{key}</kbd>
              </button>
              {visible.map((value, i) => {
                const hit = value === drum
                const target = pattern[i] === drum
                const feedback = answered && !concert
                const showHint =
                  (phase === 'answer' && players[to].level === 0) ||
                  (highlight && i === index && track === 'pattern')
                const state = feedback
                  ? hit
                    ? target
                      ? 'correct'
                      : 'wrong'
                    : target
                      ? 'missing'
                      : ''
                  : showHint && !hit && target
                    ? 'hint'
                    : ''
                return (
                  <button
                    key={i}
                    className={[
                      'rb-pad',
                      hit ? 'hit' : '',
                      state,
                      index === i ? 'now' : '',
                      !playing && editable && i === cursor ? 'cursor' : '',
                    ].join(' ')}
                    aria-label={
                      drumName(drum) +
                      ' · ' +
                      (i + 1) +
                      (state === 'hint' || (feedback && target) ? t(' · pavyzdys', ' · target') : '')
                    }
                    aria-pressed={hit}
                    disabled={blocked || playing || !editable}
                    onClick={() => toggle(drum, i)}
                  >
                    {state === 'correct' ? (
                      <Check />
                    ) : state === 'wrong' ? (
                      <X />
                    ) : hit || state ? (
                      <CircleDot />
                    ) : (
                      <i />
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
      <div className="fm-flow rb-actions">
        {playing ? (
          <button className="btn" onClick={stop} disabled={blocked}>
            <Square />
            {t('Stabdyti', 'Stop')}
          </button>
        ) : (
          <>
            <button
              className={'btn' + (phase === 'listen' ? ' primary' : '')}
              disabled={blocked || !pattern.some(Boolean)}
              onClick={() => playBar('pattern', phase === 'listen')}
            >
              <Ear />
              {creating || phase === 'listen' ? t('Klausytis', 'Listen') : t('Pavyzdys', 'Original')}
            </button>
            {(phase === 'answer' || answered) && (
              <button className="btn" disabled={blocked || !hasNotes} onClick={() => playBar('answer')}>
                <Play />
                {t('Mano ritmas', 'My rhythm')}
              </button>
            )}
            {editable && (
              <>
                {creating && (
                  <button
                    className="btn"
                    disabled={blocked}
                    onClick={() => replace(idea(suggestion.current++))}
                  >
                    <Wand2 />
                    {t('Idėja', 'Idea')}
                  </button>
                )}
                <button className="btn" onClick={() => playBar('tap')} disabled={blocked}>
                  <CircleDot />
                  {t('Įmušti ritmą', 'Tap a rhythm')}
                </button>
                <button
                  className="round"
                  disabled={blocked || !hasNotes}
                  aria-label={t('Išvalyti', 'Clear')}
                  onClick={() => replace(emptyBar())}
                >
                  <RotateCcw />
                </button>
                <button
                  className="btn primary"
                  disabled={blocked || !hasNotes}
                  onClick={creating ? pass : check}
                >
                  {creating ? (
                    <>
                      <Send />
                      {t('Perduoti', 'Pass it on')}
                    </>
                  ) : (
                    <>
                      <Check />
                      {t('Tikrinti', 'Check')}
                    </>
                  )}
                </button>
              </>
            )}
            {answered && (
              <>
                {last && (
                  <button className="btn" disabled={blocked} onClick={() => playBar('lap')}>
                    <Music2 />
                    {t('Visas ratas', 'Play full round')}
                  </button>
                )}
                {last && (
                  <button
                    className={'btn' + (end ? ' primary' : '')}
                    disabled={blocked}
                    onClick={() => onFinish(scores)}
                  >
                    <Trophy />
                    {t('Rezultatai', 'Results')}
                  </button>
                )}
                <button className={'btn' + (end ? '' : ' primary')} disabled={blocked} onClick={next}>
                  {end
                    ? t('Dar vienas ratas', 'One more round')
                    : last
                      ? t('Kitas ratas', 'Next round')
                      : t('Toliau', 'Next')}
                  <ArrowRight />
                </button>
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}
