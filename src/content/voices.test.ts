import { statSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { families, instruments, narrate, stopVoice } from '../instruments'

it('links the 27 bilingual introductions, part labels and narration assets by ID', () => {
  expect(instruments).toHaveLength(27)
  expect(families.map((_, i) => instruments.filter((j) => j.family === i).length)).toEqual([5, 7, 5, 8, 2])
  instruments.forEach(({ id, name, intro, parts }, i) => {
    expect(id).toBe(i)
    expect(parts).toHaveLength(3)
    for (const [lang, folder] of ['lt', 'en'].entries()) {
      expect(name[lang].trim()).toBeTruthy()
      expect(intro[lang].length).toBeGreaterThan(100)
      expect(new Set(parts.map((part) => part[lang].trim()).filter(Boolean)).size).toBe(3)
      expect(statSync(`public/voices/${folder}/${id}.mp3`).size).toBeGreaterThan(0)
    }
  })
})

afterEach(() => {
  stopVoice()
  vi.unstubAllGlobals()
})

class TestClip {
  src = ''
  volume = 0
  onended?: () => void
  onerror?: () => void
  pause = vi.fn()
  load = vi.fn()
  removeAttribute = vi.fn()
  play = vi.fn().mockResolvedValue(undefined)
}

function captureClips() {
  const clips: TestClip[] = []
  vi.stubGlobal(
    'Audio',
    class extends TestClip {
      constructor() {
        super()
        clips.push(this)
      }
    },
  )
  return clips
}

it('cancels the previous voice when switching languages and releases the active clip at the end', async () => {
  const clips = captureClips()
  const lt = narrate(7, 0, 0.6)
  const en = narrate(7, 1, 0.4)
  await expect(lt).rejects.toMatchObject({ name: 'AbortError' })
  expect(clips[0].pause).toHaveBeenCalledOnce()
  expect(clips[0].onended).toBeNull()
  expect(clips[1].src).toMatch(/voices\/en\/7\.mp3$/)
  expect(clips[1].volume).toBe(0.4)
  clips[1].onended!()
  await expect(en).resolves.toBeUndefined()
  expect(clips[1].removeAttribute).toHaveBeenCalledWith('src')
})

it('allows a retry after a load error and handles a manual skip', async () => {
  const clips = captureClips()
  const first = narrate(2, 0, 0.7)
  clips[0].onerror!()
  await expect(first).rejects.toThrow('Narration unavailable')
  const retry = narrate(2, 0, 0.7)
  expect(clips[1].src).toMatch(/voices\/lt\/2\.mp3$/)
  expect(clips[1].play).toHaveBeenCalledOnce()
  stopVoice()
  await expect(retry).rejects.toMatchObject({ name: 'AbortError' })
})
