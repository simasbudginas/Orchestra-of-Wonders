import { describe, expect, it } from 'vitest'
import {
  addItem,
  dimension,
  ids,
  isOutfit,
  move,
  restore,
  starter,
  stock,
  type Layout,
} from '../src/cottage/decor'

describe('Musician’s Cottage', () => {
  it('starts with an instrument, a pet and one musician, and no locked items', () => {
    expect(starter).toHaveProperty('piano')
    expect(starter).toHaveProperty('cat')
    expect(ids.filter((id) => isOutfit(id) && starter[id])).toEqual(['velvet'])
    expect(restore(starter, 0)).toEqual(starter)
  })
  it('unlocks each decoration at its star threshold without duplicating placed items', () => {
    for (const id of ids) {
      const { stars } = stock[id]
      const before: Layout = {}
      if (stars > 0) expect(addItem(before, id, stars - 1)).toBe(before)
      const room = addItem(before, id, stars)
      expect(before).toEqual({})
      expect(room[id]).toBeDefined()
      expect(addItem(room, id, stars)).toBe(room)
    }
  })
  it('keeps object edges within the room at every supported size', () => {
    for (const id of ids) {
      for (const size of [-1, 0.7, 1, 1.5, 20]) {
        const top = move(id, { x: -100, y: -100, size, flipped: true })
        const bottom = move(id, { x: 200, y: 200, size, flipped: false })
        expect(top.size).toBeGreaterThanOrEqual(0.7)
        expect(top.size).toBeLessThanOrEqual(1.5)
        const box = dimension(id, top.size)
        expect(top.x - box.width / 2).toBeCloseTo(0)
        expect(top.y - box.height).toBeCloseTo(0)
        expect(bottom.x + box.width / 2).toBeCloseTo(100)
        expect(bottom.y).toBe(100)
        expect(top.x).toBeLessThan(bottom.x)
        expect(top.y).toBeLessThan(bottom.y)
      }
    }
  })
  it('changes clothes without moving, resizing or duplicating the musician', () => {
    const position = { x: 22, y: 67, size: 1.3, flipped: true }
    const room = { ...starter, velvet: position }
    const dressed = addItem(room, 'rose', 3)
    expect(dressed.rose).toEqual(position)
    expect(dressed.velvet).toBeUndefined()
    expect(room.velvet).toEqual(position)
    expect(restore({ ...dressed, crown: position }, 30)).toEqual(dressed)
    expect(restore(dressed, 0)).toEqual(starter)
  })
  it('repairs invalid saves and discards corrupt, unknown or locked items', () => {
    const chair = starter.chair!
    expect(restore(null, 0)).toEqual(starter)
    expect(restore([], 0)).toEqual(starter)
    expect(
      restore(
        {
          rug: { ...chair, x: NaN },
          dragon: chair,
          chair: { ...chair, y: 750 },
          cup: chair,
        },
        5,
      ),
    ).toEqual({ velvet: starter.velvet, chair: { ...chair, y: 100 } })
    expect(restore({ velvet: starter.velvet }, 0)).toEqual({ velvet: starter.velvet })
  })
})
