import Recording from './Recording'
import { SceneLoading } from './village/readiness'
import { asset } from './assets.ts'
import { lazy, useEffect, useRef, useState, Suspense } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Drum,
  ListMusic,
  Home,
  MapPin,
  Medal,
  Play,
  RotateCcw,
  Trophy,
  Wand2,
} from 'lucide-react'
import { songs } from './music'
import { AcademySound } from './academy/sound'
import './selection.css'
import { instruments } from './instruments'
import { type Result, type Difficulty } from './rhythm'
import { scoreKey } from './save'
import { SettingsButton, SoundButton } from './Menu'
import { useGame, IconButton, levels, medals, modes, Tabs, time, Modal } from './ui'

const Collection = lazy(() => import('./catalog/Collection'))
const RhythmPractice = lazy(() => import('./RhythmPractice'))
export type SelectionState = {
  full?: boolean
  index: number
  id: number
  difficulty: Difficulty
  rhythm: boolean
}
const picture = (id: string) => asset('/worlds/' + id + '.webp')
type SelectionProps = {
  guided?: boolean
  overlay: boolean
  choice: SelectionState
  setChoice: (selection: SelectionState) => void
  home: () => void
  start: (practice?: boolean) => void
}
export function Selection(props: SelectionProps) {
  const { choice, setChoice, home, guided, overlay } = props
  if (choice.rhythm && !choice.full)
    return (
      <Suspense fallback={<SceneLoading place="beat" />}>
        <RhythmPractice
          home={home}
          guided={guided}
          overlay={overlay}
          full={() => setChoice({ ...choice, full: true })}
        />
      </Suspense>
    )
  return <SongSelection {...props} />
}
function SongSelection({ overlay, choice, setChoice, home, start }: SelectionProps) {
  const { s, p, t, open } = useGame()
  const [collection, browse] = useState(false)
  const { lang: l } = s
  const { index, id, difficulty, rhythm } = choice
  const song = songs[index]
  const preview = useRef<AcademySound>(undefined)
  useEffect(
    () => () => {
      preview.current?.dispose()
      preview.current = undefined
    },
    [],
  )
  useEffect(() => {
    preview.current?.options(s)
    if (overlay) preview.current?.stop()
  }, [s, overlay])
  function chooseSong(index: number) {
    preview.current?.stop()
    setChoice({ ...choice, index, id: songs[index].parts[0].id })
  }
  function chooseInstrument(part: (typeof song.parts)[number]) {
    if (!rhythm) return open(part.id)
    setChoice({ ...choice, id: part.id })
    if (!s.volume || s.mute) return
    const sound = (preview.current ??= new AcademySound())
    sound.options(s)
    sound.stop()
    sound.note(part.notes[0].pitch, part.id, 0.72)
  }
  const swipe = useRef<number>(undefined)
  function step(direction: number) {
    chooseSong((index + direction + songs.length) % songs.length)
  }
  const current = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [index])
  const best = p.scores[scoreKey(song.id, id, difficulty)]
  return (
    <main className="select-screen">
      <div className="select-bar">
        <IconButton
          title={rhythm ? t('Pirmieji žingsniai', 'First steps') : t('Grįžti į meniu', 'Back to menu')}
          onClick={rhythm ? () => setChoice({ ...choice, full: false }) : home}
        >
          <ArrowLeft />
        </IconButton>
        <h1>{modes[+rhythm][l]}</h1>
        <div className="row">
          <SoundButton />
          <SettingsButton />
        </div>
      </div>
      <div className="songbook">
        <section className="sheet playlist">
          <h2>
            <ListMusic />
            {t('Pasirink kūrinį', 'Choose a song')}
          </h2>
          <IconButton
            className="pick-step"
            title={t('Ankstesnis kūrinys', 'Previous song')}
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </IconButton>
          <div
            className="songlist"
            role="group"
            aria-label={t('Pasirink kūrinį', 'Choose a song')}
            onPointerDown={(e) => {
              swipe.current =
                e.isPrimary && matchMedia('(max-width:680px) and (orientation:portrait)').matches
                  ? e.clientX
                  : undefined
            }}
            onPointerCancel={() => {
              swipe.current = undefined
            }}
            onPointerUp={(e) => {
              const start = swipe.current
              swipe.current = undefined
              if (start !== undefined && Math.abs(e.clientX - start) > 34) step(e.clientX < start ? 1 : -1)
            }}
          >
            {songs.map((item, i) => (
              <button
                key={item.id}
                aria-pressed={i === index}
                ref={i === index ? current : null}
                onClick={() => {
                  if (i !== index) chooseSong(i)
                }}
              >
                <img loading={i === index ? 'eager' : 'lazy'} src={picture(item.id)} alt="" />
                <span>
                  <b>{item.title[l]}</b>
                  <small>
                    {item.composer === 'Tradicinė' ? t('Tradicinė', 'Traditional') : item.composer}
                  </small>
                </span>
                <small>{time(item.duration)}</small>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
          <IconButton className="pick-step" title={t('Kitas kūrinys', 'Next song')} onClick={() => step(1)}>
            <ChevronRight />
          </IconButton>
        </section>
        <section className="sheet detail">
          <div
            className="banner"
            style={{
              backgroundImage: 'linear-gradient(transparent 25%,#151139f7),url(' + picture(song.id) + ')',
            }}
          >
            <span>
              <MapPin size={17} />
              {song.world[l]}
            </span>
            <div>
              <h2>{song.title[l]}</h2>
              <div className="row">
                <Clock size={17} />
                {time(song.duration)}
                <i /> {song.ensemble[l]} <i />
                {song.bpm} BPM
              </div>
            </div>
          </div>
          <div className="config">
            <h3>
              {rhythm
                ? t('Pasirink instrumentą', 'Choose an instrument')
                : t('Pažink instrumentus', 'Explore the instruments')}
            </h3>
            <div className="chips">
              {song.parts.map((part) => (
                <button
                  key={part.id}
                  aria-pressed={rhythm && id === part.id}
                  onClick={() => chooseInstrument(part)}
                >
                  <img src={asset('/thumbs/' + part.id + '.webp')} alt="" />
                  <span>{instruments[part.id].name[l]}</span>
                </button>
              ))}
            </div>
            {rhythm ? (
              <>
                <Tabs
                  label={t('Sunkumas', 'Difficulty')}
                  options={levels.map((n) => n[l])}
                  index={difficulty}
                  select={(difficulty) => setChoice({ ...choice, difficulty })}
                />
                <div className="info-line">
                  <div className="pick-tap">
                    {t('Paliesk, kai ženklai sutaps.', 'Tap when the shapes match.')}
                  </div>
                  <div className="row">
                    {s.keys[difficulty].map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </div>
                  {best && (
                    <span>
                      <Trophy size={18} />
                      {best.score} · {Math.round(best.accuracy)}%
                    </span>
                  )}
                </div>
              </>
            ) : (
              <Recording key={song.id} id={song.id} overlay={overlay || collection} />
            )}
            <div className="actions row-center">
              {!rhythm && (
                <button className="btn pick-browse" onClick={() => browse(true)}>
                  <ListMusic />
                  {t('Kolekcija', 'Collection')}
                </button>
              )}
              {rhythm && (
                <button className="btn" onClick={() => start(true)}>
                  <Drum />
                  {t('Treniruotė', 'Practice')}
                </button>
              )}
              <button className="btn primary" onClick={() => start()}>
                {rhythm ? <Play fill="currentColor" /> : <Wand2 />}
                {rhythm ? t('Žaisti', 'Play') : t('Į sceną', 'Go to stage')}
              </button>
            </div>
            <small className="demo">
              {rhythm
                ? t(
                    'Tavo instrumentas suskambės tik pataikius į natą.',
                    'Your instrument plays only when you hit a note.',
                  )
                : t(
                    'Scenoje valdysi šešias instrumentų partijas.',
                    'Control six instrumental parts on stage.',
                  )}
            </small>
          </div>
        </section>
      </div>
      {collection && (
        <Modal wide title={t('Kūrinių kolekcija', 'Music collection')} onClose={() => browse(false)}>
          <Suspense fallback={<p role="status">{t('Ruošiame melodijas…', 'Preparing tunes…')}</p>}>
            <Collection blocked={overlay} />
          </Suspense>
        </Modal>
      )}
    </main>
  )
}
export function Results({
  choice,
  result,
  replay,
  back,
  home,
}: {
  choice: SelectionState
  result?: Result & { best: boolean }
  replay: () => void
  back: () => void
  home: () => void
}) {
  const {
    s: { lang: l },
    t,
  } = useGame()
  const song = songs[choice.index]
  return (
    <main className="centered">
      <section className="sheet result">
        <Medal className={'award m' + (result?.medal ?? 3)} size={84} />
        <h1>
          {result
            ? result.medal
              ? medals[result.medal][l]
              : t('Kūrinys baigtas!', 'Song complete!')
            : t('Treniruotė baigta!', 'Practice complete!')}
        </h1>
        <p>
          {song.title[l]} · {instruments[choice.id].name[l]} · {levels[choice.difficulty][l]}
        </p>
        {result ? (
          <>
            <div className="stats">
              <div>
                {t('Taškai', 'Score')}
                <b>{result.score}</b>
              </div>
              <div>
                {t('Tikslumas', 'Accuracy')}
                <b>{result.accuracy.toFixed(1)}%</b>
              </div>
              <div>
                {t('Ilgiausia seka', 'Best combo')}
                <b>{result.combo}</b>
              </div>
            </div>
            {result.best && <h3>{t('Naujas rekordas!', 'New high score!')}</h3>}
          </>
        ) : (
          <p>{t('Dabar gali žaisti ir rinkti taškus.', 'Play for points when you’re ready.')}</p>
        )}
        <div className="row-center">
          <IconButton title={t('Meniu', 'Menu')} onClick={home}>
            <Home />
          </IconButton>
          <button className="btn" onClick={back}>
            <ListMusic />
            {t('Kūriniai', 'Songs')}
          </button>
          <button className="btn primary" onClick={replay}>
            {result ? <RotateCcw /> : <Play />}
            {result ? t('Dar kartą', 'Play again') : t('Žaisti', 'Play')}
          </button>
        </div>
      </section>
    </main>
  )
}
