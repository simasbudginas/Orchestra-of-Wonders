// Each riddle follows the corresponding lesson in instruments.ts.
// Give a contrasting choice first, then two closer ones for advanced players.
// The excerpt uses octaves relative to the written score. Untuned instruments
// play the rhythm at the recorded pitch.
export type OrchestraRiddle = {
  instrument: number
  others: [number, number, number]
  work: string
  octaves: number | 'rhythm'
  question: [string, string]
  clue: [string, string]
}

export function orchestraKey({ instrument, work }: OrchestraRiddle) {
  return 'orchestra-' + instrument + ':' + work
}

export const orchestra: OrchestraRiddle[] = [
  {
    instrument: 0,
    others: [4, 1, 2],
    work: 'spring',
    octaves: 0,
    question: [
      'Kuris orkestro styginis su stryku griežia aukščiausiai?',
      'Which bowed string instrument has the highest voice in the orchestra?',
    ],
    clue: ['Jo mažas korpusas telpa po smakru.', 'Its small body fits under your chin.'],
  },
  {
    instrument: 1,
    others: [5, 0, 2],
    work: 'minuet',
    octaves: -1,
    question: [
      'Kas primena smuiką, bet yra truputį didesnis ir skamba žemiau?',
      'What looks like a violin but is a little bigger and sounds lower?',
    ],
    clue: [
      'Laikau jį ant peties. Žemiausia styga groja do.',
      'It rests on my shoulder. Its lowest string plays C.',
    ],
  },
  {
    instrument: 2,
    others: [12, 0, 3],
    work: 'oldfrench',
    octaves: -2,
    question: [
      'Kokį instrumentą sėdėdamas laikau tarp kelių ir griežiu stryku?',
      'What do I hold between my knees and play with a bow as I sit?',
    ],
    clue: [
      'Jį į grindis atremiu smaigu. Jis mažesnis už kontrabosą.',
      'Its spike rests on the floor. It is smaller than a double bass.',
    ],
  },
  {
    instrument: 3,
    others: [21, 2, 1],
    work: 'joy',
    octaves: -2,
    question: [
      'Kas iš orkestro styginių su stryku turi žemiausią balsą?',
      'Which bowed string instrument has the deepest voice in the orchestra?',
    ],
    clue: ['Jis gali būti aukštesnis už muzikantą!', 'It can be taller than the player!'],
  },
  {
    instrument: 4,
    others: [12, 25, 0],
    work: 'twinkle',
    octaves: 0,
    question: [
      'Kokio instrumento raudonas stygas užgavus pirštais skamba do?',
      'Which instrument has red strings that play C when you pluck them?',
    ],
    clue: ['Ieškok didelio trikampio su daugybe stygų.', 'Look for a big triangle with lots of strings.'],
  },
  {
    instrument: 5,
    others: [22, 7, 9],
    work: 'roosters',
    octaves: 1,
    question: [
      'Ką laikau skersai ir pučiu orą į angos kraštą?',
      'Which instrument do I hold sideways and blow across a hole?',
    ],
    clue: ['Ieškok ilgo sidabrinio vamzdelio.', 'Look for a long silver tube.'],
  },
  {
    instrument: 6,
    others: [25, 5, 7],
    work: 'heron',
    octaves: 1,
    question: [
      'Kas skamba oktava aukščiau už įprastą fleitą?',
      'What sounds an octave higher than a regular flute?',
    ],
    clue: ['Tai trumpiausia fleita orkestre.', 'It is the shortest flute in the orchestra.'],
  },
  {
    instrument: 7,
    others: [4, 9, 10],
    work: 'jacques',
    octaves: 0,
    question: [
      'Kurį instrumentą pučiant virpa vienas nendrės liežuvėlis?',
      'Which instrument uses a single reed that vibrates when you blow?',
    ],
    clue: [
      'Jo pūstukas juodas, o žemos natos švelnios lyg aksomas.',
      'It has a black mouthpiece and velvety low notes.',
    ],
  },
  {
    instrument: 9,
    others: [23, 7, 5],
    work: 'fairy',
    octaves: -1,
    question: [
      'Kas dažniausiai groja la natą, kai orkestras derinasi?',
      'Who usually plays the A when the orchestra tunes up?',
    ],
    clue: ['Pučiant suvirpa dvi plonos nendrės plokštelės.', 'Two thin pieces of reed vibrate together.'],
  },
  {
    instrument: 10,
    others: [0, 9, 7],
    work: 'buns',
    octaves: -1,
    question: [
      'Kas groja senelio partiją pasakoje „Petriukas ir vilkas“?',
      'Which instrument plays Grandfather in Peter and the Wolf?',
    ],
    clue: [
      'Tai ilgas medinis pučiamasis lenktu vamzdeliu.',
      'It is a long woodwind with a curved metal tube.',
    ],
  },
  {
    instrument: 12,
    others: [2, 13, 14],
    work: 'night',
    octaves: -1,
    question: [
      'Kuris skardus varinis pučiamasis turi tris greta esančius mygtukus?',
      'Which bright brass instrument has three buttons in a row?',
    ],
    clue: [
      'Jo žiotys nukreiptos į priekį. Juo groja fanfaras.',
      'Its bell points forward. It plays fanfares.',
    ],
  },
  {
    instrument: 13,
    others: [5, 12, 16],
    work: 'bells',
    octaves: -2,
    question: [
      'Kokio instrumento garsas žemėja, kai stumiu slankiklį tolyn?',
      'Which instrument plays lower as I push its slide out?',
    ],
    clue: ['Ieškok ilgo U raidės formos vamzdžio.', 'Look for a long U-shaped tube.'],
  },
  {
    instrument: 14,
    others: [25, 12, 13],
    work: 'fifth',
    octaves: -1,
    question: [
      'Kuriuo instrumentu grodamas laikau dešinę ranką jo žiotyse?',
      'Which instrument do I play with my right hand inside its bell?',
    ],
    clue: ['Jo ilgas vamzdis susuktas į ratą.', 'Its long tube is wrapped into a circle.'],
  },
  {
    instrument: 16,
    others: [22, 13, 14],
    work: 'joy',
    octaves: -2,
    question: [
      'Kuris orkestro varinis pučiamasis groja žemiausiai?',
      'Which brass instrument plays the lowest notes in the orchestra?',
    ],
    clue: ['Didžiulės žiotys žiūri į lubas.', 'Its huge bell points at the ceiling.'],
  },
  {
    instrument: 17,
    others: [4, 18, 19],
    work: 'fifth',
    octaves: -2,
    question: [
      'Kurių būgnų garsą galima paaukštinti pedalu?',
      'Which drums have pedals that can raise the pitch?',
    ],
    clue: ['Šie būgnai primena didelius katilus.', 'These drums look like big kettles.'],
  },
  {
    instrument: 18,
    others: [3, 17, 19],
    work: 'bells',
    octaves: 'rhythm',
    question: ['Po kuriuo būgnu barška metalinės vielutės?', 'Which drum has wires that rattle underneath?'],
    clue: ['Jis nedidelis. Jo ritmas padeda žygiuoti.', 'It is small. Its beat helps you march.'],
  },
  {
    instrument: 21,
    others: [2, 20, 23],
    work: 'night',
    octaves: 'rhythm',
    question: [
      'Koks metalinis instrumentas turi vieną atvirą kampą?',
      'Which metal instrument has one open corner?',
    ],
    clue: [
      'Jį pakabinu ant kilpelės. Suskaičiuok tris kraštines!',
      'It hangs from a loop. Count three sides!',
    ],
  },
  {
    instrument: 22,
    others: [7, 26, 25],
    work: 'entertainer',
    octaves: 1,
    question: [
      'Kokio instrumento medines plokšteles užgaunu lazdelėmis?',
      'Which instrument has wooden bars that I strike with mallets?',
    ],
    clue: [
      'Plokštelės atrodo kaip laiptai. Trumposios skamba aukščiau.',
      'The bars look like steps. The shorter ones play higher notes.',
    ],
  },
  {
    instrument: 23,
    others: [0, 21, 18],
    work: 'heron',
    octaves: 'rhythm',
    question: [
      'Ką papurčius sužvanga maži metaliniai diskeliai?',
      'Which instrument has little metal discs that jingle when I shake it?',
    ],
    clue: ['Ieškok apvalaus lankelio su žvangučiais.', 'Look for a round frame with jingles.'],
  },
  {
    instrument: 25,
    others: [13, 26, 4],
    work: 'elise',
    octaves: 0,
    question: [
      'Kur nuspaudus klavišą plaktukas užgauna stygas?',
      'Which instrument uses hammers to strike strings when you press the keys?',
    ],
    clue: [
      'Ieškok juodų ir baltų klavišų bei didelio pakeliamo dangčio.',
      'Look for black and white keys and a big lid that lifts up.',
    ],
  },
]
