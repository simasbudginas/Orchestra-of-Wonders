import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  Headphones,
  LibraryBig,
  ChevronLeft,
  ChevronRight,
  Ear,
  GraduationCap,
  Search,
  Trophy,
} from 'lucide-react'
import { asset } from '../assets'
import { IconButton, useGame } from '../ui'
import { songs } from '../music/scores'
import Recording from '../Recording'
import type { ActivityProps } from './Places'
import { stories, quizDeck, roundSize } from './book'
import Mystery from './Mystery'
import { formatDate, readBest, recordBest } from '../village/records'
import Teller from './Teller'
import './tales.css'
import Collection from '../catalog/Collection'

export default function Library({ blocked, onComplete, continuePath, libraryTab }: ActivityProps) {
  const { s, t, musician, player } = useGame()
  const completed = stories
    .filter((story) => player.earned['library:story-' + story.id])
    .map((story) => story.id)
  const [page, show] = useState(() =>
    Math.max(
      0,
      stories.findIndex((story) => !completed.includes(story.id)),
    ),
  )
  const [tab, go] = useState<'stories' | 'quiz' | 'book' | 'mystery' | 'collection'>(
    () => libraryTab ?? (completed.length === stories.length ? 'mystery' : 'stories'),
  )
  const [deck, deal] = useState(quizDeck)
  const [round, enter] = useState(1)
  const [step, advance] = useState(0)
  const [picked, pick] = useState<number>()
  const [points, score] = useState(0)
  const [high, highlight] = useState(false)
  const quiz = tab === 'quiz'
  const start = ((round - 1) * roundSize) % deck.length
  const active = quiz && step < roundSize ? deck[start + step] : undefined
  const story = active?.story ?? stories[page]
  const song = songs.find((entry) => entry.id === story.id)!
  const best = readBest(musician, 'library')
  function begin() {
    go('quiz')
  }
  function another() {
    if (start + roundSize === deck.length) deal(quizDeck())
    advance(0)
    enter(round + 1)
    highlight(false)
  }
  function answer(i: number) {
    if (!active || blocked || picked !== undefined) return
    pick(i)
    if (active.choices[i] === story.answer) {
      score(points + 1)
      if (recordBest(musician, 'library', points + 1, round)) highlight(true)
    }
  }
  function next() {
    if (!quiz || blocked || picked === undefined) return
    pick(undefined)
    advance(step + 1)
    if (step + 1 === roundSize) onComplete()
  }
  const cover = (id: string) => 'url(' + asset('/worlds/' + id + '.webp') + ')'
  return (
    <section className="pl-book">
      <nav className="story-tabs tabs" aria-label={t('Biblioteka', 'Library')}>
        {(
          [
            ['stories', Headphones, t('Istorijos', 'Stories')],
            ['mystery', Search, t('Mįslės', 'Riddles')],
            ['book', BookOpen, t('Knyga', 'Book')],
            ['quiz', GraduationCap, t('Viktorina', 'Quiz')],
            ['collection', LibraryBig, t('Kūriniai', 'Music')],
          ] as const
        ).map(([id, Icon, label]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => go(id)}>
            <Icon />
            {label}
          </button>
        ))}
      </nav>
      {tab === 'collection' ? (
        <Collection blocked={blocked} />
      ) : tab === 'mystery' ? (
        <Mystery blocked={blocked} onComplete={onComplete} />
      ) : tab === 'stories' ? (
        <Teller
          key={song.id + s.lang}
          {...{ song, blocked, completed, show, page, continuePath }}
          onComplete={() => {
            onComplete('story-' + song.id)
          }}
          onFinish={() => go('mystery')}
        />
      ) : quiz && !active ? (
        <article className="pl-frame pl-finished">
          <div
            className="pl-owl"
            style={{
              backgroundImage: 'url(' + asset('/academy/cards.webp') + ')',
            }}
          />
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
          <div className="row-center">
            <button className="btn primary" onClick={another}>
              {t('Kitas ratas', 'Next round')}
              <ArrowRight />
            </button>
            <button className="btn" onClick={() => go('book')}>
              <BookOpen />
              {t('Grįžti į knygą', 'Back to the book')}
            </button>
          </div>
        </article>
      ) : (
        <>
          <div className="pl-volume">
            <div className="pl-page pl-front">
              <div className="pl-picture" style={{ backgroundImage: cover(song.id) }}>
                <span>
                  {active
                    ? t('Ratas', 'Round') +
                      ' ' +
                      round +
                      ' · ' +
                      (step + 1) +
                      '/' +
                      roundSize +
                      ' · ★ ' +
                      points
                    : t('Puslapis', 'Page') + ' ' + (page + 1) + '/' + stories.length}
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
                        {step + 1 === roundSize ? t('Rezultatas', 'Result') : t('Toliau', 'Next')}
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
          {!quiz && (
            <div className="row-center pl-book-nav">
              <nav aria-label={t('Puslapiai', 'Pages')}>
                {stories.map((entry, i) => (
                  <button
                    key={entry.id}
                    title={songs.find((item) => item.id === entry.id)!.title[s.lang]}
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
            </div>
          )}
        </>
      )}
    </section>
  )
}
