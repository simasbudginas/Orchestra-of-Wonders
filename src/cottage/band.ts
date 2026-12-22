import { instruments } from '../instruments'
import type { Room } from './house'
import { validParts, type Principal } from './parts'

export const animals = [
  ['Lapė', 'Fox'],
  ['Triušis', 'Rabbit'],
  ['Meškiukas', 'Bear'],
  ['Pelytė', 'Mouse'],
  ['Pelėda', 'Owl'],
  ['Katė', 'Cat'],
  ['Šuniukas', 'Puppy'],
  ['Stirna', 'Deer'],
  ['Voverė', 'Squirrel'],
] as const
export const swatches = [
  '#de537e',
  '#247c97',
  '#784bc2',
  '#d9942e',
  '#16836d',
  '#4373de',
  '#c73643',
  '#ab59bd',
  '#fc9d98',
  '#745347',
  '#26345a',
  '#fff2c9',
]
export const maxBand = 8
export const choices = [
  ...instruments.map(({ id, name, family }) => ({ id, name, family })),
  { id: 27, name: ['Gitara', 'Guitar'], family: 0 },
]
export type Member = {
  part?: Principal
  animal: number
  instrument: number
  name: string
  color: string
  dress: boolean
}

const animalOrder = [3, 1, 0, 4, 5, 6, 7, 8, 2]
const parts = [0, 25, 3, 5, 23, 4, 27, 22]
export function addFriend(members: Member[], animal?: number, instrument?: number): Member {
  const available = animalOrder.find((id) => !members.some((m) => m.animal === id))
  const next = parts.find((id) => !members.some((m) => m.instrument === id))
  return {
    animal: animal ?? available ?? 3,
    instrument: instrument ?? next ?? 0,
    name: '',
    dress: members.length % 2 === 0,
    color: swatches[members.length % swatches.length],
  }
}
export function bandFor(room: Room, avatar: number): Member[] {
  if (room.band?.length) return room.band
  // Keep the original avatar and instrument as the lead on first visit.
  const lead = addFriend([], room.avatar ?? avatar, { piano: 25, violin: 0, harp: 4 }[room.instrument])
  const duo = [lead, addFriend([lead])]
  return [...duo, addFriend(duo, undefined, 3)]
}
export function readBand(value: unknown): Member[] | undefined {
  if (!Array.isArray(value)) return
  const members: Member[] = []
  for (const entry of value.slice(0, maxBand)) {
    if (
      !entry ||
      !Number.isInteger(entry.animal) ||
      !animals[entry.animal] ||
      !Number.isInteger(entry.instrument) ||
      !choices[entry.instrument]
    )
      continue
    members.push({
      animal: entry.animal,
      part: entry.part,
      instrument: entry.instrument,
      dress: entry.dress === true,
      name: typeof entry.name === 'string' ? entry.name.slice(0, 20) : '',
      color:
        typeof entry.color === 'string' && /^#[a-f0-9]{6}$/i.test(entry.color) ? entry.color : swatches[0],
    })
  }
  return members.length ? validParts(members) : undefined
}

// In portrait, stack compact rows. In landscape, leave open space between
// performers for the room itself, keeping the back row visible through gaps.
export function position(index: number, total: number, portrait: boolean) {
  const rows = Math.ceil(total / (portrait ? 3 : 5))
  const cols = Math.ceil(total / rows)
  const row = Math.floor(index / cols)
  const n = Math.min(total - row * cols, cols)
  const gap = Math.min(93 / n, portrait ? 43 : 25)
  const x =
    50 +
    ((index % cols) - (n - 1) / 2) * gap +
    (rows === 2 && total % cols === 0 ? (row ? 0.8 : -0.8) * gap * 0.13 : 0)
  const y = rows === 1 ? 83 : 90 - (rows - 1 - row) * (portrait ? 24 : 25)
  const width =
    Math.min(gap * (rows > 1 ? 0.99 : 1.14), portrait ? (rows > 1 ? 31 : 65) : 35) *
    (1 - 0.05 * (rows - row - 1))
  const limit = rows === 3 ? 15.7 : rows === 2 ? 24 : 52
  return { x, y, width, limit, rows, row }
}

// Two neighbours exchange places, one crossing slightly behind the other.
// The permutation is independent of audio or score, so it can be interrupted.
export function walkingOrder(total: number, tick: number, portrait: boolean) {
  const order = Array.from({ length: total }, (_, i) => i)
  const cols = Math.ceil(total / Math.ceil(total / (portrait ? 3 : 5)))
  const pairs = order.slice(0, -1).filter((i) => (i + 1) % cols !== 0)
  if (!pairs.length) return order
  const cycle = tick % (pairs.length * 2)
  for (let step = 0; step < cycle; step++) {
    const k = pairs[step < pairs.length ? step : 2 * pairs.length - step - 1]
    const left = order.indexOf(k)
    const right = order.indexOf(k + 1)
    order[left] = k + 1
    order[right] = k
  }
  return order
}
