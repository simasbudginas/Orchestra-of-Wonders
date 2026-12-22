import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  Lightbulb,
  Play,
  RotateCcw,
  Speech,
  Square,
  Trophy,
  Volume2,
  X,
} from 'lucide-react'
import { asset } from '../assets'
import { useGame } from '../ui'
import { availableWorks, works } from '../catalog/works'
import { AcademySound } from '../academy/sound'
import useSequence from '../family/useSequence'
import { read, save } from '../save'
import { formatDate, readBest, recordBest } from '../village/records'
import { roundSize } from './book'
import { puzzles } from './episodes'
import { orchestra, orchestraKey } from './owlOrchestra'
import { ask, drawTopic, topics, voiceTrack, type OwlQuestion } from './quizQuestions'
import { remember, sanitizeOwl, type OwlProgress, type OwlLevel } from './owlProgress'
import type { ActivityProps } from './Places'

const discoveryKeys = Object.keys(puzzles).map((id) => 'find:' + id)
const levels = [
  ['Lengva', 'Easy'],
  ['Vidutinė', 'Medium'],
  ['Sunki', 'Hard'],
] as const

// Keep the round alive when opening the book, but always unmount the player.
export default function OwlQuiz({
  visible,
  blocked,
  onComplete,
  book,
}: ActivityProps & { visible: boolean; book: () => void }) {
  const { player, s, t, musician } = useGame()
  const storage = 'owl.' + musician
  const [progress, update] = useState(() => sanitizeOwl(read(storage, {})))
  const [round, enter] = useState(1)
  const [step, advance] = useState(0)
  const [picked, pick] = useState<number>()
  const [points, score] = useState(0)
  const [perfect, mark] = useState(true)
  const [high, highlight] = useState(false)
  const [heard, listen] = useState(false)
  const [help, hint] = useState(false)
  function deal(value: OwlProgress) {
    const unlocked = value.discoveries ? works : availableWorks(player)
    return ask(drawTopic(value, topics(value.level, unlocked)), value.level, unlocked)
  }
  const [question, replace] = useState(() => deal(progress))
  const { correct, topic } = question
  const lang = s.lang
  const best = readBest(musician, 'library')
  const finished = step === roundSize
  const answered = picked !== undefined
  function saveProgress(value: OwlProgress) {
    update(value)
    save(storage, value)
  }
  function fresh(value: OwlProgress) {
    pick(undefined)
    listen(false)
    hint(false)
    replace(deal(value))
  }
  function changeDeck(next: OwlProgress) {
    if (blocked || (answered && !finished)) return
    saveProgress(next)
    if (!finished) fresh(next)
  }
  function next() {
    if (!answered || blocked) return
    if (finished) {
      advance(0)
      enter(round + 1)
      highlight(false)
      mark(true)
    } else {
      advance(step + 1)
      if (step + 1 === roundSize) {
        onComplete('round-' + progress.level)
        return
      }
    }
    fresh(progress)
  }
  function answer(i: number) {
    if (blocked || answered) return
    saveProgress(remember(progress, topic.key))
    pick(i)
    hint(false)
    if (i === correct) {
      score(points + 1)
      if (recordBest(musician, 'library', points + 1, round)) highlight(true)
    } else mark(false)
  }
  if (!visible) return null
  const orchestraCount = orchestra.filter((riddle) => progress.seen.includes(orchestraKey(riddle))).length
  const discoveryCount = discoveryKeys.filter((key) => progress.seen.includes(key)).length
  const filter = t('Orkestras', 'Orchestra')
  const modes = (
    <div className="owl-settings">
      <div className="owl-level" role="group" aria-label={t('Viktorinos lygis', 'Quiz difficulty')}>
        {levels.map((name, i) => (
          <button
            key={i}
            aria-pressed={i === progress.level}
            disabled={answered && !finished}
            onClick={() => i !== progress.level && changeDeck({ ...progress, level: i as OwlLevel })}
          >
            {name[lang]}
          </button>
        ))}
      </div>
      <div className="owl-filters">
        <button
          className="owl-orchestra"
          aria-label={filter}
          aria-pressed={!!progress.orchestra}
          title={
            progress.orchestra
              ? t('Grįžti į bendrą viktoriną', 'Return to the mixed quiz')
              : t('Tik klausimai apie instrumentus', 'Only instrument questions')
          }
          disabled={answered && !finished}
          onClick={() => changeDeck({ ...progress, orchestra: !progress.orchestra, discoveries: false })}
        >
          {filter}
          <small>
            {progress.orchestra && <Check size={14} />}
            {orchestraCount}/{orchestra.length}
          </small>
        </button>
        <button
          className="owl-discoveries"
          aria-label={t('Atradimai', 'Discoveries')}
          aria-pressed={!!progress.discoveries}
          disabled={answered && !finished}
          title={
            progress.discoveries
              ? t('Grįžti į bendrą viktoriną', 'Return to the mixed quiz')
              : t('Tik klausimai iš istorijų apie kūrinius', 'Only questions from the discovery stories')
          }
          onClick={() => changeDeck({ ...progress, discoveries: !progress.discoveries, orchestra: false })}
        >
          {t('Atradimai', 'Discoveries')}
          <small>
            {progress.discoveries && <Check size={14} />}
            {discoveryCount}/{discoveryKeys.length}
          </small>
        </button>
      </div>
    </div>
  )
  if (finished)
    return (
      <article className="pl-frame pl-finished owl-finished">
        <div className="pl-owl" style={{ backgroundImage: 'url(' + asset('/academy/cards.webp') + ')' }} />
        <Trophy aria-hidden />
        <h2>{high ? t('Naujas rekordas!', 'New best!') : t('Ratas baigtas!', 'Round complete!')}</h2>
        <p>
          {t('Ratas', 'Round')} {round} · {t('Taškai', 'Points')} {points} / {round * roundSize}
        </p>
        {best && (
          <strong>
            {t('Rekordas', 'Best')} {best.score} · {formatDate(best.at, s.lang)}
          </strong>
        )}
        {perfect && progress.level < 2 && (
          <p>{t('Visi penki teisingi! Išbandyk sunkesnį lygį.', 'Five right! Try a harder level.')}</p>
        )}
        {modes}
        <div className="row-center">
          <button className="btn primary" onClick={next}>
            {t('Kitas ratas', 'Next round')}
            <ArrowRight />
          </button>
          <button className="btn" onClick={book}>
            <BookOpen />
            {t('Grįžti į knygą', 'Back to the book')}
          </button>
        </div>
      </article>
    )
  return (
    <Card
      key={topic.key + '-' + progress.level + '-' + s.lang + '-' + !!progress.orchestra}
      {...{ question, round, step, picked, points, help, hint, next, answer, modes, blocked, heard, listen }}
    />
  )
}

type CardProps = {
  question: OwlQuestion
  round: number
  step: number
  picked?: number
  points: number
  help: boolean
  hint: (value: boolean) => void
  next: () => void
  answer: (i: number) => void
  modes: React.ReactNode
  blocked: boolean
  heard: boolean
  listen: (value: boolean) => void
}

function Card({
  question,
  round,
  step,
  picked,
  points,
  help,
  hint,
  next,
  answer,
  modes,
  blocked,
  heard,
  listen,
}: CardProps) {
  const { s, t } = useGame()
  const lang = s.lang
  const answered = picked !== undefined
  const {
    choices,
    correct,
    prompt,
    topic: { work, kind },
  } = question
  const { listenButton, readButton, silence } = useExamples(question, blocked, heard, listen)
  const hidden = kind === 'melody' && !answered
  const needsAudio = question.listen && !heard && !help && !answered
  return (
    <div className="pl-volume owl-volume" data-quiz-kind={kind}>
      <div className="pl-page pl-front">
        {modes}
        <div
          className="pl-picture"
          style={{
            backgroundImage: 'url(' + asset(hidden ? '/forest.webp' : '/worlds/' + work.art + '.webp') + ')',
          }}
        >
          <span>
            {t('Ratas', 'Round')} {round} · {step + 1}/{roundSize} · ★ {points}
          </span>
          <div>
            <h2>{hidden ? t('Slapta melodija', 'Mystery melody') : work.title}</h2>
            <strong>
              {kind === 'composer' && !answered
                ? t('Kompozitorius?', 'Composer?')
                : hidden
                  ? t('Klausykis ir atspėk!', 'Listen and guess!')
                  : work.composer === 'Traditional'
                    ? t('Liaudies melodija', 'Traditional')
                    : work.composer}
            </strong>
          </div>
        </div>
        {listenButton}
      </div>
      <div className="pl-page pl-text">
        <h2 aria-live="polite">{prompt[lang]}</h2>
        <div className="pl-choices">
          {choices.map(({ label, symbol, icon }, i) => {
            const right = answered && i === correct
            return (
              <button
                key={i}
                className={right ? 'right' : i === picked ? 'retry' : ''}
                disabled={answered || blocked || needsAudio}
                onClick={() => {
                  silence()
                  answer(i)
                }}
              >
                <b>
                  {right ? (
                    <Check size={18} aria-label={t('Teisingai', 'Correct')} />
                  ) : i === picked ? (
                    <X size={18} />
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </b>
                {icon !== undefined && <img src={asset('/thumbs/' + icon + '.webp')} alt="" />}
                {symbol !== undefined && <em aria-hidden>{symbol}</em>}
                {label[lang]}
              </button>
            )
          })}
        </div>
        <div className="pl-turn">
          {answered ? (
            <>
              <span role="status">
                {picked === correct ? t('Teisingai!', 'Correct!') : t('Atsakymas su ✓', 'Look for ✓')}
              </span>
              <button className="btn primary" onClick={next}>
                {step + 1 === roundSize ? t('Rezultatas', 'Result') : t('Toliau', 'Next')}
                <ArrowRight />
              </button>
            </>
          ) : (
            <>
              <button className="owl-hint" aria-expanded={help} onClick={() => hint(!help)}>
                <Lightbulb size={18} />
                {help ? t('Slėpti', 'Hide') : t('Užuomina', 'Clue')}
              </button>
              {readButton}
            </>
          )}
        </div>
        {help && (
          <p className="owl-note" role="status">
            {question.clue[lang]}
          </p>
        )}
      </div>
    </div>
  )
}

// Both buttons share a transport so speech never competes with the example.
// Only a completed musical example marks the listening task as heard.
function useExamples(
  question: OwlQuestion,
  blocked: boolean,
  heard: boolean,
  listen: (value: boolean) => void,
) {
  const { s, t, set } = useGame()
  const [sound] = useState(() => new AcademySound())
  const {
    notes,
    instrument,
    topic: { kind },
  } = question
  const picture = kind === 'picture'
  const muted = s.mute || !s.volume
  const voiceMuted = s.mute || !s.voice
  const { play, playing, step, error, stop } = useSequence(sound, blocked || muted)
  const voice = useRef<HTMLAudioElement>(null)
  const [speaking, speak] = useState(false)
  const [failed, fail] = useState(false)
  useEffect(() => {
    sound.options(s)
    if (voice.current) {
      if (blocked || voiceMuted) voice.current.pause()
      voice.current.volume = s.voice
      voice.current.playbackRate = s.voiceSpeed
    }
  }, [sound, s, blocked, voiceMuted])
  useEffect(() => {
    const audio = voice.current
    function hide() {
      if (document.hidden) {
        stop()
        audio?.pause()
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      audio?.pause()
      sound.dispose()
    }
  }, [sound, stop])
  function silence() {
    stop()
    voice.current?.pause()
  }
  function speakPrompt() {
    if (blocked) return
    if (voiceMuted) return set({ mute: false, voice: s.voice || 0.88 })
    const audio = voice.current!
    if (!audio.paused) return audio.pause()
    stop()
    if (audio.error) audio.load()
    fail(false)
    audio.currentTime = 0
    void audio.play().catch((e) => {
      if (e.name !== 'AbortError') fail(true)
    })
  }
  function hear() {
    if (blocked) return
    if (muted) return set({ mute: false, volume: s.volume || 0.7 })
    if (playing) return stop()
    voice.current?.pause()
    const duration = Math.max(...notes.map((n) => n.at + n.length))
    void play(
      1,
      duration,
      (_, delay) => {
        for (const note of notes) sound.note(note.pitch, instrument, note.length, delay + note.at, 0.82)
      },
      () => listen(true),
      [instrument],
    )
  }
  const readControl = (
    <button
      className={picture ? 'btn primary owl-hear' : 'owl-hint owl-read'}
      onClick={speakPrompt}
      disabled={blocked}
      aria-pressed={speaking}
    >
      {voiceMuted ? (
        <Volume2 size={19} />
      ) : speaking ? (
        <Square size={18} fill="currentColor" />
      ) : (
        <Speech size={20} />
      )}
      {voiceMuted
        ? t('Įjungti balsą', 'Turn on voice')
        : speaking
          ? t('Stabdyti', 'Stop')
          : failed
            ? t('Bandyti vėl', 'Retry')
            : t('Skaityk', 'Read aloud')}
    </button>
  )
  const listenButton = (
    <>
      <audio
        ref={voice}
        preload="none"
        src={asset(voiceTrack(question.topic, s.lang))}
        onPlaying={() => speak(true)}
        onPause={() => speak(false)}
        onEnded={() => speak(false)}
        onError={() => fail(true)}
      />
      {picture ? (
        readControl
      ) : (
        <button className="btn primary owl-hear" onClick={hear} disabled={blocked} aria-pressed={playing}>
          {muted ? <Volume2 /> : playing ? <Square fill="currentColor" /> : heard ? <RotateCcw /> : <Play />}
          {muted
            ? t('Įjungti garsą', 'Turn on sound')
            : playing && step < 0
              ? t('Ruošiame…', 'Preparing…')
              : playing
                ? t('Stabdyti', 'Stop')
                : error
                  ? t('Bandyti vėl', 'Retry')
                  : heard
                    ? t('Pakartoti', 'Replay')
                    : t('Klausytis', 'Listen')}
        </button>
      )}
    </>
  )
  return { listenButton, readButton: picture ? null : readControl, silence }
}
