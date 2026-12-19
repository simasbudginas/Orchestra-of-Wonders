import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { newPlayer, award } from '../src/village/players'
import { journey, route } from '../src/village/path'
import prompts from '../src/content/prompts.json'

describe('Personal learning path', () => {
  it('finds the first unfinished task and counts learning outside the path only once', () => {
    const first = newPlayer('one', 'Fox', 0)
    const other = newPlayer('two', 'Owl', 4)
    let p = award(award(first, 'lake', 'visit'), 'library', 'visit')
    expect(journey(p).count).toBe(0)
    p = award(award(p, 'lake', 'crossing-1'), 'lake', 'crossing-2')
    expect(journey(p).count).toBe(1)
    expect(journey(p).next).toBe(0)
    p = award(p, 'academy', '0-0')
    expect(journey(p).current.voice).toBe('ear')
    expect(journey(other).count).toBe(0)
    p = award(award(p, 'academy', '1-3'), 'family', 'rhythm')
    p = award(award(p, 'library', 'story-spring'), 'academy', '4-0')
    p = award(award(p, 'workshop', 'order-4'), 'academy', '5-12')
    expect(journey(p)).toMatchObject({ count: 8, current: { voice: 'trail' } })
    p = award(award(p, 'trail', 'meadow'), 'beat', 'lesson-1')
    p = award(award(p, 'studio', 'recital'), 'composer', 'theme')
    expect(journey(p)).toMatchObject({
      next: -1,
      count: 12,
      current: { voice: 'done', entry: { game: 'duet' } },
    })
  })
  it('has a recorded guide for each step, the encore and profile setup in both languages', () => {
    for (const key of [...route.map((x) => x.voice), 'done', 'profile'] as (keyof typeof prompts)[]) {
      expect(prompts[key]).toHaveLength(2)
      for (const lang of ['lt', 'en'])
        expect(readFileSync('public/stories/guide-' + key + '-' + lang + '.mp3').length).toBeGreaterThan(
          10000,
        )
    }
  })
})
