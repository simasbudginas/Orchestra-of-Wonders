import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  LibraryBig,
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react'
import { IconButton, useGame } from '../ui'
import { asset } from '../assets'
import { useTrack } from '../useTrack'
import { songs } from '../music/scores'
import { shelf, nextStory, deal, type Story } from './storyShelf'
import { sectionAt, type Chapter } from './taleCards'
import Theatre from './Theatre'

type Props = {
  chapter: Story
  browse: () => void
  blocked: boolean
  choose: (entry: Story) => void
  completed: string[]
  onComplete: () => void
  onFinish: () => void
  continuePath?: () => void
}
export default function Teller({
  chapter,
  browse,
  blocked,
  choose,
  completed,
  onComplete,
  onFinish,
  continuePath,
}: Props) {
  const { s, t, set, conduct } = useGame()
  const { id, lines, work, markers, kind, title, scenes, credit, captions, folder } = chapter
  const page = shelf.indexOf(chapter)
  const cues = markers[s.lang]
  const [{ choices, correct }] = useState(() => deal(chapter))
  const song = songs.find((entry) => entry.id === work.id)
  const pair = shelf.find(
    (story) => story.work.id === work.id && story.kind === (kind === 'dream' ? 'find' : 'dream'),
  )!
  const media = useRef<HTMLAudioElement>(null)
  const source = useTrack('/' + folder + '/' + id + '-' + (s.lang ? 'en' : 'lt') + '.mp3')
  const [playing, play] = useState(false)
  const [started, begin] = useState(false)
  const [failed, fail] = useState(false)
  const [index, select] = useState(0)
  const [guess, pick] = useState<number>()
  const [ended, finish] = useState(false)
  const asking = index === 4
  const solved = guess === correct
  const music = index === 3
  const remaining = nextStory(completed, chapter)
  const muted = s.mute || (!s.voice && !s.volume)
  const label = music ? captions[s.lang] : lines[asking ? 3 : index][s.lang]
  const last = !remaining
  const shelfRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = shelfRef.current!
    const current = el.querySelector<HTMLButtonElement>('[aria-pressed=true]')!
    el.scrollLeft = current.offsetLeft - (el.clientWidth - current.clientWidth) / 2
  }, [page])
  useEffect(() => {
    const audio = media.current!
    function sleep() {
      if (document.hidden) audio.pause()
    }
    document.addEventListener('visibilitychange', sleep)
    return () => {
      document.removeEventListener('visibilitychange', sleep)
      audio.pause()
    }
  }, [])
  useEffect(() => {
    const audio = media.current!
    audio.volume = music ? s.volume : s.voice
    audio.playbackRate = music ? 1 : s.voiceSpeed
    audio.muted = s.mute || audio.volume === 0
    if (blocked) audio.pause()
  }, [music, s.volume, s.voice, s.voiceSpeed, s.mute, blocked, source])
  useEffect(() => {
    if (!playing) return
    const audio = media.current!
    let token = 0
    function tick() {
      select(sectionAt(cues, audio.currentTime))
      token = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(token)
  }, [playing, cues])

  function start(line?: number) {
    if (blocked) return
    const audio = media.current!
    if (muted) set({ mute: false, voice: s.voice || 0.88, volume: s.volume || 0.78 })
    if (failed) audio.load()
    if (line !== undefined) {
      audio.currentTime = cues[line]
      select(line)
      pick(undefined)
    }
    begin(true)
    finish(false)
    fail(false)
    void audio.play().catch((e) => {
      if (e.name !== 'AbortError') fail(true)
    })
  }
  function toggle() {
    if (playing) media.current!.pause()
    else start(ended ? 4 : failed ? index : undefined)
  }
  function answer(i: number) {
    if (solved || blocked) return
    pick(i)
    if (i === correct) {
      media.current!.pause()
      onComplete()
    }
  }
  const action = failed
    ? t('Bandyti dar kartą', 'Try again')
    : playing
      ? t('Pristabdyti', 'Pause')
      : ended
        ? t('Pakartoti klausimą', 'Replay question')
        : started
          ? t('Tęsti', 'Resume')
          : t('Klausytis istorijos', 'Play story')
  return (
    <section className="tales" aria-label={title[s.lang]}>
      <audio
        ref={media}
        src={source}
        preload="auto"
        onPlaying={() => play(true)}
        onPause={() => play(false)}
        onError={() => fail(true)}
        onEnded={() => {
          finish(true)
          play(false)
          select(4)
        }}
      />
      <div className="story-bar">
        <button onClick={browse} aria-haspopup="dialog">
          <LibraryBig size={18} />
          {t('Visos istorijos', 'All stories')} · {shelf.length}
        </button>
        <button onClick={() => choose(pair)}>
          {kind === 'dream' ? t('Atrask muziką', 'Discover the music') : t('Pasaka', 'Fairy tale')}{' '}
          <ArrowRight size={17} />
        </button>
      </div>
      <div className="tale-stage">
        <div
          className="tale-picture"
          style={{
            backgroundImage: 'url(' + asset('/worlds/' + work.art + '.webp') + ')',
          }}
        >
          <Theatre
            id={kind === 'classic' ? (id as Chapter) : undefined}
            {...{ playing, music, index, scenes }}
            score={kind === 'find' ? { work, audio: media, start: cues[3] } : undefined}
            reduced={s.reduced}
          />
          <div className="tale-title">
            <h2>{title[s.lang]}</h2>
            <p>{credit[s.lang]}</p>
          </div>
        </div>
        <div className="tale-paper">
          <div className="tale-dots" aria-hidden>
            {cues.slice(0, -1).map((_, i) => (
              <i key={i} className={index === i ? 'now' : index > i ? 'past' : ''} />
            ))}
          </div>
          <p className="tale-caption" aria-live="polite">
            {solved ? (
              <>
                <Check /> {t('Puiku!', 'Well done!')} {choices[correct][s.lang + 1]}!
              </>
            ) : (
              <>
                {music && <Music2 />}
                {label}
              </>
            )}
          </p>
          {asking && !solved && (
            <div className="tale-pick">
              {choices.map((option, i) => (
                <button key={i} className={guess === i ? 'missed' : ''} onClick={() => answer(i)}>
                  <span aria-hidden>{option[0]}</span>
                  {option[s.lang + 1]}
                </button>
              ))}
            </div>
          )}
          {guess !== undefined && !solved && (
            <strong role="status">{t('Bandyk dar kartą!', 'Try again!')}</strong>
          )}
          {failed && (
            <strong role="alert">
              {t(
                'Garso nepavyko paleisti. Gali skaityti toliau.',
                'Audio unavailable. You can still read along.',
              )}
            </strong>
          )}
          <div className="tale-play">
            <IconButton
              title={t('Istorija iš pradžių', 'Restart story')}
              onClick={() => start(0)}
              disabled={blocked || !source || !started}
            >
              <RotateCcw />
            </IconButton>
            {solved ? (
              <button
                className="btn primary"
                onClick={continuePath ?? (() => (remaining ? choose(remaining) : onFinish()))}
              >
                {last && !continuePath ? <Search /> : <ArrowRight />}
                {continuePath
                  ? t('Mano kelias', 'My journey')
                  : last
                    ? t('Pelėdos mįslės', 'Owl’s riddles')
                    : t('Kita istorija', 'Next story')}
              </button>
            ) : (
              <button className="btn primary" disabled={!source || blocked} onClick={toggle}>
                {playing ? <Pause fill="currentColor" /> : muted ? <Volume2 /> : <Play fill="currentColor" />}
                {action}
              </button>
            )}
            {asking ? (
              <IconButton
                title={t('Muzikos ištrauka', 'Music clip')}
                onClick={() => start(3)}
                disabled={blocked || !source}
              >
                <Music2 />
              </IconButton>
            ) : (
              <IconButton
                title={t('Kitas sakinys', 'Next line')}
                disabled={blocked || !source}
                onClick={() => (failed ? select(index + 1) : start(index + 1))}
              >
                <ChevronRight />
              </IconButton>
            )}
          </div>
        </div>
      </div>
      <nav className="tale-shelf" aria-label={t('Istorijos', 'Stories')}>
        <IconButton
          title={t('Ankstesnė istorija', 'Previous story')}
          onClick={() => choose(shelf[(page + shelf.length - 1) % shelf.length])}
        >
          <ChevronLeft />
        </IconButton>
        <div className="tale-row" ref={shelfRef}>
          {shelf.map((story, i) => (
            <button
              key={story.id}
              aria-pressed={i === page}
              className="tale-cover"
              tabIndex={i === page ? 0 : -1}
              title={story.title[s.lang]}
              aria-label={
                t('Istorija', 'Story') +
                ' ' +
                (i + 1) +
                ' · ' +
                story.title[s.lang] +
                (completed.includes(story.id) ? t(' · Baigta', ' · Complete') : t(' · Nauja', ' · New'))
              }
              style={{
                backgroundImage: 'url(' + asset('/worlds/' + story.work.art + '.webp') + ')',
              }}
              onClick={() => choose(story)}
            >
              {completed.includes(story.id) ? <Star fill="currentColor" /> : <b>{i + 1}</b>}
            </button>
          ))}
        </div>
        <IconButton
          title={t('Kita istorija', 'Next story')}
          onClick={() => choose(shelf[(page + 1) % shelf.length])}
        >
          <ChevronRight />
        </IconButton>
      </nav>
      <div className="tale-footer">
        <span>
          <Star fill="currentColor" size={17} /> {completed.length} / {shelf.length}
        </span>
        {song && (
          <button className="btn tale-conduct" onClick={() => conduct(song.id)}>
            <Music2 />
            {t('Diriguok šį kūrinį', 'Conduct this piece')}
          </button>
        )}
      </div>
    </section>
  )
}
