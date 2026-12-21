import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import {
  Bell,
  Bird,
  Check,
  Croissant,
  Drum,
  Feather,
  Footprints,
  Headphones,
  Landmark,
  Sailboat,
  Square,
  Stars,
  Trees,
  X,
} from 'lucide-react'
import { asset } from '../assets'
import { useGame } from '../ui'
import { instruments } from '../instruments'
import type { RoundProps } from './games'
import type { GuessRound, GuessSong } from './partyRounds'
import { usePartyTrack } from './usePartyTrack'
import useSequence from './useSequence'

type Props = Pick<RoundProps, 'blocked' | 'sound'> & {
  question: GuessRound
  chosen: number | null
  choose: (answer: number) => void
}

type ClipProps = Pick<Props, 'blocked' | 'sound' | 'question'> & {
  song: GuessSong
  current: RefObject<(() => void) | null>
  onHear?: (value: boolean) => void
}

type Playback = {
  stop: () => void
  play: () => void
  running: boolean
  position: number
  error: boolean
  loading?: boolean
}

function Control({ clip, player }: { clip: ClipProps; player: Playback }) {
  const { t, s } = useGame()
  const { blocked, current, onHear, song, question } = clip
  const { running, play, stop, position, error, loading } = player
  useEffect(() => {
    if (position > 0.3 && !blocked) onHear?.(true)
  }, [position, blocked, onHear])

  function activate() {
    // Stop the previous example before starting another, including pending
    // requests. Both audio kinds start synchronously from a touch gesture.
    current.current?.()
    if (!running) {
      current.current = stop
      play()
    }
  }
  const action = running
    ? t('Stabdyti', 'Stop')
    : error
      ? t('Bandyti dar kartą', 'Retry')
      : onHear
        ? position > 0
          ? t('Pakartoti', 'Replay')
          : t('Klausytis', 'Listen')
        : t('Palyginti', 'Compare')
  const icon = running ? <Square size={18} /> : <Headphones size={18} />
  if (!onHear)
    return (
      <button
        className="party-compare"
        aria-label={action + ' · ' + song.title[s.lang]}
        aria-pressed={running}
        disabled={loading || blocked}
        onClick={activate}
      >
        {icon} {action}
      </button>
    )
  return (
    <div className="fm-flow party-listen">
      <button className="btn primary" disabled={loading || blocked} onClick={activate}>
        {icon} {action}
      </button>
      <progress max={question.seconds} value={position} aria-label={t('Ištraukos eiga', 'Clip progress')} />
      <span>{question.seconds} s</span>
      {song.kind === 'melody' && (
        <img
          className="guess-solo"
          src={asset('/thumbs/' + question.instrument + '.webp')}
          alt={instruments[question.instrument].name[s.lang]}
          title={instruments[question.instrument].name[s.lang]}
        />
      )}
      {error && <small role="alert">{t('Įrašo paleisti nepavyko.', 'Could not play the clip.')}</small>}
    </div>
  )
}

function Recording({ clip, song }: { clip: ClipProps; song: Extract<GuessSong, { kind: 'recording' }> }) {
  const player = usePartyTrack(song.file, song.start, clip.question.seconds, clip.blocked)
  return (
    <>
      <audio ref={player.media} src={player.source} preload={clip.onHear ? 'auto' : 'none'} />
      <Control clip={clip} player={{ ...player, error: player.phase === 'error', loading: !player.source }} />
    </>
  )
}

function Tune({ clip, song }: { clip: ClipProps; song: Extract<GuessSong, { kind: 'melody' }> }) {
  const { instrument, seconds } = clip.question
  const sequence = useSequence(clip.sound, clip.blocked)
  const [ended, finish] = useState(false)
  const unit = 60 / song.score.bpm
  function play() {
    finish(false)
    // The animation advances in tenths of a second. Note timing remains on
    // the audio clock, including dotted rhythms, regardless of frame rate.
    void sequence.play(
      seconds * 10,
      0.1,
      (i, delay) => {
        if (i) return
        for (const note of song.score.notes) {
          const at = note.at * unit
          if (at >= seconds) break
          clip.sound.note(note.pitch, instrument, Math.min(seconds - at, note.beats * unit * 0.9), delay + at)
        }
      },
      () => finish(true),
      [instrument],
    )
  }
  return (
    <Control
      clip={clip}
      player={{
        running: sequence.playing,
        stop: sequence.stop,
        error: sequence.error,
        play,
        position: ended ? seconds : Math.max(0, sequence.step * 0.1),
      }}
    />
  )
}

function Clip(clip: ClipProps) {
  return clip.song.kind === 'recording' ? (
    <Recording clip={clip} song={clip.song} />
  ) : (
    <Tune clip={clip} song={clip.song} />
  )
}

function Lamb() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17v4m9-4v4M5 10a3 3 0 0 1 4-5 4 4 0 0 1 7 0 3 3 0 0 1 3 5M5 10a3.6 3.6 0 1 0 2 7 3.6 3.6 0 0 0 6 0 3.6 3.6 0 0 0 4 0" />
      <path d="M20 9c2-3 3 4 1 4l-1-1c0 7-7 7-7 0l-1 1c-2 0-1-7 1-4Q16 6 20 9Z" />
      <path d="M15.4 11v.1m2.5-.1v.1" />
    </svg>
  )
}

const symbols: Record<string, typeof Bell | typeof Lamb> = {
  twinkle: Stars,
  roosters: Bird,
  polka: Drum,
  shoes: Footprints,
  goose: Feather,
  willow: Trees,
  buns: Croissant,
  jacques: Bell,
  lamb: Lamb,
  bridge: Landmark,
  row: Sailboat,
}

export default function Guess({ question, chosen, choose, blocked, sound }: Props) {
  const { t } = useGame()
  const { song } = question
  const [heard, listened] = useState(false)
  const current = useRef<(() => void) | null>(null)
  const clip = { sound, question, blocked, current }
  // Beginners can learn a new tune from the picture. On shorter challenges
  // all comparisons are held until after scoring.
  const compare = chosen !== null || (heard && question.seconds === 7)
  return (
    <>
      <h2 className="fm-title">{t('Kuris kūrinys skamba?', 'Which piece is playing?')}</h2>
      <Clip {...clip} song={song} onHear={listened} />
      <GuessCards
        {...{ question, heard, chosen, blocked }}
        choose={(index) => {
          current.current?.()
          choose(index)
        }}
        compare={compare ? (piece) => <Clip {...clip} song={piece} /> : undefined}
      />
    </>
  )
}

export function GuessCards({
  question,
  heard,
  chosen,
  blocked,
  choose,
  compare,
}: Omit<Props, 'sound'> & { heard: boolean; compare?: (song: GuessSong) => ReactNode }) {
  const { t, s } = useGame()
  const { song, choices, answer } = question
  return (
    <>
      <div className="party-cards">
        {choices.map((piece, i) => {
          const correct = chosen !== null && i === answer
          const wrong = chosen === i && !correct
          const Symbol = piece.kind === 'melody' && symbols[piece.id]
          return (
            <div
              key={piece.id}
              className={'party-card party-piece' + (correct ? ' right' : wrong ? ' wrong' : '')}
            >
              <button
                className="guess-cover"
                disabled={blocked || !heard || chosen !== null}
                onClick={() => {
                  choose(i)
                }}
              >
                <img src={asset('/worlds/' + piece.art + '.webp')} alt="" />
                {Symbol && (
                  <i className="guess-symbol" aria-hidden>
                    <Symbol />
                  </i>
                )}
                {(correct || wrong) && (
                  <i className="guess-mark" aria-hidden>
                    {correct ? <Check /> : <X />}
                  </i>
                )}
                <span>{piece.title[s.lang]}</span>
              </button>
              {compare?.(piece)}
            </div>
          )
        })}
      </div>
      {chosen !== null && (
        <p className="guess-name">
          {song.title[s.lang]} ·{' '}
          {song.composer === 'Traditional' ? t('Liaudies melodija', 'Traditional') : song.composer}
        </p>
      )}
    </>
  )
}
