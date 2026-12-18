import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle, Headphones, Play, Square, Trophy } from 'lucide-react'
import { useGame } from '../ui'
import { asset } from '../assets'
import { noteName } from '../academy/notes'
import { instruments } from '../instruments'
import { award, blankScores, type RoundProps } from './games'
import { guessDeck, mistakeDeck, type GuessRound, type MistakeRound } from './partyRounds'
import { usePartyTrack } from './usePartyTrack'
import SingTogether from './SingTogether'
import './party.css'

type Props = RoundProps & { game: 'guess' | 'mistake' | 'karaoke' }
type QuestionProps = Pick<RoundProps, 'blocked' | 'sound'> & {
  chosen: number | null
  choose: (answer: number) => void
}
function Guess({ question, chosen, choose, blocked }: QuestionProps & { question: GuessRound }) {
  const { t, s } = useGame()
  const { song, choices, start, seconds, answer } = question
  const { media, source, running, phase, position, play, stop } = usePartyTrack(
    '/recordings/' + song.id + '.mp3',
    start,
    seconds,
    blocked,
  )
  const [heard, listened] = useState(false)
  useEffect(() => {
    if (position > 0.3 && !blocked) listened(true)
  }, [position, blocked])
  const label = running
    ? t('Stabdyti', 'Stop')
    : phase === 'error'
      ? t('Bandyti dar kartą', 'Retry')
      : heard
        ? t('Pakartoti', 'Replay')
        : t('Klausytis', 'Listen')
  return (
    <>
      <h2 className="fm-title">{t('Kuris kūrinys skamba?', 'Which piece is playing?')}</h2>
      <audio ref={media} src={source} preload="auto" />
      <div className="fm-flow party-listen">
        <button
          className="btn primary"
          onClick={() => (running ? stop() : play())}
          disabled={!source || blocked}
        >
          {running ? <Square size={18} /> : <Headphones />}
          {label}
        </button>
        <progress max={seconds} value={position} aria-label={t('Ištraukos eiga', 'Clip progress')} />
        <span>{seconds} s</span>
      </div>
      {phase === 'error' && (
        <small role="alert">
          {t('Įrašo paleisti nepavyko. Bandyk dar kartą.', 'Could not play the clip. Try again.')}
        </small>
      )}
      <div className="party-cards">
        {choices.map((piece, index) => (
          <button
            key={piece.id}
            className={'party-card party-piece' + state(chosen, index, answer)}
            disabled={blocked || !heard || chosen !== null}
            onClick={() => {
              stop()
              choose(index)
            }}
          >
            <img src={asset('/worlds/' + piece.id + '.webp')} alt="" />
            <span>{piece.title[s.lang]}</span>
          </button>
        ))}
      </div>
      {chosen !== null && (
        <p>
          {song.title[s.lang]} · {song.composer}
        </p>
      )}
    </>
  )
}

function state(chosen: number | null, index: number, answer: number) {
  if (chosen === null) return ''
  return index === answer ? ' right' : index === chosen ? ' wrong' : ''
}

function Mistake({ question, sound, chosen, choose, blocked }: QuestionProps & { question: MistakeRound }) {
  const { s, t } = useGame()
  const { reference, players, changed, beat, answer } = question
  const [heard, listened] = useState(false)
  const [busy, playback] = useState(false)
  const [failed, fail] = useState(false)
  const [focus, show] = useState<{ player: number; note: number }>()
  const run = useRef(0)
  const timers = useRef<number[]>([])
  function stop() {
    ++run.current
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
    sound.stop()
  }
  function cancel() {
    stop()
    playback(false)
    show(undefined)
  }
  useEffect(() => () => stop(), [sound])
  useEffect(() => {
    function hide() {
      if (document.hidden) cancel()
    }
    document.addEventListener('visibilitychange', hide)
    if (blocked) cancel()
    return () => document.removeEventListener('visibilitychange', hide)
  }, [blocked])

  // Play the pianist followed by the ensemble, or compare the reference
  // against just one player. No hint about the changed pitch until scoring.
  async function listen(only?: number) {
    if (blocked || busy) return
    cancel()
    const ticket = run.current
    playback(true)
    fail(false)
    const queue = [{ instrument: 25, notes: reference }, ...(only === undefined ? players : [players[only]])]
    function schedule(at: number, callback: () => void) {
      timers.current.push(
        window.setTimeout(() => {
          if (ticket === run.current) callback()
        }, at * 1000),
      )
    }
    try {
      await Promise.all([sound.unlock(), sound.prepare(queue.map((item) => item.instrument))])
      if (ticket !== run.current) return
      let at = 0.14
      queue.forEach(({ instrument, notes }, index) => {
        const player = index === 0 ? -1 : (only ?? index - 1)
        notes.forEach((pitch, note) => {
          schedule(at, () => show({ player, note }))
          sound.note(pitch, instrument, 0.8 * beat, at)
          at += beat
        })
        at += 0.32
      })
      schedule(at, () => {
        listened(true)
        playback(false)
        show(undefined)
      })
    } catch {
      if (ticket === run.current) {
        cancel()
        fail(true)
      }
    }
  }

  function sequence(notes: number[], player: number) {
    return (
      <div className="party-sequence" aria-hidden>
        {notes.map((n, i) => (
          <i
            key={i}
            className={
              (focus?.player === player && focus.note === i ? 'hot ' : '') +
              (chosen !== null && player === answer && changed === i ? 'altered' : '')
            }
          >
            {chosen !== null ? noteName(n, false, s.lang) : ''}
          </i>
        ))}
      </div>
    )
  }
  return (
    <>
      <h2 className="fm-title">{t('Kas pakeitė vieną natą?', 'Who changed one note?')}</h2>
      <p>
        {t(
          'Pirmiausia groja fortepijonas. Kiti kartoja tą pačią melodiją.',
          'The piano plays first. The others copy its tune.',
        )}
      </p>
      <div className="fm-flow party-listen">
        <button className="btn primary" disabled={blocked} onClick={() => (busy ? cancel() : void listen())}>
          {busy ? (
            <>
              <Square />
              {t('Stabdyti', 'Stop')}
            </>
          ) : (
            <>
              <Play />
              {heard ? t('Pakartoti visus', 'Replay everyone') : t('Klausytis visų', 'Listen to everyone')}
            </>
          )}
        </button>
        <span className={'party-piano' + (focus?.player === -1 ? ' live' : '')}>
          <img src={asset('/thumbs/25.webp')} alt={instruments[25].name[s.lang]} />
          {sequence(reference, -1)}
        </span>
      </div>
      {failed && (
        <small role="alert">{t('Nepavyko paleisti. Bandyk dar kartą.', 'Could not play. Try again.')}</small>
      )}
      <div className="party-cards">
        {players.map(({ notes, instrument }, index) => {
          const name = instruments[instrument].name[s.lang]
          return (
            <div
              className={
                'party-card' + state(chosen, index, answer) + (focus?.player === index ? ' live' : '')
              }
              key={instrument}
            >
              <button
                className="party-player"
                disabled={blocked || busy || !heard || chosen !== null}
                onClick={() => choose(index)}
              >
                <img alt="" src={asset('/thumbs/' + instrument + '.webp')} />
                <strong>{name}</strong>
                {sequence(notes, index)}
              </button>
              {heard && (
                <button
                  className="party-compare"
                  disabled={busy || blocked}
                  onClick={() => void listen(index)}
                  aria-label={t('Palyginti', 'Compare') + ' · ' + name}
                >
                  <Headphones size={16} /> {t('Palyginti', 'Compare')}
                </button>
              )}
            </div>
          )
        })}
      </div>
      {chosen !== null && (
        <p>
          {instruments[players[answer].instrument].name[s.lang]} · {t('Nata', 'Note')} {changed + 1} ·{' '}
          {noteName(reference[changed], false, s.lang)} →{' '}
          {noteName(players[answer].notes[changed], false, s.lang)}
        </p>
      )}
    </>
  )
}

function Quiz({ game, players, onScores, onFinish, blocked, sound }: Props) {
  const { t } = useGame()
  const [questions] = useState(() => {
    const levels = players.map((p) => p.level)
    return game === 'guess' ? guessDeck(levels) : mistakeDeck(levels)
  })
  const [scores, score] = useState(() => blankScores(players.length))
  const [index, advance] = useState(0)
  const [chosen, select] = useState<number | null>(null)
  const active = index % players.length
  const question = questions[index]
  const last = index === questions.length - 1
  const success = chosen === question.answer
  useEffect(() => onScores(scores, active), [scores, active, onScores])
  function choose(value: number) {
    if (blocked || chosen !== null) return
    select(value)
    if (value === question.answer) score((old) => award(old, active, 100))
  }
  function next() {
    if (blocked || chosen === null) return
    if (last) return onFinish(scores)
    select(null)
    advance(index + 1)
  }
  const props = { blocked, sound, choose, chosen }
  return (
    <section className="fm-panel party-panel">
      <div className="party-turn">
        <b>{players[active].name}</b>
        <span>
          {t('Turas', 'Round')} {Math.floor(index / players.length) + 1} / 2
        </span>
      </div>
      {'song' in question ? (
        <Guess key={index} question={question} {...props} />
      ) : (
        <Mistake key={index} question={question} {...props} />
      )}
      <div className="fm-flow party-bottom" role="status">
        {chosen === null ? (
          <p>
            {'song' in question
              ? t(
                  'Paklausyk ištraukos ir pasirink paveikslėlį.',
                  'Listen to the excerpt and select a picture.',
                )
              : t(
                  'Pasirink instrumentą, kuris pagrojo kitaip.',
                  'Pick the instrument that played a different note.',
                )}
          </p>
        ) : (
          <>
            <strong>
              {success ? (
                <>
                  <CheckCircle size={20} />
                  {t('Puiku! +100', 'Well done! +100')}
                </>
              ) : (
                t('Teisingas atsakymas pažymėtas žaliai.', 'The correct answer is marked in green.')
              )}
            </strong>
            <button className="btn primary" disabled={blocked} onClick={next}>
              {last ? (
                <>
                  <Trophy />
                  {t('Rezultatai', 'Results')}
                </>
              ) : (
                <>
                  {players[(active + 1) % players.length].name}
                  <ArrowRight />
                </>
              )}
            </button>
          </>
        )}
      </div>
    </section>
  )
}

export default function Party(props: Props) {
  return props.game === 'karaoke' ? <SingTogether {...props} /> : <Quiz {...props} />
}
