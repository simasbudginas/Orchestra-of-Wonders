import { readFileSync } from 'node:fs'
import { expect, describe, it } from 'vitest'
import { stories } from '../src/places/book'
import { cards, sectionAt, type Chapter } from '../src/places/taleCards'
import { timings } from '../src/places/narration'
import tales from '../src/places/tales.json'
import prompts from '../src/content/prompts.json'

// Both story and prompt encoders use 24 ms frames. Compare the advertised
// length and byte count so a truncated offline story can't lose the question.
function duration(name: string, stereo: boolean) {
  const track = readFileSync('public/stories/' + name + '.mp3')
  const header = track.indexOf(stereo ? 'Xing' : 'Info')
  expect(header).toBeGreaterThan(0)
  expect(track.readUInt32BE(header + 12)).toBeLessThanOrEqual(track.length)
  return track.readUInt32BE(header + 8) * 0.024
}
describe('Owl’s Library', () => {
  it('links each story to one book page and two picture answers', () => {
    const chapters = Object.keys(tales).sort()
    expect(chapters).toHaveLength(10)
    expect(stories.map((s) => s.id).sort()).toEqual(chapters)
    expect(Object.keys(cards).sort()).toEqual(chapters)
    expect(Object.keys(timings).sort()).toEqual(chapters)
    for (const { choices, correct } of Object.values(cards)) {
      for (const lang of [1, 2]) {
        expect(choices[correct][lang]).toBeTruthy()
        expect(choices[0][lang]).not.toBe(choices[1][lang])
      }
    }
  })
  for (const lang of [0, 1] as const) {
    const tag = lang ? 'en' : 'lt'
    it('provides a short guide for each ' + tag + ' prompt', () => {
      for (const [key, pair] of Object.entries(prompts)) {
        expect(pair[lang]).toBeTruthy()
        expect(duration('guide-' + key + '-' + tag, false)).toBeGreaterThan(1)
      }
    })
    it.each(Object.keys(tales) as Chapter[])(
      'aligns the ' + tag + ' speech, music and question in %s',
      (id) => {
        const cues = timings[id][lang]
        expect(cues).toHaveLength(6)
        expect(cues[0]).toBe(0)
        expect(tales[id]).toHaveLength(4)
        expect(tales[id].every((pair) => pair[lang])).toBe(true)
        expect(cues[4] - cues[3]).toBeGreaterThanOrEqual(6)
        for (let i = 0; i < 5; i++) {
          expect(cues[i + 1]).toBeGreaterThan(cues[i])
          expect(sectionAt(cues, cues[i])).toBe(i)
          expect(sectionAt(cues, cues[i + 1] - 0.001)).toBe(i)
        }
        expect(sectionAt(cues, cues[5])).toBe(4)
        expect(Math.abs(duration(id + '-' + tag, true) - cues[5])).toBeLessThan(0.06)
      },
    )
  }
})

import { quizDeck, roundSize } from '../src/places/book'
import { firstScene, episodes, makePuzzle } from '../src/places/mysteries'
import { works } from '../src/catalog/works'

describe('Owl’s continuing rounds', () => {
  it('covers 30 distinct questions in six rounds and provides three choices per language', () => {
    const deck = quizDeck()
    expect(deck.length).toBe(6 * roundSize)
    for (const lang of [0, 1]) {
      expect(new Set(deck.map(({ story }) => story.question[lang])).size).toBe(deck.length)
      for (const { story, choices } of deck) {
        expect(choices.filter((c) => c === story.answer)).toHaveLength(1)
        expect(new Set(choices.map((c) => c[lang])).size).toBe(3)
      }
    }
    for (let i = 0; i < deck.length; i += roundSize) {
      expect(new Set(deck.slice(i, i + roundSize).map(({ story }) => story.id)).size).toBe(roundSize)
    }
  })

  it('resumes at the first unsolved scene, then reopens an adventure with fresh musical puzzles', () => {
    const earned: Record<string, number> = {}
    for (let i = 0; i < episodes.length * 3; i++) {
      expect(firstScene(earned)).toBe(i)
      earned['library:mystery-' + i] = 3
    }
    expect(firstScene(earned, () => 0.999)).toBe((episodes.length - 1) * 3)
    expect(makePuzzle(0, works, works[0].id, () => 0).work.id).not.toBe(works[0].id)
  })

  it('matches each answer to the audible change across all works in both directions', () => {
    for (const work of works)
      for (const side of [0, 1]) {
        for (const i of [0, 1, 2, 3]) {
          const { kind, correct, phrases } = makePuzzle(i, [work], undefined, () => side * 0.8)
          expect(correct).toBe(side)
          for (const phrase of phrases) {
            expect(phrase).toHaveLength(4)
            expect(
              phrase.every(
                (n) => n.at >= 0 && n.length > 0 && n.at + n.length < 2.85 && Number.isFinite(n.pitch),
              ),
            ).toBe(true)
          }
          if (kind === 'register') expect(phrases[correct][0].pitch - phrases[1 - correct][0].pitch).toBe(12)
          if (kind === 'pace') expect(phrases[correct][3].at).toBeLessThan(phrases[1 - correct][3].at)
          if (kind === 'colour') expect(phrases[0][0].instrument).toBe(correct ? 5 : 25)
          if (kind === 'echo') expect(phrases[1][3].pitch - phrases[0][3].pitch).toBe(correct ? 5 : 0)
        }
      }
  })
})

it('includes a complete recording for every riddle and its closing scene in each language', () => {
  for (const [i, episode] of episodes.entries()) {
    expect(episode.lines.length).toBe(episode.trials.length + 1)
    for (const line of episode.lines.keys())
      for (const lang of ['lt', 'en'])
        expect(duration('mystery-' + i + '-' + line + '-' + lang, false)).toBeGreaterThan(1)
  }
})
