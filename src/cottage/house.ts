import { readBand, type Member } from './band'
import { scale } from '../academy/notes'
import { addItem, move, restore, starter, type Layout, type Item } from './decor'

export const roomNames = [
  ['Salė', 'Hall'],
  ['Žiemos sodas', 'Sunroom'],
  ['Palėpė', 'Attic'],
] as const
export const soloists = [
  ['Lapinas', 'Fox'],
  ['Kiškis', 'Rabbit'],
  ['Meškiukas', 'Bear'],
  ['Pelytė', 'Mouse'],
  ['Pelėda', 'Owl'],
] as const
export const instruments = ['piano', 'violin', 'harp'] as const
export type SoloInstrument = (typeof instruments)[number]
export type Room = {
  furnished?: boolean
  band?: Member[]
  layout: Layout
  soundtrack: string
  instrument: SoloInstrument
  // Follow the player's portrait unless a room has its own soloist.
  avatar: number | null
}
export type Draft = { title: string; pitches: number[] }
export const maxNotes = 8

export type House = {
  version: 2
  active: number
  rooms: Room[]
  favorites: string[]
  draft: Draft
}

function furnished(items: [Item, number, number, number][]): Layout {
  return items.reduce<Layout>((layout, [id, x, y, size]) => {
    const next = addItem(layout, id, 0)
    next[id] = move(id, { x, y, size, flipped: false })
    return next
  }, {})
}

const firstLayouts = [
  starter,
  furnished([
    ['chair', 24, 80, 1.18],
    ['flowers', 12, 88, 1.15],
    ['velvet', 52, 86, 1.26],
    ['cat', 77, 89, 1.2],
  ]),
  furnished([
    ['rug', 53, 89, 1.15],
    ['cat', 21, 90, 1.18],
    ['piano', 79, 78, 1],
    ['velvet', 47, 82, 1.2],
  ]),
]

const isId = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 160

export function restoreHouse(value: unknown, stars: number): House {
  const saved = value && typeof value === 'object' ? (value as Partial<House> & { layout?: unknown }) : {}
  const active = Number.isInteger(saved.active) && roomNames[saved.active!] ? saved.active! : 0
  const favorites = Array.isArray(saved.favorites) ? [...new Set(saved.favorites.filter(isId))] : []
  const rooms = roomNames.map((_, i): Room => {
    const room = Array.isArray(saved.rooms) ? saved.rooms[i] : undefined
    // The original one-room save contains only layout. Keep its exact contents in the hall.
    const layout = room?.layout ?? (i === 0 ? saved.layout : undefined) ?? firstLayouts[i]
    const avatar = room?.avatar
    return {
      furnished: room?.furnished === true,
      band: readBand(room?.band),
      layout: restore(layout, stars),
      soundtrack: isId(room?.soundtrack) ? room.soundtrack : '',
      instrument: room && instruments.includes(room.instrument) ? room.instrument : instruments[i],
      avatar: typeof avatar === 'number' && Number.isInteger(avatar) && soloists[avatar] ? avatar : null,
    }
  })
  const draft = {
    title: typeof saved.draft?.title === 'string' ? saved.draft.title.slice(0, 40) : '',
    pitches: Array.isArray(saved.draft?.pitches)
      ? saved.draft.pitches.filter((p) => scale.includes(p)).slice(0, maxNotes)
      : [],
  }
  return { version: 2, active, rooms, favorites, draft }
}

export function amendRoom(house: House, values: Partial<Room>): House {
  return {
    ...house,
    rooms: house.rooms.map((room, i) => (i === house.active ? { ...room, ...values } : room)),
  }
}

export function toggleFavorite(house: House, id: string): House {
  const favorites = house.favorites.includes(id)
    ? house.favorites.filter((entry) => entry !== id)
    : [id, ...house.favorites]
  return { ...house, favorites }
}
