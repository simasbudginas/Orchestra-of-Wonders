import { songs, type Song } from './music/scores'
import type { Lang } from './save'

// Hyphens split sung syllables, while spaces separate the displayed words.
// Each syllable is paired with one real melody onset, even when the lead changes.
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
const words: Record<string, [string[], string[]]> = {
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
}

export const carols = songs.filter((song) => Object.prototype.hasOwnProperty.call(words, song.id))
// The first three chimes are in the MP3 itself. Two quarter beats per chime.
export function countIn(song: Song) {
  return (6 * 60) / song.bpm
}

export function carolTrack(song: Song, guide: boolean) {
  return '/karaoke/' + song.id + (guide ? '' : '-backing') + '.mp3'
}

export function lyrics(song: Song, lang: Lang) {
  const melody = song.melody
  if (!melody || !Object.prototype.hasOwnProperty.call(words, song.id)) throw new Error('No karaoke score')
  let index = 0
  const lines = words[song.id][lang].map((line) => {
    const syllables = line.split(' ').flatMap((word, i) =>
      word.split('-').map((part, j) => {
        const note = melody[index++]
        if (!note) throw new Error('Too many syllables in ' + line)
        return { text: (i && !j ? ' ' : '') + part, start: note.time }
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
