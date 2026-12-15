import { describe, expect, it } from 'vitest'
import { Box3, Vector3 } from 'three'
import { statSync } from 'node:fs'
import { instruments } from '../src/instruments'
import { animateMusician, instrument, musician } from '../src/models'
import { songs } from '../src/music/scores'
import { record, scoreKey } from '../src/save'
import rights from '../licenses.json'

describe('progress', () => {
  it('keeps individual best statistics even when the new score is lower', () => {
    const key = scoreKey('spring', 0, 2)
    const first = record({}, key, { score: 40, combo: 2, accuracy: 74, medal: 1 })
    const second = record(first.scores, key, { score: 10, combo: 1, accuracy: 96, medal: 3 })
    expect(first.best).toBe(true)
    expect(second.best).toBe(false)
    expect(second.scores[key]).toEqual({ score: 40, combo: 2, accuracy: 96, medal: 3 })
    expect(second.scores[scoreKey('spring', 1, 2)]).toBeUndefined()
    expect(second.scores[scoreKey('spring', 0, 0)]).toBeUndefined()
    expect(second.scores[scoreKey('joy', 0, 2)]).toBeUndefined()
  })
  it('does not celebrate a score of zero as a record', () => {
    expect(record({}, scoreKey('joy', 7, 1), { score: 0, combo: 0, accuracy: 0, medal: 0 }).best).toBe(false)
  })
})
describe('assets', () => {
  it('has a world illustration and a rights entry for every song', () => {
    for (const song of songs) {
      expect(statSync('public/worlds/' + song.id + '.webp').size).toBeGreaterThan(5000)
      expect(rights.compositions).toHaveProperty(song.id)
    }
  })
  it('provides a thumbnail, geometry and three valid label anchors for every instrument', () => {
    for (const { id } of instruments) {
      expect(statSync('public/thumbs/' + id + '.webp').size).toBeGreaterThan(300)
      const model = instrument(id)
      const bounds = new Box3().setFromObject(model)
      expect(bounds.isEmpty()).toBe(false)
      expect(model.userData.parts).toHaveLength(3)
      for (const pin of model.userData.parts) {
        expect(pin).toBeInstanceOf(Vector3)
        expect(bounds.distanceToPoint(pin)).toBeLessThan(0.12)
      }
    }
  })
  it('animates the conductor and all players at both detail levels', () => {
    for (const low of [false, true])
      for (let i = -1; i < instruments.length; i++) {
        const actor = musician(i, low)
        for (const pose of ['idle', 'play', 'enter', 'bow'] as const) {
          animateMusician(actor, 2.1, 1, pose)
          actor.updateMatrixWorld()
          actor.traverse((child) => expect(child.matrixWorld.elements.every(Number.isFinite)).toBe(true))
        }
      }
  }, 12000)
})
