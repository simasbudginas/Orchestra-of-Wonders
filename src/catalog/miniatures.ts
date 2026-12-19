// One-voice study excerpts. Beat counts preserve the interval between
// attacks. Zero pitch leaves a rest. Sources and changes are in docs/catalog.md.
function phrase(bpm: number, values: (number | [number, number])[]) {
  let total = 0
  const notes = []
  for (const token of values) {
    const [pitch, beats] = typeof token === 'number' ? [token, 1] : token
    if (pitch) notes.push({ pitch, at: total, beats })
    total += beats
  }
  return { bpm, notes, total }
}

function broken(a: number, b: number, c: number, d: number, e: number): [number, number][] {
  const shape = [a, b, c, d, e, c, d, e]
  return [...shape, ...shape].map((pitch) => [pitch, 0.25])
}

const archive =
  'https://github.com/MutopiaProject/MutopiaProject/blob/f0ea248460277d69abe497f962c492d35886b1d4/ftp/'
export const miniatures = {
  prelude: {
    title: 'Praeludium I',
    composer: 'Johann Sebastian Bach',
    source: archive + 'BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.ly',
    ...phrase(62, [
      ...broken(60, 64, 67, 72, 76),
      ...broken(60, 62, 69, 74, 77),
      ...broken(59, 62, 67, 74, 77),
      ...broken(60, 64, 67, 72, 76),
      [60, 2],
    ]),
  },
  elise: {
    title: 'Für Elise',
    composer: 'Ludwig van Beethoven',
    source: archive + 'BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59.ly',
    // Eighth-note pulse. Reduce the upper line and leave its rests in place.
    ...phrase(130, [
      [76, 0.5],
      [75, 0.5],
      [76, 0.5],
      [75, 0.5],
      [76, 0.5],
      [71, 0.5],
      [74, 0.5],
      [72, 0.5],
      69,
      [0, 0.5],
      [60, 0.5],
      [64, 0.5],
      [69, 0.5],
      71,
      [0, 0.5],
      [64, 0.5],
      [68, 0.5],
      [71, 0.5],
      72,
      [0, 0.5],
      [64, 0.5],
      [76, 0.5],
      [75, 0.5],
      [76, 0.5],
      [75, 0.5],
      [76, 0.5],
      [71, 0.5],
      [74, 0.5],
      [72, 0.5],
      69,
      [0, 0.5],
      [60, 0.5],
      [64, 0.5],
      [69, 0.5],
      71,
      [0, 0.5],
      [64, 0.5],
      [72, 0.5],
      [71, 0.5],
      [69, 2],
    ]),
  },
  lullaby: {
    title: 'Wiegenlied',
    composer: 'Johannes Brahms',
    source: archive + 'BrahmsJ/O49/Wiegenlied/Wiegenlied-lys/Wiegenlied.ly',
    // Transpose the vocal line from E flat to C.
    ...phrase(78, [
      [64, 0.5],
      [64, 0.5],
      [67, 1.5],
      [64, 0.5],
      64,
      67,
      0,
      [64, 0.5],
      [67, 0.5],
      72,
      [71, 1.5],
      [69, 0.5],
      69,
      67,
      [62, 0.5],
      [64, 0.5],
      65,
      62,
      [62, 0.5],
      [64, 0.5],
      65,
      0,
      [62, 0.5],
      [65, 0.5],
      [71, 0.5],
      [69, 0.5],
      67,
      71,
      [72, 2],
    ]),
  },
  gymnopedie: {
    title: 'Gymnopédie nº 1',
    composer: 'Erik Satie',
    source: archive + 'SatieE/gymnopedie_1/gymnopedie_1.ly',
    // Begin at the melodic entrance, abbreviating the long final tie.
    ...phrase(68, [66, 69, 67, 66, 61, 59, 61, 62, [57, 3], [54, 3]]),
  },
  chopin: {
    title: 'Prélude nº 4',
    composer: 'Fryderyk Chopin',
    source: archive + 'ChopinFF/O28/Chop-28-4/Chop-28-4.ly',
    ...phrase(82, [[59, 0.75], [71, 0.25], [71, 3], 72, [71, 3], 72, [71, 3], 72, [71, 3], 70, [69, 3]]),
  },
}
