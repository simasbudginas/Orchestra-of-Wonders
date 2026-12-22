import { works, type Work } from '../catalog/works'
import { songs } from '../music/scores'
import { stories } from './book'
import { episodes } from './episodes'
import { cards, type Chapter } from './taleCards'
import tales from './tales.json'
import { timings } from './narration'
import lt from './markers-lt.json'
import en from './markers-en.json'

const recordings: Record<string, number[]>[] = [lt, en]
export const genres = {
  classic: ['Klasika', 'Classics'],
  dream: ['Pasakos', 'Fairy tales'],
  find: ['Atradimai', 'Discoveries'],
} as const
export type Story = {
  id: string
  kind: keyof typeof genres
  work: Work
  title: readonly string[]
  lines: readonly string[][]
  answers: readonly string[][]
  scenes?: string[]
  captions: readonly string[]
  credit: readonly string[]
  markers: number[][]
  folder: string
}

const classics: Story[] = stories.map((story) => {
  const id = story.id as Chapter
  const song = songs.find((entry) => entry.id === id)!
  const card = cards[id]
  const year = card.work
  return {
    id,
    kind: 'classic',
    work: works.find((w) => w.id === id)!,
    title: song.title,
    lines: tales[id],
    answers: [card.choices[card.correct], card.choices[1 - card.correct]],
    captions: card.caption,
    credit: [0, 1].map((lang) => song.composer + ' · ' + (typeof year === 'number' ? year : year[lang])),
    markers: timings[id],
    folder: 'stories',
  }
})

export const shelf: Story[] = [
  ...classics,
  ...episodes.map((story) => ({
    ...story,
    captions:
      story.kind === 'dream'
        ? ['Įsiklausyk, kaip arfa pasakoja šią pasaką.', 'Hear the harp tell this tale.']
        : story.lines[2],
    credit:
      story.kind === 'dream'
        ? ['Pasaka', 'Fairy tale'].map((label) => label + ' · ' + story.work.title)
        : ['Atradimas', 'Discovery'].map((label) => label + ' · ' + story.work.title),
    markers: recordings.map((track) => track[story.id]),
    folder: 'chapters',
  })),
]

export const shelves = works.map((work) => ({
  work,
  stories: shelf.filter((s) => s.work.id === work.id),
}))

export function nextStory(completed: string[], current?: Story) {
  const offset = current ? shelf.indexOf(current) + 1 : 0
  for (let n = 0; n < shelf.length; n++) {
    const story = shelf[(n + offset) % shelf.length]
    if (story !== current && !completed.includes(story.id)) return story
  }
}

// Each new track has two pictured options. Replays can use a different distractor.
export function deal(story: Story, random = Math.random) {
  const correct = Math.floor(random() * 2)
  const choices = [story.answers[1 + Math.floor(random() * (story.answers.length - 1))]]
  choices.splice(correct, 0, story.answers[0])
  return { correct, choices }
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export function searchStories(
  query: string,
  genre: keyof typeof genres | 'all',
  completed: string[],
  fresh: boolean,
) {
  const term = plain(query.trim())
  const exact = shelves.find((group) => plain(group.work.title) === term)
  return (exact ? [exact] : shelves).flatMap(({ work, stories }) => {
    const group = plain(
      [
        work.title,
        work.composer,
        work.intro.join(' '),
        ...stories.filter((s) => s.kind === 'classic').flatMap((s) => s.title),
      ].join(' '),
    ).includes(term)
    const matching = stories.filter(
      (story) =>
        (genre === 'all' || story.kind === genre) &&
        (!fresh || !completed.includes(story.id)) &&
        (group || plain(story.title.join(' ')).includes(term)),
    )
    return matching.length ? [{ work, stories: matching }] : []
  })
}
