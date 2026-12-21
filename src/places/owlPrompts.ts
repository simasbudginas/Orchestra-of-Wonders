// These are shared by every matching example in the catalog. Only a new
// type of listening task needs a new narration track.
export const prompts = {
  composer: ['Kas sukūrė šią melodiją?', 'Who wrote this tune?'],
  melody: ['Kuri melodija skamba?', 'Which tune is playing?'],
  family: ['Kokiai grupei priklauso šis instrumentas?', 'Which family does this instrument belong to?'],
  timbre: ['Kas groja?', 'What is playing?'],
  count: ['Kiek garsų išgirdai?', 'How many notes did you hear?'],
  rise: ['Kur juda melodija?', 'Which way does the second note go?'],
  distance: ['Kiek pustonių skiria šiuos garsus?', 'How many semitones apart are these notes?'],
  last: [
    'Kur baigiasi melodija, palyginti su pradžia?',
    'Where does the melody end compared with its start?',
  ],
  tempo: ['Kada melodija skamba greičiau?', 'When is the tune faster?'],
  length: ['Kuri nata skamba ilgiausiai?', 'Which note lasts longest?'],
  change: ['Kuri nata pasikeitė antrą kartą?', 'Which note changed the second time?'],
} as const
