import type { Part } from '../music/scores'

export const soundLessons = {
  guitar: {
    id: 27,
    title: ['Klasikinė gitara', 'Classical guitar'],
    pitches: [40, 45, 50, 55, 59, 64],
    invitation: [
      'Paliesk stygas iš kairės į dešinę. Girdi, kaip garsas kyla?',
      'Pluck the strings from left to right. Can you hear the sound rise?',
    ],
    fact: [
      'Pirštu užgauta styga suvirpa. Medinis gitaros korpusas sustiprina švelnų skambesį. Gitara galima groti vienam arba pritarti dainai. Pirma ir paskutinė stygos skamba MI, tik jas skiria dvi oktavos!',
      'A plucked string vibrates. The wooden body makes its warm sound louder. You can play guitar alone or accompany a song. The first and last strings both play MI, two octaves apart!',
    ],
  },
  voice: {
    id: 28,
    title: ['Dainavimas', 'Singing'],
    pitches: [48, 50, 52, 53, 55],
    invitation: [
      'Paliesk natą. Padainuok „a“ tau patogiu balsu.',
      'Tap a note. Sing “ah” in a comfortable voice.',
    ],
    fact: [
      'Iškvepiant orą gerklose virpa balso klostės. Burnos forma keičia skambesį. Tą pačią natą padainuok „a“, paskui „u“. Girdi skirtumą? Chore daug skirtingų balsų skamba drauge.',
      'Your breath sets the vocal folds in your throat vibrating. The shape of your mouth changes the sound. Sing “ah” then “oo” on one note. Can you hear a difference? A choir brings many different voices together.',
    ],
  },
} as const

export type Discipline = keyof typeof soundLessons

// A small leap is easier to distinguish at first than two adjacent pitches.
// The longer echoes add changes of direction without speeding up playback.
const patterns = [
  [
    [0, 3],
    [3, 0],
    [1, 4],
    [4, 1],
  ],
  [
    [0, 1, 2],
    [4, 2, 0],
    [1, 3, 1],
    [3, 1, 4],
  ],
  [
    [0, 2, 4, 2],
    [4, 1, 2, 0],
    [1, 3, 2, 3],
    [2, 1, 0, 2],
  ],
]
export function echoPattern(mode: Discipline, length: number, previous?: number[], random = Math.random) {
  const maxShift = soundLessons[mode].pitches.length - 5
  const choices = patterns[length - 2]
    .flatMap((ids) => (maxShift ? [ids, ids.map((i) => i + maxShift)] : [ids]))
    .filter((ids) => ids.join() !== previous?.join())
  return choices[Math.floor(random() * choices.length)]
}

export function lessonPart(mode: Discipline, ids: number[]): Part {
  const lesson = soundLessons[mode]
  return {
    id: lesson.id,
    notes: ids.map((n, i) => ({
      pitch: lesson.pitches[n],
      time: i * 0.8,
      duration: ids.length === 1 ? 0.9 : 0.58,
      velocity: 0.82,
    })),
  }
}
