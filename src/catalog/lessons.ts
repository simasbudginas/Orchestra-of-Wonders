type Localized = [string, string]
type Lesson = {
  id: string
  pack: 1 | 2 | 3 | 4 | 5
  art: string
  start?: number
  reference?: string
  skill: 'rhythm' | 'pitch' | 'form' | 'pulse' | 'timbre' | 'tempo' | 'dynamics'
  intro: Localized
  cue: Localized
  context: Localized
}

// The activity plays the melody alone. Listening prompts must work with
// any of the offered instruments. Historical instrumentation is context.
export const lessons: Lesson[] = [
  {
    id: 'spring',
    pack: 1,
    art: 'spring',
    start: 0.3,
    reference: 'Le quattro stagioni · RV 269 · I. Allegro',
    skill: 'form',
    intro: ['Miške pabunda pavasaris.', 'Spring wakes up in the woods.'],
    cue: [
      'Pakelk delną, kai vėl išgirsi pradžios melodiją.',
      'Raise a hand when the opening tune comes back.',
    ],
    context: [
      'Vivaldis skyrė po koncertą kiekvienam metų laikui. Pirmajame smuikai net pamėgdžioja paukščius.',
      'Vivaldi wrote a concerto for each season. In the first one the violins even imitate birds.',
    ],
  },
  {
    id: 'roosters',
    pack: 1,
    art: 'spring',
    skill: 'pitch',
    intro: ['Šie du gaideliai gieda vienodai!', 'These two roosters crow alike!'],
    cue: [
      'Parodyk ranka, kaip po dviejų vienodų garsų melodija leidžiasi.',
      'Trace the tune with your hand as it falls after two matching notes.',
    ],
    context: [
      'Šioje lietuvių liaudies dainoje pirma frazė pasikartoja iš karto. Vienas gali dainuoti, kitas atsakyti.',
      'In this Lithuanian folk song the first phrase repeats straight away. One singer can call and the other reply.',
    ],
  },
  {
    id: 'joy',
    pack: 1,
    art: 'joy',
    start: 0.2,
    reference: 'Symphonie Nr. 9 · op. 125 · IV',
    skill: 'pitch',
    intro: ['„Odė džiaugsmui“ kviečia niūniuoti kartu.', 'Hum along to the Ode to Joy.'],
    cue: [
      'Išgirsk du vienodus garsus, tada du žingsnelius aukštyn.',
      'Listen for two matching notes, then two steps up.',
    ],
    context: [
      'Devintosios simfonijos finale Bethovenas prie orkestro prijungė solistus ir chorą. Čia grojama viena jų melodijos linija.',
      'In the finale of his Ninth Symphony Beethoven added solo singers and a choir to the orchestra. Here you hear one line of their tune.',
    ],
  },
  {
    id: 'jacques',
    pack: 1,
    art: 'bells',
    skill: 'form',
    intro: ['Broli Jokūbai, ar dar miegi?', 'Brother John, are you sleeping?'],
    cue: ['Atkartok pirmus keturis garsus, kai jie pasikartos.', 'Echo the first four notes as they repeat.'],
    context: [
      'Šią prancūzų dainą galima dainuoti kanonu. Antrasis dainininkas pradeda tą pačią melodiją kiek vėliau.',
      'This French song can be sung as a round. A second singer begins the same tune a little later.',
    ],
  },
  {
    id: 'twinkle',
    pack: 1,
    art: 'night',
    skill: 'pitch',
    intro: ['Ar atpažįsti dainelę apie žvaigždelę?', 'Can you hear Twinkle, Twinkle, Little Star?'],
    cue: [
      'Du žemi garsai, tada šuolis! Pakelk delnus trečiai natai.',
      'Two low notes, then a leap! Lift your hands on the third note.',
    ],
    context: [
      'Tai sena prancūzų melodija. Mocartas jai sukūrė dvylika variacijų fortepijonui.',
      'This is a French tune. Mozart wrote twelve piano variations on it.',
    ],
  },
  {
    id: 'night',
    pack: 1,
    art: 'night',
    start: 0.2,
    reference: 'Serenade · KV 525 · I. Allegro',
    skill: 'rhythm',
    intro: ['„Mažoji nakties muzika“ prasideda šūksniu.', 'A Little Night Music opens with a call.'],
    cue: ['Kai muzika trumpam nutyla, sustink kaip statula.', 'Freeze like a statue during the little gaps.'],
    context: [
      'Mocarto serenada parašyta styginiams. Pauzės suteikia pirmajai frazei šuolio pojūtį.',
      'Mozart wrote this serenade for strings. Rests give its opening phrase a springy feel.',
    ],
  },
  {
    id: 'fairy',
    pack: 1,
    art: 'fairy',
    start: 8.7,
    reference: 'Щелкунчик · op. 71 · № 14, II',
    skill: 'timbre',
    intro: ['Ant pirštų galiukų šoka Cukrinių slyvų fėja.', 'The Sugar Plum Fairy dances on tiptoe.'],
    cue: [
      'Pasirink čelestą. Kurie garsai primena varpelius?',
      'Choose the celesta. Which notes sound like little bells?',
    ],
    context: [
      'Čaikovskio balete „Spragtukas“ šią melodiją groja čelesta. Jos plaktukai užgauna metalines plokšteles.',
      'In Tchaikovsky’s ballet The Nutcracker the celesta plays this tune. Its hammers strike metal bars.',
    ],
  },
  {
    id: 'buns',
    pack: 1,
    art: 'halls',
    skill: 'rhythm',
    intro: ['Bandelės dar karštos!', 'The buns are still hot!'],
    cue: [
      'Suplok du trumpus ir vieną ilgą garsą. Kaip parodysi ilgąjį?',
      'Clap two short notes and a long one. How could you show the long one?',
    ],
    context: [
      'Šiai angliškai dainelei pakanka trijų skirtingo aukščio garsų. Viduryje tie patys garsai suskamba greičiau.',
      'This English nursery tune needs just three pitches. The same notes go by more quickly in the middle.',
    ],
  },
  {
    id: 'bells',
    pack: 1,
    art: 'bells',
    start: 13,
    skill: 'rhythm',
    intro: ['Rogutėmis skrieja skambantys varpeliai.', 'Bells jingle on a speeding sleigh.'],
    cue: [
      'Suskaičiuok, kiek vienodų garsų girdi prieš melodijos šuolį.',
      'Count how many notes stay on one pitch before the tune jumps.',
    ],
    context: [
      'Dainos priedainis prasideda septyniais vienodo aukščio garsais. Juos nesunku atpažinti iš ritmo.',
      'The refrain opens with seven notes on the same pitch. Their rhythm gives the tune away.',
    ],
  },
  {
    id: 'elise',
    pack: 1,
    art: 'birthday',
    reference: 'WoO 59',
    skill: 'pitch',
    intro: ['Dvi gretimos natos kviečia viena kitą.', 'Two neighbouring notes call to each other.'],
    cue: [
      'Pajudink du pirštus paeiliui, kai išgirsi pirmus penkis garsus.',
      'Wiggle two fingers in turns for the first five notes.',
    ],
    context: [
      'Bethovenas šią pjesę parašė fortepijonui. Tarp pirmųjų dviejų garsų yra vos pustonis.',
      'Beethoven wrote this piece for piano. Its first two pitches are just a semitone apart.',
    ],
  },
  {
    id: 'shoes',
    pack: 2,
    art: 'joy',
    skill: 'rhythm',
    intro: ['Šiaudų batai trepsi šokį.', 'Straw shoes dance a little jig.'],
    cue: ['Suplok išgirdęs du greitus žingsnelius greta.', 'Clap when you hear two quick steps together.'],
    context: [
      'Šios lietuvių liaudies dainos natose vieną ketvirtinę dažnai pakeičia dvi aštuntinės. Taktas lieka toks pat.',
      'In this Lithuanian folk tune two eighth notes often take the place of one quarter note. The metre stays the same.',
    ],
  },
  {
    id: 'cancan',
    pack: 2,
    art: 'cancan',
    start: 17.2,
    reference: 'Orphée aux enfers',
    skill: 'tempo',
    intro: ['Prasideda pašėlęs kankanas!', 'Here comes the lively can-can!'],
    cue: [
      'Patrepsėk į taktą. Ar natos visada sutampa su žingsniais?',
      'Step to the beat. Does each note land on a step?',
    ],
    context: [
      'Šį galopą Ofenbachas parašė operetei „Orfėjas pragare“. Šokio melodijoje vienam žingsniui dažnai tenka keli garsai.',
      'Offenbach wrote this galop for Orpheus in the Underworld. In this dance tune a single step often spans several notes.',
    ],
  },
  {
    id: 'bridge',
    pack: 2,
    art: 'king',
    skill: 'form',
    intro: ['Statykime Londono tiltą iš garsų.', 'Build London Bridge out of sounds.'],
    cue: [
      'Ar išgirsi, kada grįš pradžia? O ar pabaiga tokia pati?',
      'Can you hear the beginning come back? Is the ending the same?',
    ],
    context: [
      'Šioje anglų žaidimo dainoje dvi ilgos frazės prasideda vienodai, bet baigiasi skirtingai.',
      'The two long phrases of this English singing game start alike but end differently.',
    ],
  },
  {
    id: 'silent',
    pack: 2,
    art: 'silent',
    skill: 'dynamics',
    intro: [
      'Tyli naktis. Dainuok taip švelniai, kad nepažadintum pelytės.',
      'Silent night. Sing gently enough to let the mouse sleep.',
    ],
    cue: [
      'Pakartok pradžią pusbalsiu. Tada truputį sustiprink balsą.',
      'Echo the opening softly, then a little louder.',
    ],
    context: [
      'Gruberis sukūrė melodiją Jozefo Moro eilėms. Pirmąsyk giesmė nuskambėjo Austrijoje, pritariant gitara.',
      'Gruber set Joseph Mohr’s words to music. At its first performance in Austria a guitar accompanied the singers.',
    ],
  },
  {
    id: 'prelude',
    pack: 2,
    art: 'silent',
    reference: 'Das Wohltemperierte Clavier I · BWV 846',
    skill: 'form',
    intro: ['Garsai kyla ir krinta lyg bangos.', 'The notes rise and fall like waves.'],
    cue: [
      'Suskaičiuok aštuonis garsus. Ar antra banga tokia pati?',
      'Count eight notes. Is the next wave the same?',
    ],
    context: [
      'Bacho preliude akordų garsai skamba vienas po kito. Pasiklausyk, kaip kartojasi ritmas, nors akordai kinta.',
      'In Bach’s prelude the notes of chords sound one after another. The rhythm repeats as the chords change.',
    ],
  },
  {
    id: 'polka',
    pack: 3,
    art: 'cancan',
    skill: 'pulse',
    intro: ['Keturinė polka kviečia pajudėti.', 'Feel your feet dance a polka.'],
    cue: [
      'Pakaitomis paliesk kelius. Vienas, du! Vienas, du!',
      'Tap your knees in turn. One, two! One, two!',
    ],
    context: [
      'Šioje lietuviškoje polkoje taktą sudaro du dūžiai. Natos gali būti ir greitesnės už tavo rankas.',
      'There are two beats to a bar in this Lithuanian polka. The notes can go faster than your hands.',
    ],
  },
  {
    id: 'king',
    pack: 3,
    art: 'king',
    start: 102.3,
    reference: 'Peer Gynt · Suite nr. 1 · op. 46 · IV',
    skill: 'dynamics',
    intro: ['Kas tipena kalnų karaliaus oloje?', 'Who is tiptoeing through the mountain king’s hall?'],
    cue: [
      'Pagrok pradžią tyliai, o tada garsiau. Kuris žingsnis drąsesnis?',
      'Play the opening softly, then louder. Which steps sound bolder?',
    ],
    context: [
      'Grigas parašė muziką Henriko Ibseno dramai „Peras Giuntas“. Orkestre ši melodija vis stiprėja ir greitėja.',
      'Grieg wrote the music for Henrik Ibsen’s play Peer Gynt. In the orchestral piece the tune grows louder and faster.',
    ],
  },
  {
    id: 'lamb',
    pack: 3,
    art: 'fairy',
    skill: 'pitch',
    intro: ['Mažas ėriukas seka paskui Merę.', 'A little lamb follows Mary.'],
    cue: [
      'Dviem žingsniais žemyn ir dviem aukštyn. Parodyk juos pirštu!',
      'Two steps down and two steps up. Trace them with a finger!',
    ],
    context: [
      'Dainelė prasideda ir baigiasi tais pačiais trimis skirtingo aukščio garsais. Išgirsk, kur jie keičiasi vietomis.',
      'The same three pitches appear at the beginning and the end. Listen for a change in their order.',
    ],
  },
  {
    id: 'wish',
    pack: 3,
    art: 'wish',
    start: 2,
    skill: 'form',
    intro: ['Kalėdų linkėjimai keliauja vis aukščiau.', 'Christmas wishes climb higher and higher.'],
    cue: [
      'Pakelk ranką kaskart, kai linkėjimas prasidės aukščiau.',
      'Lift your hand each time the greeting starts higher.',
    ],
    context: [
      'Anglų kalėdinėje dainoje panašus motyvas skamba kelis kartus nuo skirtingų natų. Toks kartojimas vadinamas sekvencija.',
      'This English carol repeats a similar pattern starting on different notes. This kind of repetition is called a sequence.',
    ],
  },
  {
    id: 'lullaby',
    pack: 3,
    art: 'night',
    reference: 'op. 49 · Nr. 4',
    skill: 'pulse',
    intro: ['Jau laikas užmigti.', 'Time for sleep.'],
    cue: [
      'Lėtai pasūpuok įsivaizduojamą lopšį. Suskaičiuok iki trijų.',
      'Rock an imaginary cradle slowly. Count to three.',
    ],
    context: [
      'Bramsas šią lopšinę parašė balsui ir fortepijonui. Dvi trumpos natos prieš pirmą stiprų dūžį yra prieštaktis.',
      'Brahms wrote this lullaby for voice and piano. The two short notes before the first strong beat form a pickup.',
    ],
  },
  {
    id: 'tell',
    pack: 4,
    art: 'tell',
    start: 15.5,
    reference: 'Ouverture · Finale',
    skill: 'rhythm',
    intro: ['Ar girdi žirgo šuolius?', 'Can you hear a horse galloping?'],
    cue: [
      'Dvi trumpos natos ir viena ilgesnė. Pabelsk tokį ritmą!',
      'Two short notes and a longer one. Tap out the pattern!',
    ],
    context: [
      'Taip baigiasi Rosinio operos „Viliamas Telis“ uvertiūra. Uvertiūra yra instrumentinė operos įžanga.',
      'This is the end of the overture to Rossini’s opera Guillaume Tell. An overture is an instrumental introduction.',
    ],
  },
  {
    id: 'goose',
    pack: 4,
    art: 'wish',
    skill: 'pitch',
    intro: ['Žąselė plaukia per bangeles.', 'A little goose rides the waves.'],
    cue: [
      'Kur melodija pakyla aukščiausiai? Parodyk ranka, kaip ji leidžiasi.',
      'Where does the melody reach its highest point? Trace its fall with a hand.',
    ],
    context: [
      'Šią lietuvių liaudies dainą grojame trijų ketvirtinių metru. Pabandyk pirmąjį iš trijų dūžių pažymėti linktelėjimu.',
      'This Lithuanian folk song is in three-four time. Try nodding on the first beat of each group of three.',
    ],
  },
  {
    id: 'halls',
    pack: 4,
    art: 'halls',
    reference: 'Nos Galan',
    skill: 'tempo',
    intro: ['Metas puošti namus!', 'Time to decorate!'],
    cue: [
      'Sulėtink melodiją ir paniūniuok priedainį. Tada grįžk prie pirmojo tempo.',
      'Slow the tune down and hum the refrain. Then go back to the first speed.',
    ],
    context: [
      'Šios kalėdinės dainos melodija atkeliavo iš Velso. Tą pačią melodiją žmonės dainuoja ir su velsietiškais žodžiais.',
      'This Christmas song uses a Welsh tune. People also sing the melody with Welsh words.',
    ],
  },
  {
    id: 'row',
    pack: 4,
    art: 'tell',
    skill: 'pitch',
    intro: ['Mažasis Hansas iškeliauja.', 'Little Hans sets out.'],
    cue: [
      'Klausyk, kaip melodija šokteli žemyn. Ar kitas šuolis prasideda žemiau?',
      'Listen for a leap down. Does the next leap start lower?',
    ],
    context: [
      'Šios vokiškos dainelės melodija angliškai dar vadinama „Lightly Row“. Pradžioje išgirsi dvi žemyn einančias tercijas.',
      'This German song shares its melody with Lightly Row. It begins with two descending thirds.',
    ],
  },
  {
    id: 'gymnopedie',
    pack: 4,
    art: 'spring',
    skill: 'timbre',
    intro: ['Lėtas šokis lyg sapnas.', 'A slow dance in a dream.'],
    cue: [
      'Paklausyk fortepijono ir fleitos. Kurio instrumento ilgos natos skamba tolygiau?',
      'Try piano and flute. Which instrument holds a steadier long note?',
    ],
    context: [
      'Erikas Sati parašė tris gimnopedijas fortepijonui. Pirmosios pjesės melodija prasideda po kelių akompanimento taktų. Čia iškart išgirsi melodiją.',
      'Satie composed three Gymnopédies for piano. In the first piece several bars of accompaniment come before the tune. This excerpt starts with the tune.',
    ],
  },
  {
    id: 'birthday',
    pack: 5,
    art: 'birthday',
    start: 1.9,
    skill: 'pitch',
    intro: ['Kieno šiandien gimtadienis?', 'Whose birthday is it today?'],
    cue: ['Ištiesk rankas, kai išgirsi didžiausią šuolį.', 'Stretch your arms wide for the biggest leap.'],
    context: [
      'Trečioje frazėje melodija pašoka per oktavą. Žemasis ir aukštasis garsai turi tą patį natos vardą.',
      'In the third phrase the melody leaps up an octave. The lower and higher pitches have the same note name.',
    ],
  },
  {
    id: 'willow',
    pack: 5,
    art: 'tree',
    skill: 'rhythm',
    intro: ['Vėjas judina gluosnio šakas.', 'The wind moves the willow branches.'],
    cue: [
      'Vesk pirštu ilgą liniją, kol skamba ilga nata.',
      'Draw a long line in the air as the long note rings.',
    ],
    context: [
      'Šioje lietuvių liaudies melodijoje kartais vienai natai tenka visas keturių dūžių taktas. Skaičiuok, net kai garsas jau slopsta.',
      'A single note sometimes fills an entire four-beat bar in this Lithuanian folk melody. Keep counting even as the sound fades.',
    ],
  },
  {
    id: 'tree',
    pack: 5,
    art: 'tree',
    skill: 'form',
    intro: ['Žaliaskarė žiemą ir vasarą.', 'Green in winter and in summer.'],
    cue: [
      'Parodyk eglutę rankomis, kai melodija grįš į pradžią.',
      'Make a tree with your arms when the opening tune returns.',
    ],
    context: [
      'Šios vokiškos dainos pirmos dvi eilutės skamba vienodai. Įsiklausyk, kaip jos grįžta po vidurinės dalies.',
      'The first two lines of this German song sound alike. Listen for their return after the middle section.',
    ],
  },
  {
    id: 'joycarol',
    pack: 5,
    art: 'joycarol',
    reference: 'Antioch',
    skill: 'pitch',
    intro: ['Nusileisk muzikiniais laiptais!', 'Walk down a musical staircase!'],
    cue: [
      'Aštuoni žingsneliai nuo aukšto DO iki žemo DO. Pabandyk juos parodyti.',
      'Trace eight notes all the way from high DO to low DO.',
    ],
    context: [
      'Giesmė prasideda visa žemyn einančia mažorine gama. Jos garsų trukmės skirtingos, tačiau nė vienas laiptelis nepraleistas.',
      'The hymn begins with a whole descending major scale. Its notes differ in length, but no step is skipped.',
    ],
  },
  {
    id: 'chopin',
    pack: 5,
    art: 'silent',
    reference: 'op. 28 · nº 4 · e-moll',
    skill: 'dynamics',
    intro: ['Viena nata vis sugrįžta kaip atodūsis.', 'One note returns like a sigh.'],
    cue: [
      'Padainuok dvi gretimas natas tyliai. Ar pasikeičia nuotaika, kai dainuoji garsiau?',
      'Sing the two neighbouring notes softly. Does it feel different when you sing louder?',
    ],
    context: [
      'Šopeno preliude fortepijono dešinioji ranka groja lėtą melodiją. Kairiosios rankos akordai kinta net tada, kai melodija nejuda. Čia skamba tik viršutinis balsas.',
      'In Chopin’s prelude the pianist’s right hand plays a slow tune. The left-hand chords change even while the tune stands still. Here you hear just the top voice.',
    ],
  },
]
