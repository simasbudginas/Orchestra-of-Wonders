import { it, expect, vi } from 'vitest'
import { read, defaultSettings } from '../src/save'

it('replaces only the old presets, and allows re-selecting them later', () => {
  const keys = ['DFJ', 'ZXCV', 'DFGJK'].map((s) => s.split(''))
  let saved: object = { keys, volume: 0.2 }
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved) })
  try {
    const settings = read('settings', defaultSettings)
    expect(settings.keys.map((row) => row.join(''))).toEqual(['ASD', 'ZXCV', 'ASDFG'])
    expect(settings.volume).toBe(0.2)
    saved = { ...settings, keys }
    expect(read('settings', defaultSettings).keys).toEqual(keys)
  } finally {
    vi.unstubAllGlobals()
  }
})
