import { scale } from './notes'

export const activityKeys = ['', 'academy.ear', 'academy.piano', 'academy.catch', 'academy.memory']
export const listeningInstruments = [25, 4, 5, 0, 7]

export function notePoints(level: number, unaided: boolean) {
  return unaided ? 10 + 2 * level : 5
}

export const newSeries = { rounds: 0, total: 0, streak: 0 }

// Only bank points at the end of a round. A level change keeps banked points
// but drops any unfinished exercise and starts a fresh recommendation streak.
export function bankRound(series: typeof newSeries, points: number, stars: number) {
  return {
    rounds: series.rounds + 1,
    total: series.total + points,
    streak: stars >= 2 ? series.streak + 1 : 0,
  }
}

type Tune = {
  notes: number[]
  beats?: number[]
  title?: [string, string]
}

const lessons: Tune[][] = [
  [{ notes: [60, 64] }, { notes: [64, 62] }, { notes: [60, 67] }],
  [{ notes: [60, 62, 64] }, { notes: [67, 64, 62] }, { notes: [64, 64, 67] }],
  [
    { notes: [67, 64, 62, 60] },
    { notes: [60, 62, 64, 60], title: ['Broli Jonai', 'Frère Jacques'] },
    { notes: [67, 67, 64, 60], title: ['Du gaideliai', 'Two Little Roosters'] },
  ],
  [
    { notes: [60, 64, 67, 69, 67] },
    { notes: [64, 62, 60, 62, 64] },
    { notes: [67, 67, 69, 72, 71], title: ['Su gimimo diena', 'Happy Birthday'] },
  ],
  [
    { notes: [64, 64, 65, 67, 67, 65, 64, 62], title: ['Odė džiaugsmui', 'Ode to Joy'] },
    { notes: [60, 62, 64, 60, 60, 62, 64, 60], title: ['Broli Jonai', 'Frère Jacques'] },
    { notes: [67, 67, 64, 60, 67, 67, 64, 60], title: ['Du gaideliai', 'Two Little Roosters'] },
  ],
  [
    {
      notes: [64, 64, 64, 64, 64, 64],
      beats: [1, 1, 2, 1, 1, 2],
      title: ['Skamba varpeliai', 'Jingle Bells'],
    },
    { notes: [64, 65, 67, 64, 65, 67], beats: [1, 1, 2, 1, 1, 2], title: ['Broli Jonai', 'Frère Jacques'] },
    {
      notes: [67, 67, 65, 65, 64, 64, 62],
      beats: [1, 1, 1, 1, 1, 1, 2],
      title: ['Žiba žiba žvaigždelė', 'Twinkle, Twinkle, Little Star'],
    },
  ],
]

const rhythms = [
  [1, 1, 2],
  [1, 2, 1],
  [2, 1, 1],
  [1, 1, 1, 1],
]

// Keep the authored examples for each introduction. On later visits offer
// three fresh musical phrases with different starting pitches. Move by steps
// or thirds, keeping every melody on the learner's eight white keys.
export function memoryPhrases(level: number, replay: boolean, random = Math.random): Tune[] {
  if (!replay) return lessons[level]
  const pitches = [...scale, 72].slice(0, [4, 5, 6, 8, 8, 8][level])
  const starts = pitches.map((_, i) => i)
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]
  return lessons[level].map((example) => {
    const beats = example.beats ? [...pick(rhythms), ...pick(rhythms)] : undefined
    const length = level === 4 ? 4 : (beats?.length ?? example.notes.length)
    const [start] = starts.splice(Math.floor(random() * starts.length), 1)
    const notes = [pitches[start]]
    while (notes.length < length) {
      const current = pitches.indexOf(notes[notes.length - 1])
      const choices = pitches.filter(
        (pitch, i) => i !== current && Math.abs(i - current) <= 2 && pitch !== notes.at(-2),
      )
      notes.push(pick(choices))
    }
    // A longer phrase echoes its opening and changes the ending.
    if (level === 4) {
      const ending = notes[3]
      notes[3] = notes[1]
      notes.push(...notes.slice(0, 3), ending)
    }
    return { notes, beats }
  })
}
