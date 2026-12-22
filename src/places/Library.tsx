import { useState } from 'react'
import {
  BookOpen,
  Headphones,
  LibraryBig,
  ChevronLeft,
  ChevronRight,
  Ear,
  GraduationCap,
  Search,
} from 'lucide-react'
import { asset } from '../assets'
import { IconButton, useGame } from '../ui'
import { songs } from '../music/scores'
import Recording from '../Recording'
import type { ActivityProps } from './Places'
import { stories } from './book'
import Mystery from './Mystery'
import OwlQuiz from './OwlQuiz'
import StoryIndex from './StoryIndex'
import { nextStory, shelf, type Story } from './storyShelf'
import Teller from './Teller'
import './tales.css'
import Collection from '../catalog/Collection'

export default function Library({ blocked, onComplete, continuePath, libraryTab }: ActivityProps) {
  const { s, t, musician, player } = useGame()
  const completed = shelf
    .filter((story) => player.earned['library:story-' + story.id])
    .map((story) => story.id)
  const [chapter, read] = useState(() => nextStory(completed) ?? shelf[0])
  const [index, browse] = useState<string>()
  const [page, show] = useState(() =>
    Math.max(
      0,
      stories.findIndex((s) => s.id === chapter.work.id),
    ),
  )
  function choose(entry: Story) {
    browse(undefined)
    read(entry)
    const page = stories.findIndex((story) => story.id === entry.work.id)
    if (page >= 0) show(page)
    go('stories')
  }
  const [tab, go] = useState<'stories' | 'quiz' | 'book' | 'mystery' | 'collection'>(
    () => libraryTab ?? (completed.length === shelf.length ? 'mystery' : 'stories'),
  )
  const [opened, open] = useState(libraryTab === 'quiz')
  const story = stories[page]
  const song = songs.find((entry) => entry.id === story.id)!
  function begin() {
    open(true)
    go('quiz')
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
          <button key={id} aria-pressed={tab === id} onClick={() => (id === 'quiz' ? begin() : go(id))}>
            <Icon />
            {label}
          </button>
        ))}
      </nav>
      {index !== undefined && (
        <StoryIndex initial={index} completed={completed} choose={choose} close={() => browse(undefined)} />
      )}
      {opened && (
        <OwlQuiz
          key={musician}
          visible={tab === 'quiz'}
          {...{ blocked, onComplete }}
          book={() => go('book')}
        />
      )}
      {tab === 'quiz' ? null : tab === 'collection' ? (
        <Collection blocked={blocked || index !== undefined} browse={browse} />
      ) : tab === 'mystery' ? (
        <Mystery blocked={blocked} onComplete={onComplete} />
      ) : tab === 'stories' ? (
        <Teller
          key={chapter.id + s.lang}
          {...{ chapter, completed, choose, continuePath }}
          blocked={blocked || index !== undefined}
          browse={() => browse('')}
          onComplete={() => onComplete('story-' + chapter.id)}
          onFinish={() => go('mystery')}
        />
      ) : (
        <>
          <div className="pl-volume">
            <div className="pl-page pl-front">
              <div className="pl-picture" style={{ backgroundImage: cover(song.id) }}>
                <span>
                  {t('Puslapis', 'Page')} {page + 1}/{stories.length}
                </span>
                <div>
                  <h2>{song.title[s.lang]}</h2>
                  <strong>{song.composer}</strong>
                </div>
              </div>
              <Recording key={song.id} id={song.id} overlay={blocked} />
            </div>
            <div className="pl-page pl-text">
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
            </div>
          </div>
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
        </>
      )}
    </section>
  )
}
