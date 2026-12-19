import { songs, type Song } from './music/scores'
import { moreCarols, winterSongs } from './music/christmas'

export { carolTonic } from './music/christmas'

// Hyphens split sung syllables, while spaces separate the displayed words.
// Each sung syllable starts on a real melody onset, even when the lead changes.
const jingle = ['Din, din, din! Din, din, din!', 'Skam-ba var-pe-liai!']
const bellsLt = [
  ...jingle,
  'Le-kiam ro-gėm per pus-nis,',
  'Švie-čia mums ži-bu-rė-liai! Ei!',
  ...jingle,
  'O kaip links-ma, kai kar-tu',
  'Trau-kiam dai-ną su ta-vim!',
  ...jingle,
  'Snai-gės šo-ka su vė-ju,',
  'Su-ka-si virš mūs gal-vų! Ei!',
  ...jingle,
  'O kaip links-ma, kai kar-tu',
  'Trau-kiam dai-ną su ta-vim!',
]
const bellsEn = Array.from({ length: 4 }, (_, i) => [
  'Jin-gle bells, jin-gle bells,',
  'Jin-gle all the way!',
  'Oh, what fun it is to ride',
  'In a one‑-horse o-pen sleigh!' + (i % 2 ? '' : ' Hey!'),
]).flat()

const wishLt = [...Array<string>(3).fill('Mes lin-kim links-mų Ka-lė-dų'), 'Ir lai-min-gų Nau-jų!']
const wishEn = [...Array<string>(3).fill('We wish you a mer-ry Christ-mas'), 'And a hap-py New Year!']
const refrainLt = [
  'Te skam-ba dai-na',
  'Per lau-kus, miš-kus!',
  'Šir-dy-se te-švie-čia',
  'Ši žvaigž-dė vi-sa-da!',
]
const refrainEn = [
  'Good ti-dings we bring',
  'To you and your kin,',
  'Good ti-dings for Christ-mas',
  'And a hap-py New Year!',
]
// Traditional English verses and new Lithuanian adaptations. Each tilde
// holds the same sung syllable over one additional note of the melody.
const chorus = 'Fa la la la la, la la la la!'
const withChorus = (...lines: string[]) => lines.flatMap((line) => [line, chorus])
const treeVerse = (opening: string, response: string, a: string, b: string) => [
  opening,
  response,
  opening,
  response,
  a,
  b,
  opening,
  response,
]
const joyVerse = (opening: string, response: string, bridge: string, refrain: string, ending: string) => [
  opening,
  response,
  bridge,
  refrain,
  refrain,
  ending,
]

const words: Record<string, [string[], string[], string[]?]> = {
  snowflake: [
    [
      'Krin-ta snai-gė,',
      'Lei-džia-si.',
      'Ant ma-no del-no',
      'Su-ka-si.',
      'Šo-kim drau-ge,',
      'Tu ir aš!',
      'Viens, du, trys,',
      'Viens, du, trys!',
    ],
    [
      'See the snow-flake',
      'Drift-ing down,',
      'Here on my mit-ten,',
      'Spin-ning round.',
      'Waltz to-geth-er,',
      'You and me!',
      'One, two, three,',
      'One, two, three!',
    ],
  ],
  lantern: [
    [
      'Ži-bu-rė-li,',
      'Šviesk nak-čia!',
      'Vesk ma-ne',
      'Jau na-mo.',
      'Pro eg-ly-ną,',
      'Per pus-nis,',
      'Ten, kur de-ga',
      'Ži-di-nys!',
    ],
    [
      'Lit-tle lan-tern,',
      'Warm and bright,',
      'Light my way',
      'Through the night.',
      'Past the fir trees,',
      'Through the snow,',
      'Home for Christ-mas,',
      'Here we go!',
    ],
  ],
  bells: [bellsLt, bellsEn],
  wish: [
    [
      ...wishLt,
      ...refrainLt,
      'Jau krin-ta si-dab-ro snie-gas,',
      'Te švy-ti Ka-lė-dų žvaigž-dė,',
      'Te-gul vi-sos šir-dys šy-la',
      'Nuo ge-rų-jų dai-nų!',
      ...refrainLt,
      ...wishLt,
      ...refrainLt,
    ],
    [
      ...wishEn,
      ...refrainEn,
      ...Array<string>(3).fill('Now bring us some fig-gy pud-ding,'),
      'And bring some ov-er here!',
      ...refrainEn,
      ...wishEn,
      ...refrainEn,
    ],
  ],
  silent: [
    [
      'Ty-li nak-tis,',
      'Šven-ta nak-tis,',
      'Jau tam-su,',
      'Jau ra-mu.',
      'Prie ma-žo lop-šio ma-ma bu-dės,',
      'Sa-vo vai-ke-liui gies-mę gie-dos.',
      'Mie-gok, mie-gok ra-miai~,',
      'Ma-no vai-ke, mie-gok~.',
    ],
    [
      'Si~-lent night,',
      'Ho~-ly night,',
      'All is calm,',
      'All is bright.',
      'Round yon Vir~-gin, Mo-ther and Child,',
      'Ho-ly In-fant so ten-der and mild,',
      'Sleep in heav-en-ly peace~,',
      'Sleep in heav-en-ly peace~.',
    ],
    [
      'Stil~-le Nacht,',
      'Hei-li-ge Nacht,',
      'Al-les schläft,',
      'Ein-sam wacht',
      'Nur das trau-te hoch-hei-li-ge Paar.',
      'Hol-der Kna-be im lo-cki-gen Haar,',
      'Schlaf in himm-li-scher Ruh~!',
      'Schlaf in himm-li-scher Ruh~!',
    ],
  ],
  halls: [
    withChorus(
      'Puoš-kim sa-lę eg-lių ša-kom!',
      'Šven-tės su-kvie-tė mus kar-tu!',
      'Su-ki-mės vi-si ra-te-liu,',
      'Už-trau-kim vi-si dai-ne-lę!',
      'Už-de-ki-me ži-bu-rė-lius,',
      'Pa-vai-šin-kim mes sve-če-lius!',
      'Skam-ba ar-fa ir var-pe-liai,',
      'Šo-ka di-de-li ir ma-ži!',
    ),
    withChorus(
      'Deck the halls with boughs of hol-ly,',
      '’Tis the sea-son to be jol-ly,',
      'Don we now our gay ap-par-el,',
      'Troll the an-cient Yule-tide car-ol,',
      'See the bla-zing Yule be-fore us,',
      'Strike the harp and join the cho-rus,',
      'Fol-low me in mer-ry meas-ure,',
      'While I tell of Yule-tide treas-ure,',
    ),
  ],
  tree: [
    [
      ...treeVerse(
        'O eg-lu-te, o eg-lu-te,',
        'Ža-lia net šal-tą žie-mą!',
        'Ža-lia per va-sa-ros karš-čius,',
        'Ža-lia per spei-gą ir sny-gius!',
      ),
      ...treeVerse(
        'O eg-lu-te, o eg-lu-te,',
        'Kaip ži-ba ta-vo ša-kos!',
        'Ant ta-vo ša-kų ži-bu-liai',
        'Lyg dan-gu-je žvaigž-džių šim-tai!',
      ),
    ],
    [
      ...treeVerse(
        'O Christ-mas tree, O Christ-mas tree,',
        'How love-ly are thy branch-es!',
        'Not on-ly green when sum-mer’s here,',
        'But al-so when ’tis cold and drear.',
      ),
      ...treeVerse(
        'O Christ-mas tree, O Christ-mas tree,',
        'Your can-dles shine so bright-ly!',
        'Each year you bring us such de-light,',
        'In homes a-glow on Christ-mas night!',
      ),
    ],
    [
      ...treeVerse(
        'O Tan-nen-baum, o Tan-nen-baum,',
        'Wie treu sind dei-ne Blät-ter!',
        'Du grünst nicht nur zur Som-mer-zeit,',
        'Nein, auch im Win-ter, wenn es schneit.',
      ),
      ...treeVerse(
        'O Tan-nen-baum, o Tan-nen-baum,',
        'Du kannst mir sehr ge-fal-len!',
        'Wie oft hat nicht zur Weih-nachts-zeit',
        'Ein Baum von dir mich hoch er-freut!',
      ),
    ],
  ],
  joycarol: [
    [
      ...joyVerse(
        'Džiaugs-mas že-mei! Jau Ka-lė-dos!',
        'Te skam-ba mūs dai-na!',
        'Te-gul iš-girs ją ir miš-kai,',
        'Ir pie-vos, ir kal-nai~~!',
        'Ir pie-vos, ir pie-vos, ir kal-nai~!',
      ),
      ...joyVerse(
        'Švie-sos pil-ni na-mai šian-dien,',
        'Lai-min-ga mūs šei-ma!',
        'Ap-lin-kui ži-ba ži-bu-riai,',
        'Pra-džiu-gi-na vi-sus~~!',
        'Pra-džiu-gi-na, pra-džiu-gi-na vi-sus!',
      ),
      ...joyVerse(
        'At-ė-jo me-tas ap-ka-bint',
        'Vi-sus, ku-riuos my-li!',
        'Te-gul į kiek-vie-nus na-mus',
        'At-ke-liau-ja tai-ka~~!',
        'At-ke-liau-ja, at-ke-liau-ja tai-ka!',
      ),
    ],
    [
      ...joyVerse(
        'Joy to the world, the Lord is come!',
        'Let earth re-ceive her King!',
        'Let ev-ery heart pre-pare Him room,',
        'And heav’n and na-ture sing~~,',
        'And hea-ven, and hea-ven, and na-ture sing!',
      ),
      ...joyVerse(
        'Joy to the world, the Sav-iour reigns!',
        'Let men their songs em-ploy!',
        'While fields and floods, rocks, hills and plains',
        'Re-peat the sound-ing joy~~,',
        'Re-peat, re-peat~, the sound-ing joy~!',
      ),
      ...joyVerse(
        'He rules the world with truth and grace,',
        'And makes the na-tions prove',
        'The glo-ries of His right-eous-ness,',
        'And won-ders of His love~~,',
        'And won-ders, and won-ders of His love~!',
      ),
    ],
  ],
}

// The score determines all attack times. A lyric version adds one text
// and its provenance, independently of the player's interface language.
export const languages = ['lt', 'en', 'de'] as const
export type LyricLanguage = 0 | 1 | 2
type Edition = {
  original: LyricLanguage
  art?: string
  historic: Partial<Record<LyricLanguage, string>>
}
const editions: Record<string, Edition> = {
  bells: { original: 1, historic: { 1: 'James Lord Pierpont, 1857' } },
  wish: { original: 1, historic: { 1: 'Traditional' } },
  silent: { original: 2, historic: { 1: 'John Freeman Young, 1859', 2: 'Joseph Mohr, 1816' } },
  halls: { original: 1, historic: { 1: 'Thomas Oliphant, 1862' } },
  tree: { original: 2, historic: { 2: 'Ernst Anschütz, 1824' } },
  joycarol: { original: 1, historic: { 1: 'Isaac Watts, 1719' } },
  snowflake: { original: 0, historic: {}, art: 'fairy' },
  lantern: { original: 1, historic: {}, art: 'night' },
}

function songbookEntry(song: Song) {
  const { original, art, historic } = editions[song.id]
  const versions = words[song.id].map((lines, index) => {
    const lang = index as LyricLanguage
    return {
      lang,
      code: languages[lang],
      credit: historic[lang] ?? 'Stebuklų orkestras',
      rights: historic[lang] ? 'public-domain' : 'project-lyrics',
      lines: sync(song, lines!),
    }
  })
  return { ...song, original, art: art ?? song.id, versions, name: song.title[1] }
}

export const carols = [
  ...songs.filter((song) => Object.prototype.hasOwnProperty.call(words, song.id)),
  ...moreCarols,
  ...winterSongs,
].map(songbookEntry)
export type Carol = (typeof carols)[number]

export function lyrics(song: Carol, lang: LyricLanguage) {
  return song.versions[lang].lines
}
// The first three chimes are in the MP3 itself. Two quarter beats per chime.
export function countIn(song: Song) {
  return (6 * 60) / song.bpm
}

export function carolTrack(song: Song, guide: boolean) {
  return '/karaoke/' + song.id + (guide ? '' : '-backing') + '.mp3'
}

function sync(song: Song, text: string[]) {
  const melody = song.melody
  if (!melody) throw new Error('No karaoke score')
  let index = 0
  const lines = text.map((line) => {
    const syllables = line.split(' ').flatMap((word, i) =>
      word.split('-').map((part, j) => {
        const note = melody[index]
        const text = part.replaceAll('~', '')
        const heldNotes = part.length - text.length
        index += 1 + heldNotes
        if (!note || index > melody.length) throw new Error('Too many syllables in ' + line)
        return { text: (i && !j ? ' ' : '') + text, start: note.time }
      }),
    )
    return { start: syllables[0].start, syllables, text: syllables.map((s) => s.text).join('') }
  })
  if (index !== melody.length) throw new Error('Missing lyrics for ' + song.id)
  return lines
}

export function lineAt(lines: { start: number }[], time: number) {
  const next = lines.findIndex((line) => line.start > time)
  return next < 0 ? lines.length - 1 : Math.max(0, next - 1)
}
