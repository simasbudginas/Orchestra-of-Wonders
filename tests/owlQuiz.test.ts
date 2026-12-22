import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { availableWorks, works } from '../src/catalog/works'
import { families, instruments } from '../src/instruments'
import { samplePitches } from '../src/music/bank'
import { orchestra } from '../src/places/owlOrchestra'
import { ask, drawTopic, topics, voiceTrack } from '../src/places/quizQuestions'
import { remember, sanitizeOwl } from '../src/places/owlProgress'
import { prompts } from '../src/places/owlPrompts'
import { facts } from '../src/places/owlFacts'
import { cards } from '../src/places/taleCards'
import { storyFacts } from '../src/places/book'

const levels = [0, 1, 2] as const
const all = levels.map((level) => topics(level, works))
const first = availableWorks({ earned: {} })

describe('Owl listening and history cards', () => {
  it('uses the entire unlocked repertoire without hardcoding new tune IDs', () => {
    for (const level of levels) {
      const starters = topics(level, first)
      const allowed = new Set(first.map((w) => w.id))
      const complete = all[level]
      expect(
        starters
          .filter((c) => c.kind !== 'picture' && c.kind !== 'story')
          .every((c) => allowed.has(c.work.id)),
      ).toBe(true)
      expect(new Set(complete.map((c) => c.key)).size).toBe(complete.length)
      expect(new Set(complete.map((c) => c.work.id)).size).toBe(works.length)
      const added = { ...first[0], title: 'New work', id: 'next-pack-test', composer: 'Example' }
      const grown = topics(level, [...first, added]).filter((c) => c.work.id === added.id)
      expect(grown.length).toBeGreaterThanOrEqual(4)
      expect(grown.every((c) => c.key.endsWith(':next-pack-test'))).toBe(true)
    }
  })
  it('offers two or three distinct choices, bounded examples and valid clues in both languages', () => {
    for (const level of levels) {
      for (const topic of all[level]) {
        const q = ask(topic, level, works)
        expect(q.choices).toHaveLength(level ? 3 : 2)
        expect(q.choices[q.correct]).toBeDefined()
        for (const lang of [0, 1]) {
          expect(q.prompt[lang]).toBeTruthy()
          expect(q.clue[lang]).toBeTruthy()
          expect(new Set(q.choices.map((o) => o.label[lang])).size).toBe(q.choices.length)
          expect(q.choices.every((o) => o.label[lang])).toBe(true)
        }
        expect(q.notes.length).toBeGreaterThan(0)
        expect(
          q.notes.every(
            (n) => n.at >= 0 && n.length > 0 && n.at + n.length < 6 && n.pitch >= 0 && n.pitch <= 127,
          ),
        ).toBe(true)
        if (topic.kind === 'melody') expect(q.choices[q.correct].label[0]).toBe(topic.work.title)
        if (topic.kind === 'composer') expect(q.choices[q.correct].label[0]).toBe(topic.work.composer)
        if (topic.fact) expect(q.choices[q.correct].label).toEqual(topic.fact.options[0])
      }
    }
  })
  it('agrees with the audible examples even at either end of the random choices', () => {
    for (const level of levels) {
      for (const topic of all[level].filter((c) => c.work === works[0])) {
        for (const random of [0, 0.3334, 0.58, 0.99999]) {
          const { notes, choices, correct, instrument } = ask(topic, level, works, () => random)
          const right = choices[correct]
          const delta = notes.at(-1)!.pitch - notes[0].pitch
          switch (topic.kind) {
            case 'rise':
            case 'last':
              expect(right.symbol).toBe(delta > 0 ? '↗' : delta < 0 ? '↘' : '=')
              break
            case 'count':
              expect(+right.label[0]).toBe(notes.length)
              break
            case 'distance':
              expect(+right.label[0]).toBe(Math.abs(delta))
              break
            case 'length':
              expect(+right.symbol!).toBe(
                1 + notes.findIndex((n) => n.length === Math.max(...notes.map((n) => n.length))),
              )
              break
            case 'tempo':
              expect(notes.slice(4).map((n) => n.pitch)).toEqual(notes.slice(0, 4).map((n) => n.pitch))
              expect(right.symbol).toBe(notes[1].at < notes[5].at - notes[4].at ? '1' : '2')
              break
            case 'timbre':
              expect(right.icon).toBe(instrument)
              break
            case 'family':
              expect(families).toContain(right.label)
              break
            case 'change': {
              const changed = notes.slice(3).flatMap((n, i) => (n.pitch === notes[i].pitch ? [] : [i + 1]))
              expect(changed).toEqual([+right.symbol!])
              break
            }
          }
        }
      }
    }
  })
  it('covers the starting deck before reusing a topic across reloads, then gives priority to new cards', () => {
    for (const level of levels) {
      const pool = topics(level, first)
      let progress = sanitizeOwl({ level })
      for (let i = 0; i < pool.length; i++) {
        const card = drawTopic(progress, pool, () => 0.42)
        expect(progress.seen).not.toContain(card.key)
        if (i < 5) {
          expect(progress.seen.some((k) => k.endsWith(':' + card.work.id))).toBe(false)
        }
        progress = sanitizeOwl(JSON.parse(JSON.stringify(remember(progress, card.key))))
      }
      expect(progress.seen).toHaveLength(pool.length)
      const next = drawTopic(progress, pool)
      expect(progress.seen.slice(-5)).not.toContain(next.key)
      expect(progress.seen).not.toContain(drawTopic(progress, all[level]).key)
    }
  })
  it('offers twenty illustrated orchestra riddles with six playable notes from the first visit', () => {
    expect(orchestra).toHaveLength(20)
    expect(new Set(orchestra.map((r) => r.instrument)).size).toBe(20)
    expect(new Set(orchestra.map((r) => instruments[r.instrument].family)).size).toBe(families.length)
    for (const lang of [0, 1]) expect(new Set(orchestra.map((r) => r.question[lang])).size).toBe(20)
    for (const level of levels) {
      const cards = topics(level, first).filter((topic) => topic.kind === 'orchestra')
      expect(cards).toHaveLength(20)
      for (const card of cards) {
        const { instrument, others, octaves } = card.riddle!
        const q = ask(card, level, first)
        expect(q.instrument).toBe(instrument)
        expect(q.choices[q.correct].icon).toBe(instrument)
        expect(q.choices[q.correct].label).toEqual(instruments[instrument].name)
        const options = q.choices.filter((_, n) => n !== q.correct).map((o) => o.icon)
        if (!level) expect(options).toEqual(others.slice(0, 1))
        if (level === 2) expect(new Set(options)).toEqual(new Set(others.slice(1)))
        for (const option of q.choices) {
          expect(
            readFileSync('public/thumbs/' + option.icon + '.webp')
              .slice(8, 12)
              .toString(),
          ).toBe('WEBP')
        }
        expect(q.notes).toHaveLength(6)
        for (const [i, note] of q.notes.entries()) {
          expect(note.pitch).toBe(octaves === 'rhythm' ? 60 : card.work.notes[i].pitch + 12 * octaves)
          expect(samplePitches[instrument].main.some((p) => Math.abs(note.pitch - p) < 4)).toBe(true)
        }
      }
    }
  })
  it('gives four different rounds of five in the orchestra filter, even after mixed play and reloads', () => {
    const pool = topics(0, first)
    const mixed = pool.filter((c) => c.kind === 'orchestra')
    for (const prior of [0, 4, 19, 20]) {
      let progress = sanitizeOwl({ orchestra: true, seen: mixed.slice(0, prior).map((item) => item.key) })
      const seen = new Set<string>()
      for (let i = 0; i < 20; i++) {
        const topic = drawTopic(progress, pool, () => 0.1)
        expect(topic.kind).toBe('orchestra')
        expect(seen.has(topic.key)).toBe(false)
        seen.add(topic.key)
        progress = sanitizeOwl(JSON.parse(JSON.stringify(remember(progress, topic.key))))
      }
      expect(progress.seen).toHaveLength(20)
      expect(drawTopic(progress, pool).key).toBe(progress.seen[0])
      expect(drawTopic({ ...progress, orchestra: false }, pool).kind).not.toBe('orchestra')
    }
    expect(sanitizeOwl({ orchestra: 'yes' }).orchestra).toBeUndefined()
  })
  it('repairs invalid imports and keeps each item once, newest last', () => {
    expect(sanitizeOwl(undefined)).toEqual({ level: 0, seen: [] })
    const data = sanitizeOwl({
      level: 32,
      seen: [{}, null, '', 'count:spring', 'timbre:roosters', 'count:spring'],
    })
    expect(remember(data, 'count:spring')).toEqual({ level: 0, seen: ['timbre:roosters', 'count:spring'] })
  })
  it('supplies a bilingual local question clip for each template and fact', () => {
    const clips = new Set<string>()
    for (const topic of all.flat()) {
      for (const lang of [0, 1] as const) {
        const path = voiceTrack(topic, lang)
        if (!/^\/(stories|chapters)\/quiz-/.test(path) || clips.has(path)) continue
        clips.add(path)
        const track = readFileSync('public' + path)
        const header = track.indexOf(topic.kind === 'picture' ? 'Xing' : 'Info')
        expect(header).toBeGreaterThan(0)
        expect(track.readUInt32BE(header + 12)).toBeLessThanOrEqual(track.length)
        expect(track.readUInt32BE(header + 8) * 0.024).toBeGreaterThan(0.8)
      }
    }
    expect(clips.size).toBe(
      2 *
        (facts.length +
          storyFacts.length +
          Object.keys(prompts).length +
          Object.keys(cards).length +
          orchestra.length +
          works.length),
    )
  })
})
