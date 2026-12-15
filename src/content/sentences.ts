import type { Instrument } from '../instruments'
import lt from './lt.json'
import en from './en.json'

// Offsets are measured in the original MP3's clock. Playback speed and
// replaying a line both change currentTime, so no additional timer is needed.
const timings: Record<number, number[]>[] = [lt, en]
export function narrationLines(item: Instrument, lang: 0 | 1) {
  const starts = timings[lang][item.id]
  return item.intro[lang].split(/(?<=[.!?])\s+/).map((text, i) => ({ text, start: starts[i] }))
}
