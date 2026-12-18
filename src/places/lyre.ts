import { scale } from '../academy/notes'
export const pitches = [...scale, 72]
// Strings of equal mass per unit length under equal tension have f L = constant.
export function stringLength(pitch: number) {
  return 2 ** ((60 - pitch) / 12)
}
export function frequency(pitch: number) {
  return 440 * 2 ** ((pitch - 69) / 12)
}

const voicings = [
  [60, 64, 67, 72],
  [62, 65, 69, 72],
  [60, 65, 69, 72],
  [62, 64, 67, 71],
]
export function tuning(index: number) {
  const ideal = voicings[index % voicings.length]
  return {
    ideal,
    initial: ideal.map((target, i) => {
      const step = pitches.indexOf(target)
      return pitches[step + (step < 2 || (step <= 5 && i % 2 === 0) ? 2 : -2)]
    }),
  }
}
