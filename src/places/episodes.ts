import { works } from '../catalog/works'
import adventures from './adventures.json'
import discoveries from './discoveries.json'

type Pair = string[]
type Riddle = { question: Pair; answers: Pair[] }
type Adventure = Riddle & { title: Pair; lines: Pair[]; scenes: string[] }

export const puzzles: Partial<Record<string, Riddle & { opening: Pair; title: Pair }>> = discoveries
const fables: Partial<Record<string, Adventure>> = adventures

// The concert is pre-rendered. Adapt any listening-room task that uses live
// tempo or instrument controls, or refers to a later part of the arrangement.
const listening: Record<string, Pair> = {
  fairy: [
    'Nastražyk ausis. Ar čelesta primena varpelius?',
    'Listen closely. Does the celesta sound like bells?',
  ],
  king: [
    'Pirštais nutipenk ant kelių. Po truputį drąsiau!',
    'Tiptoe on your knees with your fingers. Get a little bolder!',
  ],
  halls: [
    'Niūniuok priedainį iš pradžių tyliai, o paskui drąsiau.',
    'Hum the refrain softly at first, then more boldly.',
  ],
  gymnopedie: [
    'Paklausyk, kaip pamažu nutyla ilgi fortepijono garsai.',
    'Listen as the long piano notes slowly fade away.',
  ],
  tree: [
    'Antrą kartą išgirdęs tą pačią eilutę parodyk eglutę rankomis.',
    'Make a tree with your arms when the opening line repeats.',
  ],
  turkish: ['Kur muzikantai liaujasi trepsėję?', 'Where do the marchers pause?'],
  greensleeves: [
    'Įsivaizduok, kad skamba varpeliai. Kaip juos siūbuotum?',
    'Imagine bells playing this tune. How would you swing them?',
  ],
  minor: [
    'Ženk tris mažus žingsnelius. Kokia šio šokio nuotaika?',
    'Take three tiny steps. What mood does the dance suggest?',
  ],
  arabesque: [
    'Ar pirmos penkios natos sugrįžta į pradžią?',
    'Do the first five notes end where they started?',
  ],
  wedding: [
    'Pirštais pašok ant stalo. Ar spėsi su greičiausiomis natomis?',
    'Dance on the table with your fingers. Can you keep up with the quickest notes?',
  ],
  invention: [
    'Kur garsai pradeda bėgti dvigubai greičiau?',
    'Where do the notes start moving twice as fast?',
  ],
  hardtimes: [
    'Niūniuok kartu. Kur norėtum sustoti ir įkvėpti?',
    'Hum along. Where would you stop for breath?',
  ],
  bird: [
    'Parodyk sparnais, kaip aukštai pašoka antra nata.',
    'Show with your wings how high the second note leaps.',
  ],
}

// Keep the written captions, voice scripts and quiz answer keys together.
export const episodes = works.flatMap((work) => {
  const { id } = work
  const story = fables[id]
  const fact = puzzles[id]
  if (!story || !fact) return []
  return [
    {
      id: 'dream-' + id,
      work,
      kind: 'dream' as const,
      title: story.title,
      lines: [...story.lines, story.question],
      answers: story.answers,
      scenes: story.scenes,
    },
    {
      id: 'find-' + id,
      work,
      kind: 'find' as const,
      title: fact.title,
      lines: [fact.opening, work.context, listening[id] ?? work.cue, fact.question],
      answers: fact.answers,
    },
  ]
})
