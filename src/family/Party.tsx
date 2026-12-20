import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle, Headphones, Play, Square, Trophy } from 'lucide-react'
import { useGame } from '../ui'
import { collectionProgress } from '../catalog/works'
import { asset } from '../assets'
import { noteName } from '../academy/notes'
import { instruments } from '../instruments'
import { award, blankScores, type RoundProps } from './games'
import { collections, guessDeck, mistakeDeck, type MistakeRound } from './partyRounds'
import Guess from './Guess'
import SingTogether from './SingTogether'
import './party.css'

type Props = RoundProps & { game: 'guess' | 'mistake' | 'karaoke' }
type QuestionProps = Pick<RoundProps, 'blocked' | 'sound'> & {
  chosen: number | null
  choose: (answer: number) => void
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

function Quiz({ game, players, onScores, onFinish, blocked, sound, series }: Props) {
  const { t, s, player } = useGame()
  const { pack } = collectionProgress(player)
  const levels = players.map((p) => p.level)
  const { guessing, mistakes } = series.carry
  const [collection, setCollection] = useState(guessing?.collection ?? 0)
  const [questions, deal] = useState(() => {
    return game === 'guess'
      ? guessDeck(levels, Math.random, collection, pack, guessing?.heard)
      : mistakeDeck(levels, Math.random, mistakes)
  })
  const [scores, score] = useState(() => blankScores(players.length))
  const [index, advance] = useState(0)
  const [chosen, select] = useState<number | null>(null)
  const rounds = questions.length / players.length
  const points = 200 / rounds
  const active = index % players.length
  const question = questions[index]
  const last = index === questions.length - 1
  const success = chosen === question.answer
  useEffect(() => onScores(scores, active), [scores, active, onScores])
  function choose(value: number) {
    if (blocked || chosen !== null) return
    select(value)
    if (value === question.answer) score((old) => award(old, active, points))
  }
  function next() {
    if (blocked || chosen === null) return
    if (last) {
      // Keep just enough recent history to cover both catalogs.
      if (game === 'guess') {
        const ids = questions.flatMap((entry) => ('song' in entry ? [entry.song.id] : []))
        return onFinish(scores, {
          guessing: { collection, heard: [...(guessing?.heard ?? []), ...ids].slice(-60) },
        })
      }
      const ids = questions.flatMap((entry) => ('phraseId' in entry ? [entry.phraseId] : []))
      return onFinish(scores, { mistakes: [...(mistakes ?? []), ...ids].slice(-8) })
    }
    select(null)
    advance(index + 1)
  }
  const props = { blocked, sound, choose, chosen }
  return (
    <section className={'fm-panel party-panel party-' + game}>
      <div className="party-turn">
        <b>
          {players[active].name}
          {game === 'guess' && <span className="guess-score"> · {series.bank[active] + scores[active]}</span>}
        </b>
        <span>
          {t('Turas', 'Round')} {Math.floor(index / players.length) + 1} / {rounds}
        </span>
      </div>
      {game === 'guess' && !index && chosen === null && (
        <div className="tabs guess-collection" role="group" aria-label={t('Muzika', 'Music')}>
          {collections.map((label, i) => (
            <button
              key={i}
              aria-pressed={collection === i}
              disabled={blocked}
              onClick={() => {
                if (i !== collection) {
                  setCollection(i)
                  deal(guessDeck(levels, Math.random, i, pack, guessing?.heard))
                }
              }}
            >
              {label[s.lang]}
            </button>
          ))}
        </div>
      )}
      {'song' in question ? (
        <Guess key={collection + '-' + index} question={question} {...props} />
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
                  {t('Puiku! +', 'Well done! +')}
                  {points}
                </>
              ) : game === 'guess' ? (
                t('Palygink garsus!', 'Compare the music!')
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
                  {players.length === 1 ? t('Toliau', 'Next') : players[(active + 1) % players.length].name}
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
