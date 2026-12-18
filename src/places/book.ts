type Localized = [string, string]
type Story = {
  id: string
  years: string
  body: Localized
  listen: Localized
  question: Localized
  answer: Localized
  wrong: [Localized, Localized]
}

// Names and track names come from the score collection in music/scores.
export const stories: Story[] = [
  {
    id: 'spring',
    years: '1678–1741',
    body: [
      'Venecijoje Antonio Vivaldi mokė mergaites groti smuiku. Jis sukūrė keturis koncertus metų laikams. „Pavasaryje“ smuikai netgi mėgdžioja paukščius ir tekančio upelio čiurlenimą.',
      'In Venice, Antonio Vivaldi taught girls to play the violin. He wrote four concertos for the seasons. In Spring, the violins even imitate birds and a bubbling stream.',
    ],
    listen: [
      'Kai nutils pirmoji melodija, įsiklausyk, kaip „paukščiai“ atsako vienas kitam.',
      'When the opening tune fades, listen for the “birds” calling back and forth.',
    ],
    question: [
      'Kokiu instrumentu Vivaldis mokė groti Venecijoje?',
      'Which instrument did Vivaldi teach in Venice?',
    ],
    answer: ['Smuiku', 'Violin'],
    wrong: [
      ['Arfa', 'Harp'],
      ['Trimitu', 'Trumpet'],
    ],
  },
  {
    id: 'night',
    years: '1756–1791',
    body: [
      'Mažasis Mocartas su vyresne seserimi Nanerle važinėjo po Europą ir koncertavo. Užaugęs jis Vienoje sukūrė šią serenadą vien styginiams instrumentams. Net ir be būgnų muzika skamba energingai!',
      'Little Mozart travelled across Europe to give concerts with his older sister Nannerl. As an adult in Vienna, he wrote this serenade just for strings. Even without drums, it sounds full of energy!',
    ],
    listen: [
      'Pakelk ranką, kai pradinė melodija kils, ir nuleisk, kai ji leisis.',
      'Lift your hand as the opening tune climbs. Lower it as the notes fall.',
    ],
    question: ['Su kuo vaikystėje koncertavo Mocartas?', 'Who performed with Mozart when he was a child?'],
    answer: ['Su seserimi', 'His sister'],
    wrong: [
      ['Su broliu', 'His brother'],
      ['Su seneliu', 'His grandfather'],
    ],
  },
  {
    id: 'joy',
    years: '1770–1827',
    body: [
      'Net beveik visiškai praradęs klausą, Liudvikas van Bethovenas kūrė muziką. Devintosios simfonijos pabaigoje prie orkestro prisijungia dainininkai. Čia tą pačią džiaugsmo melodiją išgirsi be žodžių.',
      'Even after losing almost all his hearing, Ludwig van Beethoven kept composing. Singers join the orchestra in the last movement of his Ninth Symphony. Here you can hear that same joyful tune without words.',
    ],
    listen: [
      'Pabandyk niūniuoti kartu. Ar pastebi, kad pirmieji du melodijos garsai vienodo aukščio?',
      'Try humming along. Can you hear that the first two notes of the tune have the same pitch?',
    ],
    question: [
      'Kurioje Bethoveno simfonijoje skamba „Odė džiaugsmui“?',
      'Which Beethoven symphony contains Ode to Joy?',
    ],
    answer: ['Devintojoje', 'The Ninth'],
    wrong: [
      ['Pirmojoje', 'The First'],
      ['Trečiojoje', 'The Third'],
    ],
  },
  {
    id: 'king',
    years: '1843–1907',
    body: [
      'Norvegų kompozitorius Edvardas Grigas parašė muziką spektakliui „Peras Giuntas“. Vienoje scenoje Perą kalno gelmėse apsupa troliai. Ta pati melodija ima skambėti vis greičiau ir garsiau.',
      'Norwegian composer Edvard Grieg wrote music for the play Peer Gynt. In one scene, trolls surround Peer inside a mountain. The same tune gets faster and louder.',
    ],
    listen: [
      'Pirštais patapšnok trolių žingsnius iš pradžių ir kūrinio pabaigoje.',
      'Tap the trolls’ footsteps with your fingers at the beginning and again near the end.',
    ],
    question: [
      'Kaip keičiasi muzika kalnų karaliaus oloje?',
      'How does the music change in the Mountain King’s hall?',
    ],
    answer: ['Greitėja ir garsėja', 'Faster and louder'],
    wrong: [
      ['Lėtėja ir tylėja', 'Slower and quieter'],
      ['Greitis nesikeičia', 'The speed stays the same'],
    ],
  },
  {
    id: 'fairy',
    years: '1840–1893',
    body: [
      'Paryžiuje Piotras Čaikovskis išgirdo čelestą. Šis instrumentas turi klavišus, bet viduje plaktukai muša metalines plokšteles. Jo skambesį kompozitorius parinko fėjos šokiui balete „Spragtukas“.',
      'In Paris, Pyotr Tchaikovsky heard a celesta. It has keys, but inside it small hammers strike metal bars. He chose that sound for a fairy’s dance in his ballet The Nutcracker.',
    ],
    listen: [
      'Įsiklausyk į pirmuosius skambius čelestos garsus virš tylių, pirštais skambinamų stygų.',
      'Listen for the first bright notes of the celesta above the soft plucked strings.',
    ],
    question: ['Kas skamba čelestos viduje?', 'What rings inside a celesta?'],
    answer: ['Metalinės plokštelės', 'Metal bars'],
    wrong: [
      ['Stygos', 'Strings'],
      ['Mediniai vamzdžiai', 'Wooden pipes'],
    ],
  },
  {
    id: 'tell',
    years: '1792–1868',
    body: [
      'Džoakinas Rosinis rašė operas. Prieš pakylant uždangai orkestras groja operos įžangą – uvertiūrą. „Viliamo Telio“ uvertiūros pabaigoje trimitai paskelbia greitą, žirgų šuoliavimą primenančią melodiją.',
      'Gioachino Rossini wrote operas. Before the curtain rises, the orchestra plays an introduction called an overture. At the end of the William Tell overture, trumpets announce a fast tune that sounds like galloping horses.',
    ],
    listen: [
      'Klausyk trimitų signalo. Kada pasigirsta žirgų šuolių ritmas?',
      'Listen for the trumpet call. When can you hear the galloping rhythm?',
    ],
    question: [
      'Kaip vadinama orkestrinė operos įžanga?',
      'What is the orchestral introduction to an opera called?',
    ],
    answer: ['Uvertiūra', 'Overture'],
    wrong: [
      ['Lopšinė', 'Lullaby'],
      ['Valsas', 'Waltz'],
    ],
  },
]

function shuffled<T>(items: T[]) {
  const values = items.slice()
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

export function questions() {
  return shuffled(stories).map((story) => ({
    story,
    choices: shuffled([story.answer, ...story.wrong]),
  }))
}
