// Each destination adds an original eight-note call and answer to My Music.
// The course and the home performance share pitch, length and tempo.
function tune(
  id: string,
  name: [string, string],
  art: string,
  color: string,
  bpm: number,
  pitches: number[],
) {
  return {
    id,
    name,
    art: '/worlds/' + art + '.webp',
    color,
    bpm,
    notes: pitches.map((pitch, i) => ({
      pitch,
      at: i + (i >= 4 ? 1 : 0),
      beats: i % 4 === 3 ? 2 : 1,
    })),
  }
}
export const trailWorlds = [
  tune(
    'meadow',
    ['Rasos takas', 'Dewdrop trail'],
    'spring',
    '#9ace54',
    104,
    [60, 64, 67, 69, 67, 64, 62, 60],
  ),
  tune('moon', ['Mėnulio pilis', 'Moon castle'], 'night', '#a6b0ff', 96, [69, 72, 71, 69, 64, 67, 64, 69]),
  tune(
    'carnival',
    ['Cirko žiburiai', 'Circus lights'],
    'cancan',
    '#ff9666',
    120,
    [67, 67, 72, 67, 69, 71, 72, 67],
  ),
  tune('snow', ['Sniego varpeliai', 'Snow bells'], 'bells', '#a1e6ff', 112, [72, 71, 69, 67, 64, 67, 71, 72]),
  tune(
    'castle',
    ['Saldainių rūmai', 'Candy palace'],
    'fairy',
    '#ff9bcf',
    124,
    [65, 69, 72, 69, 67, 65, 64, 65],
  ),
  tune('forest', ['Aidų giria', 'Echo woods'], 'king', '#4bedd4', 100, [62, 65, 69, 67, 62, 65, 64, 62]),
  tune('ballroom', ['Šokių menė', 'The ballroom'], 'halls', '#f4c161', 116, [67, 71, 69, 67, 62, 64, 69, 67]),
  tune('stars', ['Virš debesų', 'Above the clouds'], 'joy', '#ffd6aa', 108, [60, 67, 64, 72, 71, 69, 67, 72]),
]
export const trailMelody = { ...trailWorlds[0], id: 'trail-meadow', title: 'Rasos takas' }
// Three timbres across eight destinations make each return sound different.
export function instrumentAt(level: number) {
  return [25, 4, 26][(level - 1) % 3]
}

export function worldAt(level: number) {
  return trailWorlds[(level - 1) % trailWorlds.length]
}
