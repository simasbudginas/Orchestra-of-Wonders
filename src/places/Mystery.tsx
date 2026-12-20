import { useState, useEffect, useRef } from 'react'
import { ArrowRight, Check, Play, RotateCcw, Star, Trophy, Volume2, Speech, Square } from 'lucide-react'
import { useGame } from '../ui'
import { asset } from '../assets'
import { AcademySound } from '../academy/sound'
import { availableWorks } from '../catalog/works'
import useSequence from '../family/useSequence'
import { readBest, recordBest, formatDate } from '../village/records'
import { episodes, firstScene, makePuzzle, puzzles } from './mysteries'
import Theatre from './Theatre'
import type { ActivityProps } from './Places'

export default function Mystery({ blocked, onComplete }: ActivityProps) {
  const { s, t, player, musician, set } = useGame()
  const lang = s.lang
  const [scene, turn] = useState(() => firstScene(player.earned))
  const [puzzle, deal] = useState(() => makePuzzle(scene, availableWorks(player)))
  const { kind, work, episode, phrases, answers, correct } = puzzle
  const [heard, listen] = useState(false)
  const [picked, pick] = useState<number>()
  const [streak, count] = useState(0)
  const [high, mark] = useState(false)
  const solved = picked === correct
  const [sound] = useState(() => new AcademySound())
  const muted = s.mute || !s.volume
  const { play, playing, step, error, stop } = useSequence(sound, blocked || muted)
  const best = readBest(musician, 'mystery')
  const index = scene % 3
  const end = index === 2
  const narration = useRef<HTMLAudioElement>(null)
  const [speaking, speak] = useState(false)
  const [voiceError, warn] = useState(false)
  const line = solved && end ? 3 : index
  const storyClip = '/stories/mystery-' + Math.floor(scene / 3) + '-' + line + (lang ? '-en.mp3' : '-lt.mp3')
  useEffect(() => {
    const voice = narration.current!
    warn(false)
    speak(false)
    return () => voice.pause()
  }, [storyClip])
  useEffect(() => {
    const voice = narration.current!
    if (blocked || s.mute || !s.voice) voice.pause()
    voice.playbackRate = s.voiceSpeed
    voice.volume = s.voice
  }, [blocked, s.mute, s.voiceSpeed, s.voice, storyClip])
  function explain() {
    const voice = narration.current!
    if (!voice.paused) return voice.pause()
    if (s.mute || !s.voice) set({ mute: false, voice: s.voice || 0.88 })
    warn(false)
    if (voice.error) voice.load()
    voice.currentTime = 0
    void voice.play().catch((e) => {
      if (e.name !== 'AbortError') warn(true)
    })
  }
  useEffect(() => sound.options(s), [s, sound])
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        stop()
        narration.current?.pause()
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      sound.dispose()
    }
  }, [sound, stop])

  function hear() {
    if (muted) return set({ mute: false, volume: s.volume || 0.7 })
    if (playing || blocked) return
    narration.current?.pause()
    void play(
      phrases.length,
      2.85,
      (i, delay) => {
        for (const note of phrases[i])
          sound.note(note.pitch, note.instrument, note.length, delay + note.at, 0.8)
      },
      () => listen(true),
      [phrases[0][0].instrument],
    )
  }
  function answer(i: number) {
    if (!heard || playing || blocked || solved) return
    narration.current?.pause()
    pick(i)
    if (i === correct) {
      onComplete('mystery-' + scene)
      if (picked === undefined) {
        count(streak + 1)
        mark(recordBest(musician, 'mystery', streak + 1))
      }
    } else count(0)
  }
  function next() {
    stop()
    const n = (scene + 1) % (episodes.length * 3)
    turn(n)
    deal(makePuzzle(n, availableWorks(player), work.id))
    listen(false)
    pick(undefined)
    mark(false)
  }
  const reader = (
    <button
      type="button"
      className="mystery-read"
      onClick={explain}
      aria-pressed={speaking}
      disabled={playing || blocked}
    >
      {speaking ? <Square size={18} fill="currentColor" /> : <Speech size={21} />}
      {speaking ? t('Stabdyti', 'Stop') : voiceError ? t('Bandyti vėl', 'Retry') : t('Skaityk', 'Read aloud')}
    </button>
  )
  return (
    <section className="tales owl-mystery">
      <article className="tale-stage">
        <div
          className="tale-picture"
          style={{
            backgroundImage: 'url(' + asset('/worlds/' + episode.art + '.webp') + ')',
          }}
        >
          <Theatre
            id={episode.art}
            playing={playing || solved || speaking}
            music={playing}
            index={scene}
            reduced={s.reduced}
          />
          <audio
            ref={narration}
            src={asset(storyClip)}
            preload="none"
            onPlaying={() => speak(true)}
            onPause={() => speak(false)}
            onEnded={() => speak(false)}
          />
          <div className="tale-title">
            <h2>{episode.title[lang]}</h2>
            <p>
              {t('Nuotykis', 'Adventure')} {1 + Math.floor(scene / 3)} / {episodes.length} ·{' '}
              {[0, 1, 2].map((n) => (
                <Star
                  key={n}
                  size={16}
                  fill={index > n || (solved && index === n) ? 'currentColor' : 'none'}
                />
              ))}
            </p>
          </div>
        </div>
        <div className="tale-paper">
          <p className="tale-caption" role="status">
            {episode.lines[line][lang]}
          </p>
          {solved ? (
            <>
              <strong>
                <Check size={18} />
                {answers[correct][lang + 1]} · {work.title}
              </strong>
              <div className="mystery-actions">
                {reader}
                <button className="btn primary" onClick={next}>
                  {end ? t('Kitas nuotykis', 'Next adventure') : t('Toliau', 'Next')}
                  <ArrowRight />
                </button>
              </div>
            </>
          ) : (
            <>
              <strong>{picked !== undefined ? puzzles[kind].hint[lang] : puzzles[kind].prompt[lang]}</strong>
              <div className="mystery-actions">
                {reader}
                <button className="btn primary" disabled={playing || blocked} onClick={hear}>
                  {muted ? <Volume2 /> : heard ? <RotateCcw /> : <Play />}
                  {muted
                    ? t('Įjungti garsą', 'Turn on sound')
                    : playing
                      ? step < 0
                        ? t('Ruošiame…', 'Preparing…')
                        : t('Klausykis', 'Listen') + (phrases.length === 2 ? ' · ' + (step + 1) : '')
                      : error
                        ? t('Bandyti dar kartą', 'Try again')
                        : heard
                          ? t('Pakartoti', 'Replay')
                          : t('Klausytis', 'Listen')}
                </button>
              </div>
              {error && <small role="alert">{t('Garso nepavyko įkelti.', 'Could not load audio.')}</small>}
              <div className="tale-pick">
                {answers.map(([symbol, ...label], i) => (
                  <button
                    key={i}
                    className={picked === i ? 'missed' : ''}
                    disabled={!heard || playing || blocked}
                    onClick={() => answer(i)}
                  >
                    <span aria-hidden>{symbol}</span>
                    {label[lang]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </article>
      <div className="owl-streak">
        <span>
          {t('Iš eilės', 'Streak')} · {streak}
        </span>
        {best && (
          <span>
            <Trophy size={18} /> {high ? t('Naujas rekordas', 'New best') : t('Rekordas', 'Best')}{' '}
            {best.score} · {formatDate(best.at, s.lang)}
          </span>
        )}
      </div>
    </section>
  )
}
