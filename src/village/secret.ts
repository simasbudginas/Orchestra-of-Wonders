import { scale } from '../academy/notes'

// A four-bar tune built from the seven discoveries and the octave above DO.
// The map and the editable arrangement share the same notes and rhythm.
export const secretId = 'village-secret'
export const tempo = 108
export const pitches = [...scale, 72]
export const melody = [
  [0, 1],
  [2, 1],
  [4, 1],
  [2, 1],
  [3, 1],
  [5, 1],
  [4, 2],
  [1, 1],
  [2, 0.5],
  [3, 0.5],
  [4, 1],
  [6, 1],
  [7, 4],
].map(([degree, beats]) => ({ degree, beats, pitch: pitches[degree] }))
