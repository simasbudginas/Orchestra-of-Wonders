import { useState } from 'react'
import { Check, Search, Star, Shuffle, BookOpen, Sparkles, Music2 } from 'lucide-react'
import { asset } from '../assets'
import { Modal, useGame } from '../ui'
import { genres, searchStories, type Story } from './storyShelf'

export default function StoryIndex({
  initial,
  completed,
  choose,
  close,
}: {
  initial: string
  completed: string[]
  choose: (story: Story) => void
  close: () => void
}) {
  const { s, t } = useGame()
  const [query, search] = useState(initial)
  const [genre, filter] = useState<Story['kind'] | 'all'>('all')
  const [fresh, limit] = useState(false)
  const groups = searchStories(query, genre, completed, fresh)
  const results = groups.flatMap((g) => g.stories)
  function surprise() {
    const remaining = results.filter((r) => !completed.includes(r.id))
    const pool = remaining.length ? remaining : results
    choose(pool[Math.floor(Math.random() * pool.length)])
  }
  return (
    <Modal title={t('Istorijų lentyna', 'Story shelf')} onClose={close} wide>
      <div className="story-index">
        <div className="story-tools">
          <label>
            <Search size={20} />
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              aria-label={t('Ieškoti istorijų', 'Search stories')}
              placeholder={t('Ieškok istorijos', 'Find a story')}
            />
          </label>
          <button onClick={surprise} disabled={!results.length}>
            <Shuffle size={18} />
            {t('Nustebink', 'Surprise me')}
          </button>
          <nav aria-label={t('Rodyti istorijas', 'Filter stories')}>
            <button onClick={() => filter('all')} aria-pressed={genre === 'all'}>
              {t('Visos', 'All')}
            </button>
            {(['dream', 'find', 'classic'] as const).map((key) => (
              <button key={key} onClick={() => filter(key)} aria-pressed={genre === key}>
                {genres[key][s.lang]}
              </button>
            ))}
            <button onClick={() => limit(!fresh)} aria-pressed={fresh}>
              {fresh ? <Check size={16} /> : <Star size={16} />}
              {t('Tik nebaigtos', 'Unfinished only')}
            </button>
            <strong role="status">
              {t('Rasta', 'Found')} · {results.length}
            </strong>
          </nav>
        </div>
        {!results.length && (
          <div className="story-empty">
            <p>{t('Šioje lentynoje istorijų neradome.', 'No stories on this shelf.')}</p>
            <button
              className="btn"
              onClick={() => {
                limit(false)
                filter('all')
                search('')
              }}
            >
              {t('Rodyti visas', 'Show all')}
            </button>
          </div>
        )}
        <div className="story-grid">
          {groups.map(({ work, stories }) => (
            <article key={work.id}>
              <header
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, #13082dd9, #24113455),url(' +
                    asset('/worlds/' + work.art + '.webp') +
                    ')',
                }}
              >
                <strong>{work.title}</strong>
                <small>
                  {work.composer === 'Traditional' ? t('Liaudies melodija', 'Traditional') : work.composer}
                </small>
              </header>
              {stories.map((story) => {
                const done = completed.includes(story.id)
                const Icon = story.kind === 'dream' ? Sparkles : story.kind === 'classic' ? BookOpen : Music2
                return (
                  <button
                    key={story.id}
                    onClick={() => choose(story)}
                    aria-label={[
                      story.title[s.lang],
                      genres[story.kind][s.lang],
                      work.title,
                      done ? t('Baigta', 'Complete') : t('Nauja', 'New'),
                    ].join(' · ')}
                  >
                    {story.scenes ? <span aria-hidden>{story.scenes[0]}</span> : <Icon size={20} />}
                    <b>{story.title[s.lang]}</b>
                    {done && <Star size={18} fill="currentColor" />}
                  </button>
                )
              })}
            </article>
          ))}
        </div>
      </div>
    </Modal>
  )
}
