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
  {
    id: 'bells',
    years: '1822–1893',
    body: [
      'Džeimsas Pjerpontas parašė dainą apie kelionę vieno arklio traukiamomis rogėmis. Sniegas slopina garsą. Žvangantys varpeliai įspėdavo kitus keliautojus, kad rogės jau čia pat!',
      'James Pierpont wrote a song about riding in a sleigh pulled by one horse. Snow muffles sound. Jingling bells warned other travellers that the sleigh was near!',
    ],
    listen: [
      'Priedainio pradžioje pakartok pirštu tris dūžius. Tas pats garsas skamba tris kartus.',
      'Tap three times at the start of the chorus. The same note sounds three times.',
    ],
    question: ['Ką traukia dainos arklys?', 'What is the horse pulling in the song?'],
    answer: ['Roges', 'A sleigh'],
    wrong: [
      ['Laivą', 'A boat'],
      ['Karietą', 'A carriage'],
    ],
  },
  {
    id: 'cancan',
    years: '1819–1880',
    body: [
      'Žakas Ofenbachas violončele grojo Paryžiaus teatre. Vėliau jis kūrė operetes, kuriose aktoriai ir kalba, ir dainuoja. Vienos tokios operetės greitoji melodija išgarsėjo kaip kankanas.',
      'Jacques Offenbach played the cello in a Paris theatre. Later he wrote operettas in which the actors both speak and sing. A fast tune from one of them became famous as the cancan.',
    ],
    listen: [
      'Patrepsėk į taktą. Ar pirštai ant stalo gali šokti greičiau nei kojos?',
      'Tap a steady beat with your feet. Can your fingers dance faster on a table?',
    ],
    question: ['Kokį šokį primena ši melodija?', 'Which dance is this tune famous for?'],
    answer: ['Kankaną', 'The cancan'],
    wrong: [
      ['Polką', 'The polka'],
      ['Valsą', 'The waltz'],
    ],
  },
  {
    id: 'birthday',
    years: '1893',
    body: [
      'Seserys Mildred ir Petė Hil sukūrė dainelę „Labas rytas visiems“. Ji buvo išspausdinta vaikų darželio dainyne. Vėliau pagal tą pačią melodiją žmonės ėmė sveikinti vieni kitus su gimtadieniu.',
      'Sisters Mildred and Patty Hill wrote “Good Morning to All”. It appeared in a kindergarten songbook. Later people began using the same melody to wish each other a happy birthday.',
    ],
    listen: [
      'Trečią kartą pradėjus dainuoti „Happy birthday“, ranka parodyk šuolį per visą oktavą!',
      'On the third “Happy birthday”, show the jump of a whole octave with your hand!',
    ],
    question: [
      'Kada vaikai sveikindavosi šia melodija?',
      'When did the children greet each other with this tune?',
    ],
    answer: ['Ryte', 'In the morning'],
    wrong: [
      ['Vidurnaktį', 'At midnight'],
      ['Vakare', 'In the evening'],
    ],
  },
  {
    id: 'wish',
    years: '1935',
    body: [
      'Šią anglų kalėdinę dainą iš lūpų į lūpas perdavė daugybė žmonių. Artūras Vorelas ją pritaikė chorui. Dainininkai linki linksmų Kalėdų ir prašo pudingo su figomis.',
      'Many people passed this English Christmas song on by singing it. Arthur Warrell arranged it for choir. The singers wish everyone a merry Christmas and ask for figgy pudding.',
    ],
    listen: [
      'Pakelk delną aukščiau, kai tas pats linkėjimas prasideda aukštesniu garsu.',
      'Lift your hand a little higher each time the greeting starts on a higher note.',
    ],
    question: ['Kokio skanėsto prašo dainininkai?', 'Which treat do the singers ask for?'],
    answer: ['Pudingo', 'Pudding'],
    wrong: [
      ['Ledų', 'Ice cream'],
      ['Medaus', 'Honey'],
    ],
  },
]

type Challenge = Pick<Story, 'question' | 'answer' | 'wrong'>
const moreQuestions: Record<string, Challenge[]> = {
  spring: [
    {
      question: ['Kiek metų laikų pavaizdavo Vivaldis?', 'How many seasons did Vivaldi paint in music?'],
      answer: ['Keturis', 'Four'],
      wrong: [
        ['Du', 'Two'],
        ['Tris', 'Three'],
      ],
    },
    {
      question: ['Ką mėgdžioja „Pavasario“ smuikai?', 'What do the violins imitate in Spring?'],
      answer: ['Paukščius', 'Birds'],
      wrong: [
        ['Traukinį', 'A train'],
        ['Laikrodį', 'A clock'],
      ],
    },
  ],
  night: [
    {
      question: ['Kokių instrumentų šeimai skirta serenada?', 'Which instrument family plays this serenade?'],
      answer: ['Styginių', 'Strings'],
      wrong: [
        ['Mušamųjų', 'Percussion'],
        ['Pučiamųjų', 'Winds'],
      ],
    },
    {
      question: ['Kuriame mieste Mocartas sukūrė šią serenadą?', 'Where did Mozart write this serenade?'],
      answer: ['Vienoje', 'Vienna'],
      wrong: [
        ['Paryžiuje', 'Paris'],
        ['Venecijoje', 'Venice'],
      ],
    },
  ],
  joy: [
    {
      question: [
        'Kas prisijungia prie orkestro simfonijos pabaigoje?',
        'Who joins the orchestra at the end of the symphony?',
      ],
      answer: ['Choras', 'A choir'],
      wrong: [
        ['Klounai', 'Clowns'],
        ['Šokėjai', 'Dancers'],
      ],
    },
    {
      question: ['Kaip prasideda džiaugsmo melodija?', 'How does the tune of Ode to Joy begin?'],
      answer: ['Du vienodo aukščio garsai', 'Two notes of the same pitch'],
      wrong: [
        ['Šuolis aukštyn', 'A leap up'],
        ['Šuolis žemyn', 'A leap down'],
      ],
    },
  ],
  king: [
    {
      question: ['Kas apsupa Perą kalne?', 'Who surrounds Peer in the mountain?'],
      answer: ['Troliai', 'Trolls'],
      wrong: [
        ['Fėjos', 'Fairies'],
        ['Žirgai', 'Horses'],
      ],
    },
    {
      question: ['Iš kurios šalies kilęs Grigas?', 'Which country was Grieg from?'],
      answer: ['Norvegijos', 'Norway'],
      wrong: [
        ['Italijos', 'Italy'],
        ['Anglijos', 'England'],
      ],
    },
  ],
  fairy: [
    {
      question: ['Koks instrumentas skamba fėjos šokyje?', 'Which instrument plays the fairy’s dance?'],
      answer: ['Čelesta', 'Celesta'],
      wrong: [
        ['Tūba', 'Tuba'],
        ['Trombonas', 'Trombone'],
      ],
    },
    {
      question: ['Kokiame balete šoka fėja?', 'In which ballet does the fairy dance?'],
      answer: ['„Spragtuke“', 'The Nutcracker'],
      wrong: [
        ['„Gulbių ežere“', 'Swan Lake'],
        ['„Miegančiojoje gražuolėje“', 'The Sleeping Beauty'],
      ],
    },
  ],
  tell: [
    {
      question: [
        'Kieno šuolius primena greitas uvertiūros ritmas?',
        'Which animal does the galloping rhythm suggest?',
      ],
      answer: ['Žirgo', 'A horse'],
      wrong: [
        ['Vėžlio', 'A tortoise'],
        ['Anties', 'A duck'],
      ],
    },
    {
      question: ['Kas skelbia greitosios dalies pradžią?', 'What announces the fast section?'],
      answer: ['Trimitai', 'Trumpets'],
      wrong: [
        ['Arfos', 'Harps'],
        ['Varpai', 'Bells'],
      ],
    },
  ],
  bells: [
    {
      question: ['Ką įspėdavo varpeliai?', 'Who did the bells warn?'],
      answer: ['Kitus keliautojus', 'Other travellers'],
      wrong: [
        ['Žuvis', 'Fish'],
        ['Povus', 'Peacocks'],
      ],
    },
    {
      question: [
        'Kokio aukščio pirmi trys priedainio garsai?',
        'How do the first three pitches in the chorus compare?',
      ],
      answer: ['Vienodo', 'The same'],
      wrong: [
        ['Vis aukštesni', 'They rise'],
        ['Vis žemesni', 'They fall'],
      ],
    },
  ],
  cancan: [
    {
      question: ['Kuo teatre grojo Ofenbachas?', 'Which instrument did Offenbach play in the theatre?'],
      answer: ['Violončele', 'Cello'],
      wrong: [
        ['Arfa', 'Harp'],
        ['Būgnu', 'Drum'],
      ],
    },
    {
      question: ['Ką scenoje veikia operetės aktoriai?', 'What do actors do in an operetta?'],
      answer: ['Kalba ir dainuoja', 'Speak and sing'],
      wrong: [
        ['Tik kalba', 'Only speak'],
        ['Tik šoka', 'Only dance'],
      ],
    },
  ],
  birthday: [
    {
      question: ['Kas sukūrė rytinės dainelės melodiją?', 'Who wrote the original morning song?'],
      answer: ['Dvi seserys', 'Two sisters'],
      wrong: [
        ['Du broliai', 'Two brothers'],
        ['Tėtis ir sūnus', 'Father and son'],
      ],
    },
    {
      question: ['Kur išspausdinta ryto daina?', 'Where was the morning song first printed?'],
      answer: ['Dainyne', 'A songbook'],
      wrong: [
        ['Žemėlapyje', 'A map'],
        ['Valgiaraštyje', 'A menu'],
      ],
    },
  ],
  wish: [
    {
      question: ['Su kuo ruošiamas dainos pudingas?', 'What goes into the pudding in this song?'],
      answer: ['Su figomis', 'Figs'],
      wrong: [
        ['Su ledais', 'Ice cream'],
        ['Su morkomis', 'Carrots'],
      ],
    },
    {
      question: ['Iš kur kilusi ši kalėdinė daina?', 'Where did this carol come from?'],
      answer: ['Iš Anglijos', 'England'],
      wrong: [
        ['Iš Japonijos', 'Japan'],
        ['Iš Kanados', 'Canada'],
      ],
    },
  ],
}

// The quiz can schedule one fact by ID without shuffling the entire book.
export const storyFacts = stories.flatMap((story) =>
  [story, ...moreQuestions[story.id]].map((challenge, index) => ({
    id: story.id,
    tag: 'story-' + index,
    question: challenge.question,
    answer: challenge.answer,
    wrong: challenge.wrong,
  })),
)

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

// Six short rounds cover all three questions for every work before a new shuffle.
export const roundSize = 5
export function quizDeck() {
  const decks = [questions()]
  for (const index of [0, 1]) {
    const deck = shuffled(stories).map((page) => {
      const story = { ...page, ...moreQuestions[page.id][index] }
      return { story, choices: shuffled([story.answer, ...story.wrong]) }
    })
    if (deck[0].story.id === decks.at(-1)!.at(-1)!.story.id) deck.reverse()
    decks.push(deck)
  }
  return decks.flat()
}
