import { useState } from 'react'
import { Headphones, Music2, Plus, Square, Star } from 'lucide-react'
import { noteColor } from '../academy/notes'
import { useGame } from '../ui'
import { pitchLabel } from './duetScore'
import { GuessCards } from './Guess'
import { clueLengths, opening, type Clue, type GuessRound, type GuessSong } from './partyRounds'
import type { RoundProps } from './games'
import useSequence from './useSequence'

type Props = Pick<RoundProps, 'sound' | 'blocked'> & {
  question: GuessRound
  length: Clue
  extend: (length: Clue) => void
  points: number
  chosen: number | null
  choose: (index: number) => void
}

export default function TwoNotes({
  question,
  length,
  extend,
  points,
  chosen,
  choose,
  sound,
  blocked,
}: Props) {
  const { t, s } = useGame()
  const { song, instrument, choices } = question
  const [heard, listen] = useState(false)
  const [source, highlight] = useState('')
  const player = useSequence(sound, blocked)
  const answered = chosen !== null
  const count = answered ? 8 : length
  const next = clueLengths[clueLengths.indexOf(length) + 1]
  const compare = answered || (heard && count >= clueLengths[choices.length - 2])
  const active = player.playing ? source : null
  const main = active === ''
  if (song.kind !== 'melody') return null
  const phrase = opening(song.score, 8)
  const pitches = phrase.map(({ pitch }) => pitch)
  const index = main ? player.step : -1

  // One transport handles the mystery, every comparison and each added clue.
  // Stop pending notes when switching sources. Keep the written pulse and rests.
  function play(piece: GuessSong, id: string, length: Clue) {
    if (blocked || piece.kind !== 'melody') return
    if (active === id && length === count) return player.stop()
    const notes = opening(piece.score, length)
    highlight(id)
    void player.play(
      notes.length,
      notes,
      (i, delay) => sound.note(notes[i].pitch, instrument, notes[i].length * 0.9, delay),
      () => {
        if (!id) listen(true)
      },
      [instrument],
    )
  }
  return (
    <>
      {!answered && <h2 className="fm-title">{t('Kuris kūrinys skamba?', 'Which piece is playing?')}</h2>}
      <div className="clue-board">
        <div className="clue-strip" role="group" aria-label={t('Melodijos pradžia', 'Tune opening')}>
          {pitches.map((pitch, i) => {
            const lit = i < count
            const label = pitchLabel(pitch, pitches, s.lang)
            const className = (lit ? 'open ' : '') + (index === i ? 'hot' : '')
            if (!answered)
              return (
                <span aria-hidden key={i} className={className}>
                  {lit ? <Music2 /> : '·'}
                </span>
              )
            return (
              <button
                key={i}
                className={className}
                style={{ backgroundColor: noteColor(pitch) }}
                aria-label={t('Nata ', 'Note ') + (i + 1) + ' · ' + label}
                disabled={blocked}
                onClick={() => {
                  if (player.playing) player.stop()
                  sound.note(pitch, instrument, Math.min(1, phrase[i].length))
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
        <div className="fm-flow party-listen clue-toolbar">
          <button className="btn primary" disabled={blocked} onClick={() => play(song, '', count)}>
            {main ? <Square /> : <Headphones />}
            {main ? t('Stabdyti', 'Stop') : heard ? t('Kartoti', 'Replay') : t('Klausytis', 'Listen')}
          </button>
          {!answered && next && (
            <button
              className="btn clue-more"
              disabled={blocked || !heard}
              onClick={() => {
                extend(next)
                play(song, '', next)
              }}
            >
              <Plus />
              {next - length} {t('natos', 'notes')}
            </button>
          )}
          {!answered && (
            <strong aria-live="polite">
              <Star aria-hidden fill="currentColor" />
              {points} {t('tšk.', 'pts')}
            </strong>
          )}
          {answered && <span>{t('Paliesk natas ir pagrok!', 'Tap the notes to play!')}</span>}
        </div>
      </div>
      {player.error && (
        <small role="alert">
          {t('Garso nepavyko paleisti. Bandyk dar kartą.', 'Audio could not start. Try again.')}
        </small>
      )}
      <GuessCards
        {...{ question, chosen, heard, blocked }}
        choose={(index) => {
          player.stop()
          choose(index)
        }}
        compare={
          compare
            ? (piece) => {
                const busy = active === piece.id
                const label = busy ? t('Stabdyti', 'Stop') : t('Palyginti', 'Compare')
                return (
                  <button
                    className="party-compare"
                    aria-pressed={busy}
                    aria-label={label + ' · ' + piece.title[s.lang]}
                    disabled={blocked}
                    onClick={() => play(piece, piece.id, count)}
                  >
                    {busy ? <Square size={17} /> : <Headphones size={17} />} {label}
                  </button>
                )
              }
            : undefined
        }
      />
      {!answered && (
        <p className="clue-help" role="status">
          {!heard
            ? t('Paklausyk dviejų natų.', 'Listen to two notes.')
            : next
              ? t('Spėk! Daugiau natų – mažiau taškų.', 'Guess now or hear more for fewer points.')
              : t('Palygink melodijas ir pasirink paveikslėlį.', 'Compare the tunes and choose a picture.')}
        </p>
      )}
    </>
  )
}
