export type Label = readonly [string, string]

export const sections = {
  furniture: ['Baldai', 'Furniture'],
  music: ['Instrumentai', 'Instruments'],
  pets: ['Augintiniai', 'Pets'],
  holiday: ['Metų laikai', 'Seasons'],
  dress: ['Apranga', 'Wardrobe'],
  awards: ['Apdovanojimai', 'Awards'],
} as const
export type Section = keyof typeof sections

// Location is the centre of the base of an object, as a percentage of the room.
// Width uses the same coordinate system. All drawings are 180 units wide.
function item(
  group: Section,
  name: Label,
  stars: number,
  x: number,
  y: number,
  width: number,
  height: number,
  sound?: number,
) {
  return { group, name, stars, x, y, width, height, sound }
}
export const stock = {
  rug: item('furniture', ['Kilimas', 'Rug'], 0, 51, 90, 54, 60),
  chair: item('furniture', ['Fotelis', 'Armchair'], 0, 77, 82, 20, 167),
  lamp: item('furniture', ['Toršeras', 'Floor lamp'], 3, 89, 74, 13, 276),
  books: item('furniture', ['Knygų spinta', 'Bookcase'], 6, 48, 66, 21, 222),
  table: item('furniture', ['Arbatos stalas', 'Tea table'], 9, 68, 93, 15, 139),
  bed: item('furniture', ['Lovytė', 'Bed'], 15, 26, 85, 32, 165),
  piano: item('music', ['Pianinas', 'Piano'], 0, 23, 76, 30, 156, 25),
  drum: item('music', ['Būgnas', 'Drum'], 3, 42, 90, 13, 163, 18),
  violin: item('music', ['Smuikas', 'Violin'], 6, 62, 81, 12, 270, 0),
  harp: item('music', ['Arfa', 'Harp'], 12, 86, 82, 18, 235, 4),
  cat: item('pets', ['Kačiukas', 'Kitten'], 0, 67, 92, 15, 132),
  bird: item('pets', ['Paukštelis', 'Songbird'], 6, 31, 53, 9, 167),
  dog: item('pets', ['Šuniukas', 'Puppy'], 12, 38, 86, 15, 179),
  flowers: item('holiday', ['Pavasaris', 'Spring'], 0, 13, 86, 16, 158),
  kite: item('holiday', ['Vasara', 'Summer'], 3, 54, 39, 13, 215),
  pumpkin: item('holiday', ['Ruduo', 'Autumn'], 6, 86, 93, 16, 133),
  tree: item('holiday', ['Žiema', 'Winter'], 9, 17, 75, 25, 270),
  velvet: item('dress', ['Aksomas', 'Velvet'], 0, 50, 82, 17, 228),
  rose: item('dress', ['Baleto rožė', 'Ballet rose'], 3, 50, 82, 17, 228),
  sky: item('dress', ['Žvaigždynas', 'Stargazer'], 9, 50, 82, 17, 228),
  crown: item('dress', ['Karūna', 'Royalty'], 21, 50, 82, 17, 228),
  medal: item('awards', ['Medalis', 'Medal'], 3, 40, 33, 8, 212),
  diploma: item('awards', ['Diplomas', 'Diploma'], 12, 53, 35, 17, 136),
  cup: item('awards', ['Taurė', 'Trophy'], 30, 71, 42, 11, 207),
}
export type Item = keyof typeof stock
export type Position = { x: number; y: number; size: number; flipped: boolean }
export type Layout = Partial<Record<Item, Position>>
export const ids = Object.keys(stock) as Item[]
export const isOutfit = (id: Item) => stock[id].group === 'dress'
export const dimension = (id: Item, size: number) => {
  const { width, height } = stock[id]
  const wide = width * size
  return { width: wide, height: ((wide * height) / 180) * 1.5 }
}
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))

export function move(id: Item, point: Position): Position {
  const size = clamp(point.size, 0.7, 1.5)
  const { width, height } = dimension(id, size)
  return {
    x: clamp(point.x, width / 2, 100 - width / 2),
    y: clamp(point.y, height, 100),
    size,
    flipped: point.flipped,
  }
}

export function addItem(layout: Layout, id: Item, stars: number): Layout {
  if (layout[id] || stock[id].stars > stars) return layout
  const next = { ...layout }
  const { x, y } = stock[id]
  let slot: Position = { x, y, size: 1, flipped: false }
  if (isOutfit(id)) {
    const prev = ids.find((i) => isOutfit(i) && next[i])
    if (prev) {
      slot = next[prev]!
      delete next[prev]
    }
  }
  next[id] = move(id, slot)
  return next
}

export const starter: Layout = (['rug', 'velvet', 'chair', 'piano', 'cat'] as Item[]).reduce<Layout>(
  (room, id) => addItem(room, id, 0),
  {},
)
export function restore(layout: unknown, stars: number): Layout {
  if (!layout || typeof layout !== 'object' || Array.isArray(layout)) return starter
  const next: Layout = {}
  let dressed = false
  for (const id of ids) {
    const value = (layout as Layout)[id]
    if (!value || stock[id].stars > stars || ![value.x, value.y, value.size].every(Number.isFinite)) continue
    if (isOutfit(id)) {
      if (dressed) continue
      dressed = true
    }
    next[id] = move(id, { ...value, flipped: !!value.flipped })
  }
  return dressed ? next : addItem(next, 'velvet', stars)
}
