import { readFileSync, readdirSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { works, availableWorks } from '../src/catalog/works'
import { shelf, shelves, searchStories, nextStory, deal } from '../src/places/storyShelf'
import { episodes } from '../src/places/episodes'
import { stories } from '../src/places/book'
import { storyCount } from '../src/places/storyCount'
import { sectionAt } from '../src/places/taleCards'
import { example } from '../src/places/example'
import { ask, topics, drawTopic } from '../src/places/quizQuestions'
import { sanitizeOwl, remember } from '../src/places/owlProgress'

describe('Owl story shelf', () => {
  it('pairs every score with an original tale, three scenes and a factual investigation', () => {
    expect(episodes.length).toBe(works.length * 2)
    expect(shelf.length).toBe(storyCount)
    expect(new Set(shelf.map((s) => s.id)).size).toBe(shelf.length)
    expect(shelves.length).toBe(works.length)
    for (const { work, stories } of shelves) {
      expect(stories.filter((s) => s.kind !== 'classic').map((s) => s.kind)).toEqual(['dream', 'find'])
      expect(stories.find((s) => s.kind === 'dream')?.scenes).toHaveLength(3)
      for (const story of stories) {
        expect(story.lines).toHaveLength(4)
        for (const pair of [story.title, story.credit, story.captions, ...story.lines]) {
          expect(pair).toHaveLength(2)
          expect(pair.every((line) => line.trim())).toBe(true)
        }
        expect(story.answers.length).toBe(story.kind === 'find' ? 3 : 2)
        for (const field of [1, 2])
          expect(new Set(story.answers.map((a) => a[field])).size).toBe(story.answers.length)
        for (const answer of story.answers) expect(answer.length === 3 && answer.every(Boolean)).toBe(true)
        for (const value of [0, 0.99]) {
          const card = deal(story, () => value)
          expect(card.choices[card.correct]).toBe(story.answers[0])
          expect(card.choices).toHaveLength(2)
          expect(card.choices[1 - card.correct]).not.toBe(story.answers[0])
        }
      }
      expect(stories.find((s) => s.kind === 'find')?.lines[1]).toEqual(work.context)
    }
    for (const lang of [0, 1]) {
      expect(new Set(episodes.map((e) => e.title[lang])).size).toBe(episodes.length)
      for (const line of [0, 3])
        expect(new Set(episodes.map((e) => e.lines[line][lang])).size).toBe(episodes.length)
    }
  })
  it('keeps classic progress and finds the next unfinished chapter across a wrap', () => {
    const saved = stories.map((s) => s.id)
    expect(nextStory(saved)?.kind).toBe('dream')
    expect(nextStory(saved, shelf.at(-1))?.id).toBe(episodes[0].id)
    expect(
      nextStory(
        shelf.slice(1).map((s) => s.id),
        shelf[1],
      ),
    ).toBe(shelf[0])
    expect(nextStory(shelf.map((s) => s.id))).toBeUndefined()
    expect(searchStories('', 'classic', saved, true)).toHaveLength(0)
    expect(searchStories('  seselis ', 'dream', [], true)[0].work.id).toBe('jacques')
    expect(searchStories('Für Elise', 'all', [], false)[0].stories).toHaveLength(2)
    expect(searchStories('BACH', 'find', [], false).some((g) => g.work.id === 'suite')).toBe(true)
    for (const { work, stories } of shelves)
      expect(searchStories(work.title, 'all', [], false).find((g) => g.work === work)?.stories).toEqual(
        stories,
      )
  })
  it('keeps voice, captions, note attacks and question boundaries together in each language', () => {
    expect(readdirSync('public/chapters').filter((f) => f.endsWith('.mp3'))).toHaveLength(works.length * 6)
    for (const story of shelf.filter((s) => s.kind !== 'classic')) {
      const notes = example(story.work, story.kind === 'dream')
      expect(notes.length).toBeGreaterThan(1)
      const last = notes.at(-1)!
      for (const lang of [0, 1]) {
        const marks = story.markers[lang]
        expect(marks).toHaveLength(6)
        expect(marks[0]).toBe(0)
        for (const [i, t] of marks.slice(0, 5).entries()) {
          expect(sectionAt(marks, t)).toBe(i)
          expect(marks[i + 1] - t).toBeGreaterThan(0.5)
        }
        expect(marks[4] - marks[3]).toBeCloseTo(last.time + last.duration + 1, 2)
        const file = readFileSync('public/chapters/' + story.id + (lang ? '-en.mp3' : '-lt.mp3'))
        const offset = file.indexOf('Info')
        expect(offset).toBeGreaterThan(0)
        expect(file.readUInt32BE(offset + 12)).toBeLessThanOrEqual(file.length)
        expect(Math.abs(file.readUInt32BE(offset + 8) * 0.024 - marks[5])).toBeLessThan(0.09)
      }
    }
  })
  it('offers the whole discovery deck on request, preserving mixed mode, language and level history', () => {
    const full = topics(2, works)
    const starters = topics(0, availableWorks({ earned: {} }))
    expect(starters.filter((t) => t.kind === 'find')).toHaveLength(15)
    let progress = sanitizeOwl({ discoveries: true, seen: ['count:spring'] })
    const seen = new Set()
    for (let i = 0; i < works.length; i++) {
      const card = drawTopic(progress, full)
      expect(card.kind).toBe('find')
      expect(seen.has(card.key)).toBe(false)
      seen.add(card.key)
      const story = episodes.find((e) => e.id === 'find-' + card.work.id)!
      const q = ask(card, 2, works)
      expect(q.prompt).toEqual(story.lines[3])
      expect(q.choices[q.correct].label).toEqual(story.answers[0].slice(1))
      progress = sanitizeOwl(JSON.parse(JSON.stringify(remember(progress, card.key))))
    }
    expect(drawTopic(progress, full).key).toBe(progress.seen[1])
    expect(sanitizeOwl({ orchestra: true, discoveries: true }).discoveries).toBeUndefined()
    expect(sanitizeOwl({ discoveries: 'yes' }).discoveries).toBeUndefined()
  })
})
