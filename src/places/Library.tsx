import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Ear,
  GraduationCap,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { asset } from '../assets'
import { IconButton, useGame } from '../ui'
import { songs } from '../music/scores'
import Recording from '../Recording'
import type { ActivityProps } from './Places'
import { stories, questions } from './book'

export default function Library({ blocked, onComplete }: ActivityProps) {
  const { s, t } = useGame()
  const [page, show] = useState(0)
  const [quiz, start] = useState<ReturnType<typeof questions>>()
  const [step, advance] = useState(0)
  const [picked, pick] = useState<number>()
  const [points, score] = useState(0)
  const active = quiz?.[step]
  const story = active?.story ?? stories[page]
  const song = songs.find((entry) => entry.id === story.id)!
  function begin() {
    advance(0)
    pick(undefined)
    score(0)
    start(questions())
  }
  function answer(i: number) {
    if (!active || blocked || picked !== undefined) return
    pick(i)
    if (active.choices[i] === story.answer) score(points + 1)
  }
  function next() {
    if (!quiz || blocked || picked === undefined) return
    pick(undefined)
    advance(step + 1)
    if (step + 1 === quiz.length) onComplete()
  }
  const cover = (id: string) => 'url(' + asset('/worlds/' + id + '.webp') + ')'
  return (
    <section className="pl-book">
      {quiz && !active ? (
        <article className="pl-frame pl-finished">
          <div className="pl-owl" style={{ backgroundImage: 'url(' + asset('/academy/cards.webp') + ')' }} />
          <Trophy aria-hidden />
          <h2>
            {points === quiz.length ? t('Puikiai!', 'Wonderful!') : t('Viktorina baigta', 'Quiz complete')}
          </h2>
          <p>
            {t('Teisingi atsakymai', 'Correct answers')} · {points} / {quiz.length}
          </p>
          <div className="row-center">
            <button className="btn" onClick={() => start(undefined)}>
              <BookOpen />
              {t('Grįžti į knygą', 'Back to the book')}
            </button>
            <button className="btn primary" onClick={begin}>
              <RotateCcw />
              {t('Dar kartą', 'Try again')}
            </button>
          </div>
        </article>
      ) : (
        <>
          <div className="pl-volume">
            <div className="pl-page pl-front">
              <div className="pl-picture" style={{ backgroundImage: cover(song.id) }}>
                <span>
                  {active ? t('Klausimas', 'Question') : t('Puslapis', 'Page')} {(active ? step : page) + 1} /{' '}
                  {stories.length}
                </span>
                <div>
                  <h2>{song.title[s.lang]}</h2>
                  <strong>{song.composer}</strong>
                </div>
              </div>
              <Recording key={song.id} id={song.id} overlay={blocked} />
            </div>
            <div className="pl-page pl-text">
              {active ? (
                <>
                  <h2>{story.question[s.lang]}</h2>
                  <div className="pl-choices">
                    {active.choices.map((choice, i) => {
                      const right = picked !== undefined && choice === story.answer
                      return (
                        <button
                          key={i}
                          className={right ? 'right' : i === picked ? 'retry' : ''}
                          disabled={picked !== undefined || blocked}
                          onClick={() => answer(i)}
                        >
                          <b>{right ? <Check size={18} /> : String.fromCharCode(65 + i)}</b>
                          {choice[s.lang]}
                        </button>
                      )
                    })}
                  </div>
                  {picked !== undefined && (
                    <div className="pl-turn">
                      <span role="status">
                        {active.choices[picked] === story.answer
                          ? t('Teisingai!', 'Correct!')
                          : t('Atsakymas pažymėtas žaliai.', 'The answer is in green.')}
                      </span>
                      <button className="btn primary" onClick={next}>
                        {step + 1 === stories.length ? t('Rezultatas', 'Result') : t('Toliau', 'Next')}
                        <ArrowRight />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <span className="pl-date">{story.years}</span>
                  <h2>{song.composer}</h2>
                  <p>{story.body[s.lang]}</p>
                  <aside>
                    <Ear />
                    {story.listen[s.lang]}
                  </aside>
                  <div className="pl-turn">
                    <IconButton
                      title={t('Ankstesnis puslapis', 'Previous page')}
                      disabled={!page}
                      onClick={() => show(page - 1)}
                    >
                      <ChevronLeft />
                    </IconButton>
                    <span>
                      {page + 1} / {stories.length}
                    </span>
                    <IconButton
                      title={t('Kitas puslapis', 'Next page')}
                      disabled={page === stories.length - 1}
                      onClick={() => show(page + 1)}
                    >
                      <ChevronRight />
                    </IconButton>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="row-center pl-book-nav">
            {quiz ? (
              <button className="btn" onClick={() => start(undefined)}>
                <ArrowLeft />
                {t('Grįžti į knygą', 'Back to the book')}
              </button>
            ) : (
              <>
                <nav aria-label={t('Puslapiai', 'Pages')}>
                  {stories.map((entry, i) => (
                    <button
                      key={entry.id}
                      title={songs.find((item) => item.id === entry.id)!.composer}
                      aria-pressed={i === page}
                      onClick={() => show(i)}
                      style={{ backgroundImage: cover(entry.id) }}
                    >
                      <span>{i + 1}</span>
                    </button>
                  ))}
                </nav>
                <button className="btn primary" onClick={begin}>
                  <GraduationCap />
                  {t('Viktorina', 'Quiz')}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
