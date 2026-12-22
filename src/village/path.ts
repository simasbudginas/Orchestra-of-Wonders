import { storyCount } from '../places/storyCount'
import { trailWorlds } from '../trail/melody'
import type { Place, Player } from './players'
import type { GameId } from '../family/games'

export type Entry = {
  place: Place
  conduct?: string
  discovery?: string
  dollhouse?: boolean
  libraryTab?: 'quiz' | 'mystery'
  lesson?: number
  game?: GameId
  solo?: boolean
}
export const route = [
  {
    voice: 'garden',
    title: ['Natų sodas', 'Note Garden'],
    hint: ['Paliesk visas septynias gėles.', 'Tap all seven flowers.'],
    entry: { place: 'academy', lesson: 0 },
    target: 'academy:0-',
    art: 0,
  },
  {
    voice: 'lake',
    title: ['Mėnulio ežeras', 'Moon Lake'],
    hint: ['Ar garsas kyla, ar leidžiasi?', 'Does the sound go up or down?'],
    entry: { place: 'lake' },
    target: 'lake:crossing-',
    art: 'worlds/night',
  },
  {
    voice: 'ear',
    title: ['Kas skamba?', 'What’s playing?'],
    hint: ['Paklausyk ir surask natą.', 'Listen and find the note.'],
    entry: { place: 'academy', lesson: 1 },
    target: 'academy:1-',
    art: 1,
  },
  {
    voice: 'rhythm',
    title: ['Ritmo aidas', 'Rhythm echo'],
    hint: ['Pakartok išgirstą ritmą.', 'Listen and copy the beat.'],
    entry: { place: 'family', game: 'rhythm', solo: true },
    target: 'family:rhythm',
    art: 'rabbit',
  },
  {
    voice: 'story',
    title: ['Pelėdos istorijos', 'Owl’s stories'],
    hint: ['Paklausyk ir atsakyk į klausimą.', 'Hear a story and answer a question.'],
    entry: { place: 'library' },
    target: 'library:story-',
    art: 4,
  },
  {
    voice: 'memory',
    title: ['Muzikinė atmintis', 'Music memory'],
    hint: ['Pakartok du garsus ta pačia tvarka.', 'Play two notes in the same order.'],
    entry: { place: 'academy', lesson: 4 },
    target: 'academy:4-',
    art: 3,
  },
  {
    voice: 'lyre',
    title: ['Lapino dirbtuvės', 'Fox’s Workshop'],
    hint: ['Sutaisyk lyrą ir pagrok.', 'Repair the lyre and play.'],
    entry: { place: 'workshop' },
    target: 'workshop:order-',
    art: 'village/workshop',
  },
  {
    voice: 'concert',
    title: ['Mažasis koncertas', 'Little concert'],
    hint: ['Grok kartu su orkestru.', 'Play along with the orchestra.'],
    entry: { place: 'academy', lesson: 5 },
    target: 'academy:5-',
    art: 5,
  },
  {
    voice: 'trail',
    title: ['Rasos takas', 'Dewdrop trail'],
    hint: ['Šok su pelyte ir surink natas.', 'Jump with the mouse and collect notes.'],
    entry: { place: 'trail' },
    target: 'trail:meadow',
    art: 'worlds/spring',
  },
  {
    voice: 'beat',
    title: ['Ritmo nuotykis', 'Rhythm adventure'],
    hint: ['Pajusk pulsą ir paliesk ženklą.', 'Feel the pulse and tap the shape.'],
    entry: { place: 'beat' },
    target: 'beat:',
    art: 'rhythm',
  },
  {
    voice: 'dance',
    title: ['Šokių studija', 'Dance Studio'],
    hint: ['Parodyk ritmą judesiu.', 'Show the beat with a movement.'],
    entry: { place: 'studio' },
    target: 'studio:',
    art: 'dancer',
  },
  {
    voice: 'compose',
    title: ['Mano melodija', 'My melody'],
    hint: ['Sukurk ir išsaugok savo kūrinį.', 'Write and save your tune.'],
    entry: { place: 'composer' },
    target: 'composer:',
    art: 'worlds/joy',
  },
] as const
export const encore = {
  voice: 'done',
  title: ['Bravo!', 'Bravo!'],
  hint: ['Pakviesk šeimą pagroti drauge!', 'Invite your family to play!'],
  entry: { place: 'family', game: 'duet' },
  art: 'fox',
} as const
export function journey(player: Player) {
  const keys = Object.keys(player.earned).filter((key) => player.earned[key] > 0)
  const done = route.map((step) => keys.some((key) => key.startsWith(step.target)))
  const next = done.indexOf(false)
  return { done, next, count: done.filter(Boolean).length, current: next === -1 ? encore : route[next] }
}

// Keep the twelve learning steps stable. After graduation, rotate uncollected
// adventures first. The remaining suggestions change on the local calendar.
export function encoreChoices(player: Player, date = new Date()) {
  const keys = Object.keys(player.earned).filter((key) => player.earned[key] > 0)
  const count = (prefix: string) => keys.filter((key) => key.startsWith(prefix)).length
  const unfinished: ((typeof route)[number] | typeof encore)[] = []
  const stories = count('library:story-')
  const walks = trailWorlds.filter((w) => player.earned['trail:' + w.id]).length
  const riddles = count('library:mystery-')
  if (stories < storyCount || riddles < 18) unfinished.push(route[4])
  if (walks < trailWorlds.length) unfinished.push(route[8])
  if ((stories + walks + riddles) % 2) unfinished.reverse()
  const ideas = [
    route[1],
    route[3],
    route[5],
    route[6],
    route[9],
    route[10],
    route[7],
    encore,
    route[4],
    route[8],
  ]
  const turn =
    Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) % ideas.length
  return [...new Set([...unfinished, ...ideas.slice(turn), ...ideas.slice(0, turn)])]
}
