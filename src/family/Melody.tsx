import { useEffect, useState } from 'react'
import { ArrowRight, Ear, Lightbulb, Music2, Play, RotateCcw, Square, Trophy } from 'lucide-react'
import { useGame } from '../ui'
import { noteName, noteColor } from '../academy/notes'
import Piano from '../academy/Piano'
import { award, blankScores, melodyScore, tune, type RoundProps } from './games'
import useSequence from './useSequence'

export default function Melody({
  players,
  sound,
  blocked,
  onScores,
  onFinish,
  telephone,
  series,
}: RoundProps & { telephone: boolean }) {
  const { t, s } = useGame()
  const [scores, score] = useState(() => blankScores(players.length))
  const [turn, advance] = useState(0)
  const index = turn % players.length
  const player = players[index]
  const [phrase, set] = useState(() =>
    telephone ? (series.carry.phone ?? [60]) : tune(player.level, Math.random, series.extra),
  )
  const [answer, enter] = useState<number[]>([])
  const [cue, reveal] = useState(false)
  const [listened, hear] = useState(false)
  const [extra, add] = useState<number>()
  const { play, playing, step, error, stop } = useSequence(sound, blocked)
  const done = answer.length === phrase.length
  const final = turn === players.length * 2 - 1
  const append = done && telephone && extra === undefined
  const ready = listened && !playing && !blocked && (!done || append)
  const complete = done && !append
  const points = melodyScore(phrase, answer)
  const sequence = extra === undefined ? phrase : [...phrase, extra]
  const speed = [0.73, 0.6, 0.48][player.level]
  useEffect(() => {
    onScores(scores, index)
  }, [scores, index, onScores])
  function listen() {
    if (playing) return stop()
    void play(
      sequence.length,
      speed,
      (i, delay) => sound.note(sequence[i], 25, speed * 0.78, delay),
      () => hear(true),
    )
  }
  function input(n: number) {
    if (!ready) return
    sound.note(n)
    if (append) {
      add(n)
      return
    }
    const updated = [...answer, n]
    enter(updated)
    if (updated.length === phrase.length) score((old) => award(old, index, melodyScore(phrase, updated)))
  }
  function next() {
    if (!complete || blocked) return
    stop()
    // Start a new family phrase from the last player's own note. Keep the
    // length bounded so a four-person telephone always fits a phone screen.
    if (final) return onFinish(scores, telephone ? { phone: sequence.slice(-1) } : {})
    advance(turn + 1)
    enter([])
    add(undefined)
    reveal(false)
    hear(false)
    set(telephone ? sequence : tune(players[(turn + 1) % players.length].level, Math.random, series.extra))
  }
  const message = error
    ? t('Garso nepavyko paleisti. Bandyk dar kartą.', 'Audio could not start. Try again.')
    : playing
      ? t('Klausykis melodijos…', 'Listen to the tune…')
      : append
        ? t('Pridėk vieną savo natą!', 'Add one note of your own!')
        : complete
          ? telephone && final
            ? t('Štai jūsų šeimos melodija!', 'Here’s your family tune!')
            : t('Surinkta taškų', 'Points earned') + ' +' + points
          : !listened
            ? player.name + t(', išklausyk ir atkartok melodiją.', ', listen and repeat the tune.')
            : t('Sugrok išgirstas natas ta pačia tvarka.', 'Play the notes in the order you heard them.')
  const highlight = step >= 0 && (cue || done) ? sequence[step] : undefined
  // The telephone can include both C keys on this keyboard.
  const label = (n: number) => noteName(n, false, s.lang) + (n === 72 ? '↑' : '')

  return (
    <div className="fm-game">
      <div className="fm-panel fm-board">
        <div className="fm-turn">
          <span>{player.name}</span>
          <span>
            {t('Ratas', 'Round')} {Math.floor(turn / players.length) + 1} / 2
          </span>
        </div>
        <h2 className="fm-title" role="status">
          {message}
        </h2>
        <div className="fm-bubbles">
          {sequence.map((n, i) => {
            const entered = answer[i]
            const visible = done || (cue && (i <= step || listened))
            return (
              <div key={i}>
                <strong
                  className={i === step ? 'pulsed' : ''}
                  style={visible ? { background: noteColor(n), color: '#23174a' } : undefined}
                >
                  {visible ? label(n) : i === step ? <Music2 /> : '?'}
                </strong>
                <span className={entered === undefined ? '' : entered === n ? 'hit' : 'miss'}>
                  {entered === undefined ? (i === phrase.length ? '+' : '·') : label(entered)}
                </span>
              </div>
            )
          })}
        </div>
        <div className="fm-flow">
          <button
            className={'btn' + (!complete && !listened ? ' primary' : '')}
            disabled={blocked}
            onClick={listen}
          >
            {playing ? (
              <>
                <Square />
                {t('Stabdyti', 'Stop')}
              </>
            ) : complete ? (
              <>
                <Play />
                {telephone ? t('Mūsų melodija', 'Our tune') : t('Melodija', 'Tune')}
              </>
            ) : listened ? (
              <>
                <RotateCcw />
                {t('Dar kartą', 'Replay')}
              </>
            ) : (
              <>
                <Ear />
                {t('Klausytis', 'Listen')}
              </>
            )}
          </button>
          {listened && !done && (
            <button
              className="btn"
              disabled={blocked || playing}
              aria-pressed={cue}
              onClick={() => reveal(!cue)}
            >
              <Lightbulb />
              {cue ? t('Paslėpti', 'Hide') : t('Užuomina', 'Hint')}
            </button>
          )}
          {complete && (
            <button className="btn primary" disabled={blocked} onClick={next}>
              {final ? (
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
        </div>
      </div>
      <Piano
        low={60}
        high={72}
        onNote={input}
        disabled={!ready}
        highlight={highlight}
        hint={cue && ready && !append ? phrase[answer.length] : undefined}
      />
    </div>
  )
}
