import tales from './tales.json'

export type Chapter = keyof typeof tales
type Card = {
  choices: [[string, string, string], [string, string, string]]
  correct: 0 | 1
  work: number | [string, string]
  caption: [string, string]
}
export const cards: Record<Chapter, Card> = {
  bells: {
    choices: [
      ['🔔', 'Varpeliais', 'Bells'],
      ['🥁', 'Būgnais', 'Drums'],
    ],
    correct: 0,
    work: 1857,
    caption: ['Pabelsk tris kartus!', 'Tap three times!'],
  },
  wish: {
    choices: [
      ['🍦', 'Ledų', 'Ice cream'],
      ['🍮', 'Pudingo', 'Pudding'],
    ],
    correct: 1,
    work: ['Anglų liaudies daina', 'English carol'],
    caption: ['Pamojuok dainininkams!', 'Wave to the singers!'],
  },
  cancan: {
    choices: [
      ['👯', 'Kankaną', 'Cancan'],
      ['💃', 'Valsą', 'Waltz'],
    ],
    correct: 0,
    work: 1858,
    caption: ['Pašokdink du pirštukus!', 'Make two fingers dance!'],
  },
  birthday: {
    choices: [
      ['🌙', 'Vakare', 'Evening'],
      ['🌞', 'Ryte', 'Morning'],
    ],
    correct: 1,
    work: 1893,
    caption: ['Užpūsk žvakutes!', 'Blow out the candles!'],
  },
  spring: {
    choices: [
      ['🎻', 'Smuiku', 'Violin'],
      ['🥁', 'Būgnu', 'Drum'],
    ],
    correct: 0,
    work: 1725,
    caption: ['Smuikas gieda!', 'A singing violin!'],
  },
  night: {
    choices: [
      ['☀️', 'Dieną', 'Day'],
      ['🌙', 'Naktį', 'Night'],
    ],
    correct: 1,
    work: 1787,
    caption: ['Pakelk ranką, kai garsai kyla!', 'Lift your hand as the notes climb!'],
  },
  joy: {
    choices: [
      ['🎤', 'Choru', 'Choir'],
      ['🎺', 'Orkestru', 'Orchestra'],
    ],
    correct: 0,
    work: 1824,
    caption: ['Paniūniuok kartu!', 'Hum along!'],
  },
  king: {
    choices: [
      ['🐇', 'Greitėja', 'Faster'],
      ['🐌', 'Lėtėja', 'Slower'],
    ],
    correct: 0,
    work: 1876,
    caption: ['Pabelsk pirštais į taktą.', 'Tap along with your fingers.'],
  },
  fairy: {
    choices: [
      ['🎻', 'Stygos', 'Strings'],
      ['🔔', 'Plokštelės', 'Metal bars'],
    ],
    correct: 1,
    work: 1892,
    caption: ['Pagrok ore kaip pianistas!', 'Play an imaginary piano!'],
  },
  tell: {
    choices: [
      ['🐢', 'Vėžlį', 'Tortoise'],
      ['🐎', 'Žirgą', 'Horse'],
    ],
    correct: 1,
    work: 1829,
    caption: ['Paplok žirgų ritmu!', 'Clap the galloping rhythm!'],
  },
}

// Each track has three spoken sections, a musical example and a spoken question.
export function sectionAt(cues: number[], seconds: number) {
  return cues.slice(1, -1).filter((t) => t <= seconds).length
}
