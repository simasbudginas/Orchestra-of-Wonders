import { works, type Work } from '../catalog/works'
import { instruments, families } from '../instruments'
import { stories, storyFacts } from './book'
import { cards, type Chapter } from './taleCards'
import tales from './tales.json'
import { puzzles } from './episodes'
import { facts } from './owlFacts'
import { prompts } from './owlPrompts'
import { orchestra, orchestraKey, type OrchestraRiddle } from './owlOrchestra'
import type { OwlProgress, OwlLevel } from './owlProgress'

type Text = readonly [string, string]
type Option = { label: Text; symbol?: string; icon?: number }
type Note = { pitch: number; at: number; length: number }
type Kind = keyof typeof prompts | 'story' | 'fact' | 'picture' | 'orchestra' | 'find'
type Topic = {
  key: string
  kind: Kind
  work: Work
  fact?: { question: Text; options: Text[] }
  riddle?: OrchestraRiddle
}
export type OwlQuestion = {
  topic: Topic
  prompt: Text
  choices: Option[]
  correct: number
  instrument: number
  notes: Note[]
  // A clue lets a muted player solve a listening challenge.
  clue: Text
  listen: boolean
}

// One shared recording per listening skill. Picture questions use a short
// copy of the story ending so playback never relies on a mid-file seek.
export function voiceTrack(topic: Topic, language: 0 | 1) {
  if (topic.kind === 'find')
    return '/chapters/quiz-find-' + topic.work.id + (language ? '-en.mp3' : '-lt.mp3')
  let name: string = topic.kind
  if (topic.kind === 'picture') name = 'picture-' + topic.work.id
  else if (topic.riddle) name = 'orchestra-' + topic.riddle.instrument
  else if (topic.fact) name = topic.key.replace(':', '-')
  return '/stories/quiz-' + name + (language ? '-en.mp3' : '-lt.mp3')
}

const beginner: Kind[] = ['count', 'tempo', 'rise', 'timbre']
const regular: Kind[] = ['timbre', 'melody', 'count', 'last', 'composer']
const expert: Kind[] = ['family', 'distance', 'length', 'melody', 'change', 'composer']
const books = new Map(works.map((work) => [work.id, work]))

export function topics(level: OwlLevel, unlocked: Work[]) {
  const pool: Topic[] = []
  const add = (kind: Kind, work: Work, fact?: Topic['fact'], tag: string = kind) =>
    pool.push({ kind, work, key: tag + ':' + work.id, fact })
  if (!level) {
    for (const id of Object.keys(cards)) add('picture', books.get(id)!)
  } else {
    for (const { id, tag, question, answer, wrong } of storyFacts)
      add('story', books.get(id)!, { question, options: [answer, ...wrong] }, tag)
    for (const [id, lt, en] of facts) {
      const work = unlocked.find((w) => w.id === id)
      if (work) add('fact', work, { question: [lt[0], en[0]], options: [1, 2, 3].map((i) => [lt[i], en[i]]) })
    }
  }
  for (const riddle of orchestra) {
    const work = unlocked.find((piece) => piece.id === riddle.work)
    if (work) pool.push({ kind: 'orchestra', key: orchestraKey(riddle), work, riddle })
  }
  for (const work of unlocked) {
    if (puzzles[work.id]) add('find', work)
    for (const kind of [beginner, regular, expert][level]) {
      if (kind === 'composer' && work.composer === 'Traditional') continue
      if (
        (kind === 'distance' || kind === 'rise') &&
        !work.notes.some((n, i) => i && n.pitch !== work.notes[i - 1].pitch)
      )
        continue
      add(kind, work)
    }
  }
  return pool
}

// The queue remembers answered IDs, never the positions of cards. A new pack
// can join immediately, and old saves can skip retired cards without gaps.
export function drawTopic(progress: OwlProgress, pool: Topic[], random = Math.random) {
  if (progress.discoveries) pool = pool.filter((topic) => topic.kind === 'find')
  else if (progress.orchestra) pool = pool.filter((topic) => topic.kind === 'orchestra')
  const last = new Map(progress.seen.map((key, i) => [key, i]))
  const recent = progress.seen.slice(-4).reverse()
  const unseen = pool.filter(({ key }) => !last.has(key))
  // The focused set always plays a full cycle, even if some cards have
  // already appeared in mixed play. Once exhausted, take the oldest first.
  const reuse = progress.orchestra || progress.discoveries ? 1 : Math.ceil(pool.length / 3)
  const eligible = unseen.length
    ? unseen
    : [...pool].sort((a, b) => last.get(a.key)! - last.get(b.key)!).slice(0, reuse)
  const rank = ({ work, kind }: Topic) => {
    let penalty = 0
    for (const [i, key] of recent.entries()) {
      const [tag, id] = key.split(':')
      if (id === work.id) penalty += i === 0 ? 100 : 8 - i
      if (tag.split('-')[0] === kind) penalty += i === 0 ? 40 : 5 - i
    }
    return penalty
  }
  const scores = eligible.map(rank)
  const best = Math.min(...scores)
  const candidates = eligible.filter((_, i) => scores[i] === best)
  return candidates[Math.floor(random() * candidates.length)]
}

const item = (label: Text, symbol?: string, icon?: number): Option => ({ label, symbol, icon })
const literal = (word: string): Text => [word, word]
const pitches = ['DO', 'DO♯', 'RE', 'RE♯', 'MI', 'FA', 'FA♯', 'SOL', 'SOL♯', 'LA', 'LA♯', 'SI']
const pitch = (n: number) => pitches[n % 12] + (Math.floor(n / 12) - 1)
const number = (n: number) => item(literal(String(n)))
const up = item(['Aukštyn', 'Up'], '↗')
const down = item(['Žemyn', 'Down'], '↘')
const same = item(['Taip pat', 'Same'], '=')
const first = item(['Pirma', 'First'], '1')
const second = item(['Antra', 'Second'], '2')

function sample<T>(items: T[], count: number, random: () => number) {
  const bag = items.slice()
  return Array.from(
    { length: Math.min(count, bag.length) },
    () => bag.splice(Math.floor(random() * bag.length), 1)[0],
  )
}

export function ask(topic: Topic, level: OwlLevel, unlocked: Work[], random = Math.random): OwlQuestion {
  const { kind, work } = topic
  const dice = (n: number) => Math.floor(random() * n)
  const pick = <T>(a: T[]) => a[dice(a.length)]
  // Short listening studies use the selected work's notes. Preserve relative
  // timing for tune recognition. Isolate one variable in the comparison tasks.
  const source = work.notes.slice(0, level === 2 || topic.riddle ? 6 : 9)
  const unit = Math.min(60 / work.bpm, 4.8 / (source.at(-1)!.at - source[0].at))
  let notes: Note[] = source.map((n) => ({
    pitch: n.pitch,
    at: (n.at - source[0].at) * unit,
    length: Math.min(0.85, n.beats * unit * 0.95),
  }))
  let instrument = 25
  const count = level ? 3 : 2
  function card(prompt: Text, answer: Option, others: Option[], clue: Text, listen = true): OwlQuestion {
    const choices = sample([answer, ...sample(others, count - 1, random)], count, random)
    return { topic, prompt, choices, correct: choices.indexOf(answer), clue, notes, instrument, listen }
  }
  const simple = (n: number, gap = 0.46) =>
    work.notes.slice(0, n).map(({ pitch }, i) => ({ pitch, at: i * gap, length: gap * 0.76 }))
  if (topic.riddle) {
    const { octaves, question, others, clue } = topic.riddle
    instrument = topic.riddle.instrument
    const option = (id: number) => item(instruments[id].name, undefined, id)
    notes = notes.map((n) => ({
      ...n,
      pitch: octaves === 'rhythm' ? 60 : n.pitch + 12 * octaves,
    }))
    const alternatives = level === 0 ? others.slice(0, 1) : level === 1 ? others : others.slice(1)
    return card(question, option(instrument), alternatives.map(option), clue, false)
  }
  if (kind === 'find') {
    const { answers, question } = puzzles[work.id]!
    const [answer, ...others] = answers.map(([symbol, lt, en]) => item([lt, en], symbol))
    return card([question[0], question[1]], answer, others, work.context, false)
  }
  if (topic.fact) {
    const { question, options } = topic.fact
    return card(
      question,
      item(options[0]),
      options.slice(1).map((text) => item(text)),
      kind === 'story' ? stories.find(({ id }) => id === work.id)!.body : work.context,
      false,
    )
  }
  if (kind === 'picture') {
    const id = work.id as Chapter
    const { choices, correct } = cards[id]
    const options = choices.map(([emoji, lt, en]) => item([lt, en], emoji))
    const [lt, en] = tales[id][3]
    return card([lt, en], options[correct], [options[1 - correct]], work.context, false)
  }
  if (kind === 'composer') {
    const composers = [...new Set(works.map((w) => w.composer))].filter(
      (c) => c !== work.composer && c !== 'Traditional',
    )
    return card(
      prompts.composer,
      item(literal(work.composer)),
      composers.map((c) => item(literal(c))),
      work.context,
      false,
    )
  }
  if (kind === 'melody') {
    const titles = [...new Set(unlocked.map((w) => w.title))]
      .filter((title) => title !== work.title)
      .map((title) => item(literal(title)))
    return card(prompts.melody, item(literal(work.title)), titles, work.intro)
  }
  if (kind === 'timbre' || kind === 'family') {
    const voices = level ? [25, 0, 4, 5, 7, 9, 12, 22, 26] : [25, 0, 5, 12]
    instrument = pick(voices)
    notes = simple(4)
    if (kind === 'family') {
      const correct = instruments[instrument].family
      return card(
        prompts.family,
        item(families[correct]),
        families.filter((_, i) => i !== correct).map((f) => item(f)),
        instruments[instrument].name,
      )
    }
    const option = (n: number) => item(instruments[n].name, undefined, n)
    return card(
      prompts.timbre,
      option(instrument),
      voices.filter((n) => n !== instrument).map(option),
      instruments[instrument].parts[0],
    )
  }
  if (kind === 'count') {
    const counts = level ? [4, 5, 6] : [2, 3, 4]
    const n = pick(counts)
    notes = simple(n, level ? 0.31 : 0.5)
    return card(prompts.count, number(n), counts.filter((k) => k !== n).map(number), literal('♩ '.repeat(n)))
  }
  if (kind === 'rise' || kind === 'distance') {
    const options = work.notes.flatMap((n, i, a) =>
      i && n.pitch !== a[i - 1].pitch ? [[a[i - 1].pitch, n.pitch]] : [],
    )
    const [a, b] = pick(options)
    notes = [
      { pitch: a, at: 0, length: 0.5 },
      { pitch: b, at: 0.65, length: 0.5 },
    ]
    const clue = literal(pitch(a) + ' → ' + pitch(b))
    const d = Math.abs(b - a)
    return kind === 'rise'
      ? card(prompts.rise, b > a ? up : down, [b > a ? down : up], clue)
      : card(prompts.distance, number(d), [d === 1 ? 3 : d - 1, d + 1].map(number), clue)
  }
  if (kind === 'last') {
    notes = simple(5)
    const delta = notes[4].pitch - notes[0].pitch
    const answer = delta === 0 ? same : delta > 0 ? up : down
    return card(
      prompts.last,
      answer,
      [up, down, same].filter((c) => c !== answer),
      literal(notes.map((n) => pitch(n.pitch)).join(' · ')),
    )
  }
  if (kind === 'tempo') {
    const fast = dice(2)
    const gaps = fast ? [0.58, 0.25] : [0.25, 0.58]
    notes = gaps.flatMap((gap, i) => simple(4, gap).map((n) => ({ ...n, at: n.at + i * 2.7 })))
    return card(
      prompts.tempo,
      fast ? second : first,
      [fast ? first : second],
      literal(gaps.map((gap, i) => i + 1 + ' ' + (gap > 0.4 ? '♪  ♪  ♪  ♪' : '♪♪♪♪')).join('    ')),
    )
  }
  if (kind === 'length') {
    const position = dice(3)
    const options = [first, second, item(['Trečia', 'Third'], '3')]
    let at = 0
    notes = simple(3).map((note, i) => {
      const length = i === position ? 0.84 : 0.47
      const start = at
      at += length + 0.12
      return { ...note, length, at: start }
    })
    instrument = 5
    return card(
      prompts.length,
      options[position],
      options.filter((_, i) => i !== position),
      literal(notes.map((n) => (n.length > 0.7 ? '━━━━' : '━━')).join('   ')),
    )
  }
  const position = dice(3)
  const options = [first, second, item(['Trečia', 'Third'], '3')]
  const phrase = simple(3, 0.38)
  const offset = dice(2) ? 1 : -1
  const changed = phrase.map((n, i) => ({
    ...n,
    at: n.at + 1.6,
    pitch: n.pitch + (i === position ? offset : 0),
  }))
  notes = [...phrase, ...changed]
  const line = (phrase: Note[]) => phrase.map((n) => pitch(n.pitch)).join(' ')
  return card(
    prompts.change,
    options[position],
    options.filter((_, i) => i !== position),
    literal(line(phrase) + ' / ' + line(changed)),
  )
}
