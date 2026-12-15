/** Four repeats of a painted cyclorama keep the skyline continuous in orbit mode. */
export const worlds = {
  // Sky, hills, foreground, and fabric accents
  spring: ['#153c75', '#166d77', '#153257', '#1b9984'],
  joy: ['#46218e', '#693967', '#391853', '#cf4268'],
  bells: ['#0e1749', '#253677', '#171738', '#b4224d'],
  king: ['#0b052f', '#067986', '#021a2b', '#079e9f'],
  night: ['#0d0a44', '#2f1e74', '#18123f', '#5641b6'],
  wish: ['#531d72', '#53285f', '#271949', '#008287'],
  cancan: ['#571285', '#732956', '#35163d', '#c52249'],
  tell: ['#002778', '#4d3e87', '#2c2257', '#076ca0'],
  birthday: ['#3423a2', '#572773', '#381e5a', '#c8398c'],
  fairy: ['#5b1e88', '#673784', '#2a1c59', '#9854bc'],
}
export function palette(id: string) {
  return worlds[id as keyof typeof worlds] ?? worlds.night
}

export function paint(size: number, draw: (ctx: CanvasRenderingContext2D) => void, height = size) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = height
  draw(canvas.getContext('2d')!)
  return canvas
}

export function seeded(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
