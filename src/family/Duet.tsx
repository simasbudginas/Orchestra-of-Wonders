import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Disc3,
  Ear,
  Headphones,
  HeartHandshake,
  Music2,
  Pause,
  Play,
  Repeat2,
  RotateCcw,
  Square,
  Timer,
  Trophy,
} from 'lucide-react'
import { useGame } from '../ui'
import { asset } from '../assets'
import { parts, padKeys, type RoundProps } from './games'
import { pieces, correct, pitchLabel } from './duetScore'
import useDuet from './useDuet'
import './duet.css'

export default function Duet(props: RoundProps) {
  const { s, t } = useGame()
  const { players, onFinish, blocked } = props
  const game = useDuet(props)
  const {
    piece,
    phase,
    song,
    timed,
    progress,
    cursor,
    step,
    roles,
    result,
    take,
    active,
    demo,
    error,
    bpm,
    speed,
    finished,
    metronome,
  } = game
  const setup = phase === 'setup'
  const loading = phase === 'loading'
  const playing = phase === 'playing'
  const paused = phase === 'pause'
  const countdown = cursor < 0
  const replay = phase === 'replay'
  const together = result.lastTogether === cursor && active
  const title = piece.title[s.lang]
  function pick(amount: number) {
    game.choose((song + amount + pieces.length) % pieces.length)
  }
  const status = error
    ? t('Nepavyko paleisti garso. Pabandykite vėl.', 'Could not play audio. Try again.')
    : loading
      ? t('Ruošiami instrumentai…', 'Preparing instruments…')
      : paused
        ? t('Pauzė', 'Paused')
        : demo
          ? replay
            ? t('Jūsų atlikimas', 'Your performance')
            : t('Klausykitės ansamblio', 'Listen to the ensemble')
          : finished
            ? result.scores.every((n) => n === 200)
              ? t('Tobulas ansamblis!', 'Perfect ensemble!')
              : t('Kūrinys baigtas!', 'Song complete!')
            : playing && countdown
              ? t('Pasiruoškite… ', 'Get ready… ') + -cursor
              : playing
                ? t('Taktas ', 'Bar ') + (step.bar + 1) + ' / ' + piece.bars
                : null
  const label = t('Bendri akordai', 'Chords together')
  return (
    <section className={'fm-panel duet ' + phase + (timed ? ' in-tempo' : '')} aria-label={title}>
      <div className="duet-heading">
        {setup && (
          <button
            className="round"
            disabled={blocked}
            aria-label={t('Ankstesnis kūrinys', 'Previous song')}
            onClick={() => pick(-1)}
          >
            <ChevronLeft />
          </button>
        )}
        <div className="duet-title">
          {setup ? (
            <select
              aria-label={t('Kūrinys', 'Song')}
              value={song}
              onChange={(e) => game.choose(+e.target.value)}
            >
              {pieces.map((p, i) => (
                <option key={i} value={i}>
                  {p.title[s.lang]}
                </option>
              ))}
            </select>
          ) : (
            <h2>{title}</h2>
          )}
          {setup && (
            <div className="duet-spots" aria-hidden>
              {pieces.map((_, i) => (
                <i key={i} className={song === i ? 'on' : ''} />
              ))}
            </div>
          )}
        </div>
        {setup ? (
          <button
            className="round"
            disabled={blocked}
            aria-label={t('Kitas kūrinys', 'Next song')}
            onClick={() => pick(1)}
          >
            <ChevronRight />
          </button>
        ) : (
          <div className={'duet-sync' + (together ? ' now' : '')}>
            <HeartHandshake />
            <span>{label}</span>{' '}
            <b>
              {result.together} / {result.chords}
            </b>
          </div>
        )}
      </div>
      {setup ? (
        <div className="duet-options">
          <div className="duet-mode">
            <button aria-pressed={!timed} onClick={() => game.setTimed(false)}>
              <HeartHandshake />
              {t('Neskubant', 'Wait for all')}
            </button>
            <button aria-pressed={timed} onClick={() => game.setTimed(true)}>
              <Timer />
              {t('Pagal tempą', 'In tempo')}
            </button>
          </div>
          <label className="duet-tempo">
            <Clock3 />
            <select
              value={speed}
              aria-label={t('Tempas', 'Tempo')}
              onChange={(e) => game.pace(Number(e.target.value))}
            >
              {[0.65, 0.85, 1, 1.15].map((n) => (
                <option key={n} value={n}>
                  {Math.round(piece.bpm * n)} BPM
                </option>
              ))}
            </select>
          </label>
          {timed && (
            <label className="duet-click">
              <input type="checkbox" checked={metronome} onChange={(e) => game.tick(e.target.checked)} />
              {t('Metronomas', 'Metronome')}
            </label>
          )}
        </div>
      ) : (
        <div className="duet-timing">
          <strong role="status">{status}</strong>
          {!finished && (
            <div className="duet-speed" aria-hidden>
              {Array.from({ length: piece.meter }, (_, i) => (
                <i
                  key={i}
                  className={i === (countdown ? piece.meter + cursor : Math.floor(step.pulse)) ? 'on' : ''}
                >
                  {i + 1}
                </i>
              ))}
            </div>
          )}
          {!finished && (
            <div className="duet-track">
              <span ref={game.dial} />
            </div>
          )}
          {!finished && <b>{timed || demo ? bpm + ' BPM' : t('Neskubant', 'Wait for all')}</b>}
        </div>
      )}
      {(setup || playing || finished) && (
        <p className="duet-hint">
          {setup
            ? error
              ? status
              : timed
                ? t(
                    'Sekite pulsą. Grokite pirmąją juostos natą, ties brūkšniu tylėkite.',
                    'Follow the pulse. Play the first note in the row. Rest on a dash.',
                  )
                : t(
                    'Grokite paryškintas natas. Palauksime, kol pavyks visiems. Brūkšnys reiškia pauzę.',
                    'Play the highlighted notes. We’ll wait until everyone gets it. Rest on a dash.',
                  )
            : finished
              ? t(
                  'Už vienu metu pirmu bandymu pagrotus akordus visi gauna papildomų taškų.',
                  'Everyone earns extra points for chords played together on the first try.',
                )
              : t(
                  'Papildomų taškų gausite vienu metu teisingai paspaudę klavišus.',
                  'Play the right keys together to earn extra points.',
                )}
        </p>
      )}
      <div className="duet-hands">
        {players.map((player, i) => {
          const voice = roles[i]
          const role = parts[voice]
          const note = step.voices[voice]
          const row = take[progress]?.[i]
          const hit = correct(note, row)
          const miss = row !== undefined && !hit
          const rest = note.pitch === null
          const spelling = (n: number, pads = note.pads) => pitchLabel(n, pads, s.lang)
          const name = rest ? t('Pauzė', 'Rest') : spelling(note.pitch!)
          const hint = player.level === 0 || miss || demo
          const last = piece.steps[progress - 1]?.voices[voice]
          const skipped = !!last && last.pitch !== null && !correct(last, take[progress - 1]?.[i])
          return (
            <div key={i} className={'duet-hand seat-' + i + (hit ? ' good' : miss ? ' retry' : '')}>
              <div className="duet-caption">
                <img alt="" src={asset('/thumbs/' + role.instrument + '.webp')} />
                <strong>{player.name}</strong>
                <span>{role.title[s.lang]}</span>
                {!setup && <span className="duet-points">{result.scores[i]}</span>}
                <b>
                  {finished ? null : hit ? (
                    <Check />
                  ) : miss ? (
                    <em>{t('Dar kartą', 'Try again')}</em>
                  ) : replay && !rest ? (
                    t('Praleista', 'Missed')
                  ) : active && skipped ? (
                    <em>{t('Praleista', 'Missed') + ' ' + spelling(last.pitch!, last.pads)}</em>
                  ) : rest ? (
                    '—'
                  ) : (
                    name
                  )}
                </b>
              </div>
              {finished ? (
                <div className="duet-tally">
                  <Music2 />
                  <span>{t('Pagrotos natos', 'Notes played')}</span>
                  <strong>
                    {result.hits[i]} / {result.max[i]}
                  </strong>
                </div>
              ) : (
                <>
                  <div className="duet-ribbon" aria-hidden>
                    {Array.from({ length: 4 }, (_, j) => {
                      const upcoming = piece.steps[progress + j]
                      if (!upcoming) return <span key={j} />
                      const mark = upcoming.voices[voice]
                      const pitch = mark.pitch
                      return (
                        <span key={j} className={pitch === null ? 'quiet' : ''}>
                          {pitch === null ? (
                            '—'
                          ) : (
                            <>
                              {hint && <b>{padKeys[i][mark.pads.indexOf(pitch)]}</b>}
                              {spelling(pitch, mark.pads)}
                            </>
                          )}
                        </span>
                      )
                    })}
                  </div>
                  <div
                    className="duet-pads"
                    role="group"
                    aria-label={player.name + ' · ' + role.title[s.lang] + ' · ' + name}
                  >
                    {note.pads.map((n, j) => {
                      const key = padKeys[i][j]
                      const tint =
                        miss && row.pitch === n
                          ? 'wrong'
                          : hit && n === note.pitch
                            ? 'hit'
                            : hint && n === note.pitch
                              ? 'cue'
                              : ''
                      return (
                        <button
                          key={key}
                          className={tint}
                          aria-label={player.name + ' · ' + key + ' · ' + spelling(n)}
                          aria-keyshortcuts={key}
                          disabled={!active || rest || hit}
                          onPointerDown={(e) => {
                            if (!e.button) game.hit(i, j)
                          }}
                          onClick={(e) => {
                            if (!e.detail) game.hit(i, j)
                          }}
                        >
                          <b>{key}</b>
                          <span>{pitchLabel(n, note.pads, s.lang, player.level === 2 && !hint)}</span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
      <div className="fm-flow duet-actions">
        {setup && (
          <>
            <button className="btn" onClick={() => game.pass((game.lead + 1) % players.length)}>
              <Repeat2 />
              {t('Keistis partijomis', 'Swap parts')}
            </button>
            <button className="btn" disabled={blocked} onClick={() => game.launch('listen')}>
              <Ear />
              {t('Klausytis', 'Listen')}
            </button>
          </>
        )}
        {finished && (
          <>
            <button className="btn" disabled={blocked} onClick={() => game.launch('replay')}>
              <Disc3 />
              {t('Mūsų atlikimas', 'Our performance')}
            </button>
            <button className="btn" disabled={blocked} onClick={game.reset}>
              <Headphones />
              {t('Kitas kūrinys', 'Another song')}
            </button>
            <button className="btn" disabled={blocked} onClick={() => game.launch('playing')}>
              <RotateCcw />
              {t('Kartoti', 'Play again')}
            </button>
            <button
              className="btn primary"
              disabled={blocked}
              onClick={() =>
                onFinish(result.scores, {
                  duet: {
                    song: (song + 1) % pieces.length,
                    lead: (game.lead + 1) % players.length,
                    timed,
                    speed,
                    metronome,
                  },
                })
              }
            >
              <Trophy />
              {t('Rezultatai', 'Results')}
            </button>
          </>
        )}
        {(paused || playing) && (
          <button className="btn" onClick={game.reset}>
            <RotateCcw />
            {t('Rinktis kūrinį', 'Choose song')}
          </button>
        )}
        {(setup || paused) && (
          <button className="btn primary" disabled={blocked} onClick={() => game.launch('playing')}>
            <Play fill="currentColor" />
            {paused ? t('Tęsti', 'Resume') : t('Pradėti', 'Start')}
          </button>
        )}
        {playing && (
          <button className="btn" onClick={game.abort}>
            <Pause />
            {t('Pauzė', 'Pause')}
          </button>
        )}
        {(demo || loading) && (
          <button className="btn" onClick={game.abort}>
            <Square />
            {t('Stabdyti', 'Stop')}
          </button>
        )}
      </div>
    </section>
  )
}
