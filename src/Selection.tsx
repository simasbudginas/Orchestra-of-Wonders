import { asset } from './assets.ts'
import { useEffect, useRef } from 'react'
import {
  ArrowLeft,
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
import { instruments } from './instruments'
import { type Result, type Difficulty } from './rhythm'
import { scoreKey } from './save'
import { SettingsButton, SoundButton } from './Menu'
import { useGame, IconButton, levels, medals, modes, Tabs, time } from './ui'

export type SelectionState = { index: number; id: number; difficulty: Difficulty; rhythm: boolean }
const picture = (id: string) => asset('/worlds/' + id + '.webp')
export function Selection({
  choice,
  setChoice,
  home,
  start,
}: {
  choice: SelectionState
  setChoice: (selection: SelectionState) => void
  home: () => void
  start: (practice?: boolean) => void
}) {
  const { s, p, t, open } = useGame()
  const { lang: l } = s
  const { index, id, difficulty, rhythm } = choice
  const song = songs[index]
  const current = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest' })
  }, [index])
  const best = p.scores[scoreKey(song.id, id, difficulty)]
  return (
    <main className="select-screen">
      <div className="select-bar">
        <IconButton title={t('Grįžti į meniu', 'Back to menu')} onClick={home}>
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
          <div className="songlist">
            {songs.map((item, i) => (
              <button
                key={item.id}
                aria-pressed={i === index}
                ref={i === index ? current : null}
                onClick={() => setChoice({ ...choice, index: i, id: item.parts[0].id })}
              >
                <img src={picture(item.id)} alt="" />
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
                  onClick={() => {
                    if (rhythm) setChoice({ ...choice, id: part.id })
                    else open(part.id)
                  }}
                >
                  {instruments[part.id].name[l]}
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
              <p>
                {t(
                  'Spustelėk instrumento pavadinimą, kad išgirstum jo skambesį. Scenoje galėsi valdyti visą orkestrą.',
                  'Select an instrument to hear it play. On stage you can conduct the whole orchestra.',
                )}
              </p>
            )}
            <div className="actions row-center">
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
                : t('Orkestrinė aranžuotė', 'Orchestral arrangement')}
            </small>
          </div>
        </section>
      </div>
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
