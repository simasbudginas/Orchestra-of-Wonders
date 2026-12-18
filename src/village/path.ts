import type { Place, Player } from './players'
import type { GameId } from '../family/games'

export type Entry = { place: Place; lesson?: number; game?: GameId; solo?: boolean }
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
