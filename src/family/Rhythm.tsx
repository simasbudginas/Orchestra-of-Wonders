import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleDot,
  Ear,
  Lightbulb,
  Turtle,
  Music2,
  Play,
  RotateCcw,
  Repeat2,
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
  type Size,
  type Rule,
  kits,
  challenge,
  response,
  tempo,
  type Drum,
  type Hit,
} from './relay'
import RelaySetup, { instructions, titles, timbre, Voice } from './RelaySetup'
import RelayDrum from './RelayDrum'
import useSequence from './useSequence'
import ClapEcho from './ClapEcho'
import './relay.css'

type Phase = 'clap' | 'setup' | 'create' | 'listen' | 'answer' | 'feedback'
type Track = 'hint' | 'pattern' | 'answer' | 'tap' | 'lap'
export default function Rhythm({ players, sound, blocked, onScores, onFinish, onLap, series }: RoundProps) {
  const { t, s } = useGame()
  const solo = players.length === 1
  const prior = series.carry.rhythm
  const offset = prior?.rounds ?? 0
  const [phase, setPhase] = useState<Phase>(
    !prior ? 'setup' : prior.clap ? 'clap' : solo ? 'listen' : 'create',
  )
  const [steps, setSteps] = useState<Size>(prior?.steps ?? (players[0].level === 0 ? 4 : 8))
  const [rule, change] = useState<Rule>(prior?.rule ?? 'echo')
  const [kit, setKit] = useState(prior?.kit ?? 0)
  const [assisted, help] = useState(false)
  const countIn = steps / 2
  const [scores, score] = useState(() => blankScores(players.length))
  const [turn, advance] = useState(0)
  const [limit, setLimit] = useState(prior?.limit ?? 3)
  const [pattern, write] = useState(() =>
    solo && prior && !prior.clap
      ? challenge(steps, players[0].level, offset + 1, prior.last)
      : emptyBar(steps),
  )
  const [answer, fill] = useState(() => emptyBar(steps))
  const [previous, remember] = useState<Hit[] | undefined>(
    !solo && prior && !prior.clap ? prior.last : undefined,
  )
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
  const { from, to, round: lapNumber, last } = relay(turn, players.length)
  const round = lapNumber + offset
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
  const interval = (steps === 8 ? 30 : 60) / bpm
  const wanted = response(pattern, rule)
  const result = compare(wanted, answer)
  const points = assisted ? Math.round(result.points / 2) : result.points
  const end = last && lapNumber === limit
  const lapBars = [...lap, pattern]
  const segment = Math.max(0, Math.floor(beat / steps))
  const visible = tapping ? take : concert ? lapBars[segment] : bar
  const playback =
    track === 'hint' ? wanted : track === 'answer' ? answer : track === 'lap' ? lapBars[segment] : pattern
  const ready = playing && beat < 0
  // During a call only the metronome moves. Never show the answer, even
  // on the first level, unless the listener asks for a demonstration.
  const highlight =
    playing && !tapping && index >= 0 && (creating || answered || track === 'answer' || track === 'hint')
  const soloist = concert ? segment : active
  const drumName = (drum: Drum) => timbre(kit, drum).name[s.lang]

  useEffect(() => {
    onScores(scores, soloist)
  }, [scores, soloist, onScores])
  useEffect(() => () => clearTimeout(fade.current), [])

  function tone(drum: Drum, delay = 0, voice = kit) {
    const { id, pitch } = kits[voice][drum]
    sound.note(pitch, id, 0.28, delay)
  }
  function preview(n: number) {
    setKit(n)
    // Decode both instruments before starting the preview. On a slow
    // connection loading them mid-phrase can collapse the two notes together.
    void play(
      drums.length,
      0.44,
      (i, delay) => tone(drums[i], delay, n),
      undefined,
      drums.map((d) => kits[n][d].id),
    )
  }
  function strike(drum: Drum) {
    tone(drum)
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
      const slot = recordIndex(performance.now() - startMs.current, interval * 1000, steps)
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
      if (/^[1-8]$/.test(event.key) && Number(event.key) <= steps) toggle(38, Number(event.key) - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function playBar(which: Track, handoff = false, call = pattern, slow = false, speed = bpm) {
    listenTo(which)
    const start = which === 'tap' || which === 'lap' || handoff ? countIn : 0
    const target =
      which === 'hint' ? wanted : which === 'lap' ? lapBars.flat() : which === 'answer' ? answer : call
    if (which === 'tap') {
      recorded.current = emptyBar(steps)
      setTake(emptyBar(steps))
      startMs.current = undefined
    }
    void play(
      target.length + start,
      ((steps === 8 ? 30 : 60) / speed) * (slow ? 1.4 : 1),
      (i, delay) => {
        const b = i - start
        if (which === 'tap' && b === 0) startMs.current = performance.now() + delay * 1000 + s.delay
        sound.note(42, 24, 0.16, delay, b < 0 ? 0.86 : steps === 4 || b % 2 === 0 ? 0.44 : 0.21)
        if (which !== 'tap' && target[b]) tone(target[b], delay)
      },
      () => {
        if (handoff) setPhase('answer')
        // Discard incomplete takes on Stop, mute and backgrounding.
        if (which === 'tap' && recorded.current.some(Boolean)) {
          update(recorded.current)
          seek(0)
        }
      },
      [...new Set([24, kits[kit][38].id, kits[kit][36].id])],
    )
  }
  function begin() {
    stop()
    const first = solo ? challenge(steps, players[0].level, round) : emptyBar(steps)
    write(first)
    fill(emptyBar(steps))
    setPhase(solo ? 'listen' : 'create')
    if (solo) playBar('pattern', true, first)
  }
  function pass() {
    setPhase('listen')
    light(undefined)
    seek(0)
    sound.stop()
  }
  function check() {
    const updated = award(scores, to, points)
    score(updated)
    if (last) onLap(updated, round)
    setPhase('feedback')
    if (result.points === 200) {
      const chord = [60, 64, 67, 72]
      chord.forEach((pitch, i) => sound.note(pitch, 25, 0.26, 0.085 * i, 0.5))
    }
  }
  function next() {
    stop()
    if (end) setLimit(limit + 1)
    if (!solo) remember(answer)
    saveBar(last ? [] : lapBars)
    advance(turn + 1)
    light(undefined)
    const call = solo ? challenge(steps, players[0].level, round + 1, pattern) : emptyBar(steps)
    write(call)
    fill(emptyBar(steps))
    help(false)
    seek(0)
    setPhase(solo ? 'listen' : 'create')
    if (solo) playBar('pattern', true, call, false, tempo(round + 1, players[0].level))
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
        Math.min(countIn, -beat)
      )
    if (tapping) return t('Grok!', 'Play!')
    if (concert) return t('Rato koncertas', 'Round performance') + ' · ' + players[segment].name
    if (answered)
      return (result.points === 200 ? t('Tobulai!', 'Perfect!') : players[to].name) + ' +' + points
    if (playing && track === 'hint') return t('Stebėk ir įsimink!', 'Watch and remember!')
    if (phase === 'listen')
      return playing
        ? t('Įsiklausyk!', 'Listen closely!')
        : players[to].name + t(', tavo eilė!', ', your turn!')
    if (phase === 'answer') return titles[rule][s.lang] + '!'
    return players[from].name + t(', sukurk ritmą!', ', make a rhythm!')
  }
  function hint() {
    if (tapping) return t('Paliesk instrumentus po tiksėjimų.', 'Tap the instruments after the ticks.')
    if (concert) return t('Visų šio rato ritmai iš eilės.', 'All your beats together.')
    if (answered) {
      if (result.points === 200)
        return assisted
          ? t('Pavyko! Kitąkart pabandyk be pagalbos.', 'You did it! Try without a hint next time.')
          : t('Visi garsai sutampa!', 'Every sound matches!')
      return [
        t('Tikslūs', 'Correct') + ' ' + result.matches,
        t('Kitas garsas', 'Other sound') + ' ' + result.changed,
        t('Praleisti', 'Missed') + ' ' + result.missed,
        t('Papildomi', 'Extra') + ' ' + result.extra,
      ].join(' · ')
    }
    if (phase === 'listen')
      return !playing && !solo
        ? t('Paimk įrenginį ir spausk „Klausytis“.', 'Take the device and tap Listen.')
        : t('Įsimink, kada skamba kiekvienas instrumentas.', 'Remember when each instrument plays.')
    if (phase === 'answer') return instructions[rule][s.lang]
    return t('Liesk langelius arba rinkis „Grok gyvai“.', 'Tap the pads or choose Play live.')
  }
  if (phase === 'clap')
    return (
      <ClapEcho
        {...{ players, sound, blocked, onScores, onLap, series, kit }}
        onFinish={(totals, rounds) =>
          onFinish(totals, { rhythm: { kit, steps, rule, clap: true, rounds, limit, last: [] } })
        }
        back={() => setPhase('setup')}
      />
    )
  if (phase === 'setup')
    return (
      <RelaySetup
        {...{ solo, kit, rule, change, limit, setLimit, blocked }}
        size={steps}
        choose={setSteps}
        select={preview}
        start={begin}
        clap={() => {
          stop()
          setPhase('clap')
        }}
      />
    )
  return (
    <section className={'fm-panel rb-game rb-' + phase}>
      <div className="rb-top">
        {solo ? (
          <strong>
            {kits[kit].title[s.lang]} · {titles[rule][s.lang]}
          </strong>
        ) : (
          <div className="rb-route">
            <strong className={'seat-' + from}>{players[from].name}</strong>
            <ArrowRight />
            <strong className={'seat-' + to}>{players[to].name}</strong>
          </div>
        )}
        <span className="rb-progress">
          {t('Ratas', 'Round')} {round} / {limit ? limit + offset : '∞'}
          {!solo && ' · ' + t('Perdavimas', 'Pass') + ' ' + (from + 1) + ' / ' + players.length}
        </span>
      </div>
      <div className="rb-guide">
        <h2 className="fm-title" role="status">
          {message()}
        </h2>
        <p>{hint()}</p>
      </div>
      <div className={'rb-kit rb-size-' + steps + (tapping ? ' rb-live' : '')}>
        <div className="rb-measure">
          <small>{bpm} BPM</small>
          {visible.map((_, i) => (
            <span key={i} className={index === i ? 'now' : ''}>
              {steps === 4 ? i + 1 : i % 2 === 0 ? i / 2 + 1 : '&'}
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
                {kit === 0 ? <RelayDrum drum={drum} /> : <Voice kit={kit} drum={drum} />}
                <kbd>{key}</kbd>
              </button>
              {visible.map((value, i) => {
                const hit = value === drum
                const target = wanted[i] === drum
                const feedback = answered && !concert
                const showHint = highlight && track === 'hint' && i === index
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
              <span>
                {creating || phase === 'listen' ? t('Klausytis', 'Listen') : t('Pavyzdys', 'Original')}
              </span>
            </button>
            {(phase === 'answer' || answered) && (
              <button
                className="btn rb-check-mine"
                aria-label={t('Mano ritmas', 'My rhythm')}
                title={t('Mano ritmas', 'My rhythm')}
                disabled={blocked || !hasNotes}
                onClick={() => playBar('answer')}
              >
                <Play />
                <span>{t('Mano ritmas', 'My rhythm')}</span>
              </button>
            )}
            {editable && (
              <>
                {creating && (
                  <>
                    {previous && (
                      <button className="btn" disabled={blocked} onClick={() => replace(previous)}>
                        <Repeat2 />
                        {t('Keisti savą', 'Remix mine')}
                      </button>
                    )}
                    <button
                      className="btn"
                      disabled={blocked}
                      onClick={() =>
                        replace(steps === 8 ? idea(suggestion.current++) : challenge(steps, 0, 1, pattern))
                      }
                    >
                      <Wand2 />
                      {t('Idėja', 'Idea')}
                    </button>
                  </>
                )}
                {!creating && (
                  <>
                    <button
                      className="round"
                      disabled={blocked}
                      aria-label={t('Lėčiau', 'Slower')}
                      title={t('Lėčiau', 'Slower')}
                      onClick={() => playBar('pattern', false, pattern, true)}
                    >
                      <Turtle />
                    </button>
                    <button
                      className="btn rb-hint"
                      disabled={blocked}
                      onClick={() => {
                        help(true)
                        playBar('hint', false, pattern, true)
                      }}
                    >
                      <Lightbulb />
                      {t('Pagalba', 'Hint')}
                      <small>½</small>
                    </button>
                  </>
                )}
                <button className="btn rb-record" onClick={() => playBar('tap')} disabled={blocked}>
                  <CircleDot />
                  {t('Grok gyvai', 'Play live')}
                </button>
                <button
                  className="round"
                  disabled={blocked || !hasNotes}
                  aria-label={t('Išvalyti', 'Clear')}
                  onClick={() => replace(emptyBar(steps))}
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
                {last && !solo && (
                  <button className="btn" disabled={blocked} onClick={() => playBar('lap')}>
                    <Music2 />
                    {t('Visas ratas', 'Play full round')}
                  </button>
                )}
                {last && (
                  <button
                    className={'btn' + (end ? ' primary' : '')}
                    disabled={blocked}
                    onClick={() =>
                      onFinish(scores, {
                        rhythm: {
                          kit,
                          steps,
                          rule,
                          clap: false,
                          rounds: round,
                          limit,
                          last: solo ? pattern : answer,
                        },
                      })
                    }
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
      {phase === 'answer' && !playing && (
        <small className="rb-cost">
          {assisted
            ? t('Su pagalba · iki 100 taškų', 'Assisted · up to 100 points')
            : t('Pagalba parodys atsakymą už pusę taškų.', 'A hint shows the answer for half points.')}
        </small>
      )}
    </section>
  )
}
