import { statSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { families, instruments, narrate, replaySentence, setVoiceSpeed, stopVoice } from '../instruments'
import { narrationLines } from './sentences'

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
      const { size } = statSync(`public/voices/${folder}/${id}.mp3`)
      const lines = narrationLines(instruments[i], lang as 0 | 1)
      expect(lines.map((line) => line.text).join(' ')).toBe(intro[lang])
      expect(lines[0].start).toBe(0)
      // The fixed 64 kbps mono tracks contain about 8000 bytes per second.
      expect(lines.every(({ start }, j) => start < size / 8000 && (!j || start > lines[j - 1].start))).toBe(
        true,
      )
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
  playbackRate = 1
  currentTime = 0
  preservesPitch = false
  ontimeupdate?: () => void
  onended?: () => void
  onerror?: () => void
  pause = vi.fn()
  load = vi.fn()
  removeAttribute = vi.fn()
  play = vi.fn().mockResolvedValue(undefined)
}

it('uses the media clock to keep sentence highlighting and replay in sync at different speeds', async () => {
  const clips = captureClips()
  const onTime = vi.fn()
  const narration = narrate(1, 0, 0.8, { speed: 0.9, onTime })
  expect(clips[0].preservesPitch).toBe(true)
  expect(clips[0].playbackRate).toBe(0.9)
  setVoiceSpeed(0.8)
  expect(clips[0].playbackRate).toBe(0.8)
  replaySentence(3.21)
  clips[0].ontimeupdate!()
  expect(onTime).toHaveBeenLastCalledWith(3.21)
  clips[0].onended!()
  await narration
  expect(clips[0].ontimeupdate).toBeNull()
  replaySentence(1)
  expect(clips[0].currentTime).toBe(3.21)
})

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
