import type { Work } from '../catalog/works'
import type { Chapter } from './taleCards'

type Pair = [string, string]
type Mode = 'pace' | 'register' | 'echo' | 'colour'
type Episode = {
  title: Pair
  art: Chapter
  lines: [Pair, Pair, Pair, Pair]
  trials: [Mode, Mode, Mode]
}

export const episodes: Episode[] = [
  {
    title: ['Dingęs pavasaris', 'The missing spring'],
    art: 'spring',
    lines: [
      [
        'Žiema užrakino sodą. Atskrenda du paukščiai su raktais!',
        'Winter locked the garden. Two birds bring keys!',
      ],
      [
        'Vartai atsidarė! Anapus upelio atsiliepia paukštelis.',
        'The gates swung open! A bird calls back across the stream.',
      ],
      [
        'Upelis pajudėjo. Net snaigės virto lašais!',
        'The stream is flowing. Even the snowflakes have turned to drops!',
      ],
      ['Pražydo pirma žibutė. Pavasaris sugrįžo!', 'The first flower opened. Spring is back!'],
    ],
    trials: ['register', 'echo', 'pace'],
  },
  {
    title: ['Paskutinis žiburys', 'The last lantern'],
    art: 'night',
    lines: [
      ['Mėnulis pasiklydo rūke. Kas jį šaukia?', 'The moon is lost in fog. Who is calling?'],
      ['Žiburys sužibo du kartus. Ten slepiasi takas!', 'The lantern flashed twice. There is a hidden path!'],
      ['Takas baigėsi. Mėnulis lipa per debesis.', 'The path ends here. The moon climbs through clouds.'],
      [
        'Žiburys užgeso, bet mėnulis jau apšvietė kelią.',
        'The lantern went out, but the moon now lights the path.',
      ],
    ],
    trials: ['colour', 'pace', 'register'],
  },
  {
    title: ['Užburta ola', 'The magic cave'],
    art: 'king',
    lines: [
      ['Trolis saugo olos duris. Pasibelskime!', 'A troll guards the cave. Let’s knock!'],
      [
        'Durys prasivėrė. Gilumoje groja nematomas muzikantas.',
        'The door opens a crack. An invisible musician is playing.',
      ],
      ['Trolis ieško draugų. Girdi jų žingsnius?', 'The troll is looking for friends. Hear their footsteps?'],
      [
        'Visi susirinko šokti. Ir trolis pakvietė tave!',
        'Everyone came to dance. The troll invites you too!',
      ],
    ],
    trials: ['echo', 'colour', 'pace'],
  },
  {
    title: ['Nykštukų paštas', 'Elf post'],
    art: 'tell',
    lines: [
      [
        'Du žirgai veža laiškus. Kuris pirmas pasieks pilį?',
        'Two horses carry letters. Who will reach the castle first?',
      ],
      ['Vienas laiškas pakilo su vėju. Kur jo ieškosime?', 'The wind caught a letter. Where should we look?'],
      [
        'Laiškas rastas! Viduje nupieštas instrumentas.',
        'Found it! There is a drawing of an instrument inside.',
      ],
      [
        'Tai kvietimas į pilies koncertą. Žirgai jau balnojami!',
        'It’s a castle concert invitation. Saddle up!',
      ],
    ],
    trials: ['pace', 'register', 'colour'],
  },
  {
    title: ['Dvi snaigės', 'Two snowflakes'],
    art: 'bells',
    lines: [
      [
        'Ant rogių nutūpė dvi snaigės. Jos ieško viena kitos.',
        'Two snowflakes land on the sleigh. They are looking for each other.',
      ],
      ['Pakilo vėjas! Rogės neria tarp pušų.', 'The wind picks up! The sleigh darts between the pines.'],
      [
        'Snaigės susitiko. Ar jos išmoko tą pačią dainą?',
        'The snowflakes meet. Did they learn the same song?',
      ],
      ['Jos susikibo ir dabar šoka ant tavo delno!', 'They joined hands and now dance on your palm!'],
    ],
    trials: ['register', 'pace', 'echo'],
  },
  {
    title: ['Staigmena Pelėdai', 'A surprise for Owl'],
    art: 'birthday',
    lines: [
      ['Pelytė siunčia slaptą kvietimą. Kas atsiliepia?', 'Mouse sends a secret invitation. Who answers?'],
      ['Kiškis mokosi sveikinimo. Patikrink jo melodiją.', 'Rabbit rehearses a greeting. Check his tune.'],
      ['Meškiukas neša tortą. Kuri žvakutė aukščiau?', 'Bear brings the cake. Which candle is higher?'],
      ['Su gimtadieniu, Pelėda! Ji skuba visus apkabinti.', 'Happy birthday, Owl! She gives everyone a hug.'],
    ],
    trials: ['colour', 'echo', 'register'],
  },
]

export const puzzles = {
  pace: {
    prompt: ['Kuri melodija greitesnė?', 'Which tune is faster?'],
    hint: ['Kur natos skamba tankiau?', 'Which notes are closer together?'],
  },
  register: {
    prompt: ['Kuri melodija aukštesnė?', 'Which tune is higher?'],
    hint: ['Kuri skamba kaip paukštelis?', 'Which sounds like a little bird?'],
  },
  echo: {
    prompt: ['Ar antroji melodija tokia pati?', 'Is the second tune the same?'],
    hint: ['Palygink paskutines natas.', 'Compare the last notes.'],
  },
  colour: {
    prompt: ['Kuris instrumentas groja?', 'Which instrument is playing?'],
    hint: ['Girdi ilgą pūtimą ar klavišų smūgius?', 'Long breaths or piano keys?'],
  },
} as const

export function firstScene(earned: Record<string, number>, random = Math.random) {
  const count = episodes.length * 3
  for (let i = 0; i < count; i++) if (!earned['library:mystery-' + i]) return i
  return Math.floor(random() * episodes.length) * 3
}

// Compare the same four-note motif twice. Only one musical property changes.
// Use the original relative timing with a bounded tempo for short comparisons.
export function makePuzzle(scene: number, works: Work[], previous?: string, random = Math.random) {
  const pool = works.filter((w) => w.id !== previous)
  const work = pool[Math.floor(random() * pool.length)]
  const episode = episodes[Math.floor(scene / 3)]
  const kind = episode.trials[scene % 3]
  const correct = random() < 0.5 ? 0 : 1
  const answers: [string, string, string][] =
    kind === 'colour'
      ? [
          ['🎹', 'Pianinas', 'Piano'],
          ['🪈', 'Fleita', 'Flute'],
        ]
      : kind === 'echo'
        ? [
            ['=', 'Tokia pati', 'Same'],
            ['≠', 'Kitokia', 'Different'],
          ]
        : [
            ['1', 'Pirma', 'First'],
            ['2', 'Antra', 'Second'],
          ]
  const notes = work.notes.slice(0, 4)
  const span = notes.at(-1)!.at - notes[0].at
  const octave = 12 * Math.ceil((60 - Math.min(...notes.map((n) => n.pitch))) / 12)
  const phrases = Array.from({ length: kind === 'colour' ? 1 : 2 }, (_, i) => {
    const unit = (kind === 'pace' ? (i === correct ? 0.82 : 2.1) : 1.48) / span
    const instrument = kind === 'colour' && correct === 1 ? 5 : 25
    return notes.map(({ at, pitch, beats }, j) => ({
      pitch:
        pitch +
        octave +
        (kind === 'register' && i === correct ? 12 : 0) +
        (kind === 'echo' && i === 1 && correct === 1 && j === 3 ? 5 : 0),
      at: (at - notes[0].at) * unit,
      length: Math.min(0.51, 0.92 * beats * unit),
      instrument,
    }))
  })
  return { kind, correct, work, answers, phrases, episode }
}
