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
    expect(chapters).toHaveLength(6)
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
