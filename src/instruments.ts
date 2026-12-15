import { asset } from './assets.ts'
type Localized = [lt: string, en: string]

export const families: Localized[] = [
  ['Styginiai', 'Strings'],
  ['Mediniai pučiamieji', 'Woodwinds'],
  ['Variniai pučiamieji', 'Brass'],
  ['Mušamieji', 'Percussion'],
  ['Klavišiniai', 'Keyboards'],
]

export type Instrument = {
  id: number
  name: Localized
  family: number
  parts: [Localized, Localized, Localized]
  intro: Localized
}

// Part order matches the three anchors on each instrument in models.ts.
// IDs are also used by the music, narration and saved scores. Keep them stable.
export const instruments: Instrument[] = [
  {
    id: 0,
    name: ['Smuikas', 'Violin'],
    family: 0,
    parts: [
      ['Sraigė', 'Scroll'],
      ['Stygos', 'Strings'],
      ['Korpusas', 'Body'],
    ],
    intro: [
      'Labas, aš griežiu smuiku. Iš visų orkestro styginių, kuriais griežiama stryku, smuikas skamba aukščiausiai. Braukiu stryko ašutais per stygą ir ji ima virpėti. Prispaudus stygą pirštu, virpanti jos dalis sutrumpėja, o garsas paaukštėja. Pirmieji smuikai Italijoje pasirodė prieš kone penkis šimtus metų!',
      'Hello, I play the violin. It has the highest voice among the bowed strings of the orchestra. When I draw the hair of my bow across a string, the string vibrates. Pressing a finger down shortens the vibrating part and raises the pitch. The first violins appeared in Italy nearly five hundred years ago!',
    ],
  },
  {
    id: 1,
    name: ['Altas', 'Viola'],
    family: 0,
    parts: [
      ['Sraigė', 'Scroll'],
      ['Stygos', 'Strings'],
      ['Korpusas', 'Body'],
    ],
    intro: [
      'Pažvelk į mano altą! Šis styginis instrumentas primena smuiką, tik yra kiek didesnis. Vedant stryką per stygas, jos suvirpa, o medinis korpusas sustiprina garsą. Storiausia styga dovanoja altui sodrią žemą do natą. Kompozitorius Mocartas pats mėgo griežti altu su draugais.',
      'Take a look at my viola! This string instrument looks like a slightly bigger violin. My bow sets the strings vibrating and the wooden body makes the sound louder. The thickest string gives the viola its rich low C. The composer Mozart loved to play the viola with friends.',
    ],
  },
  {
    id: 2,
    name: ['Violončelė', 'Cello'],
    family: 0,
    parts: [
      ['Sraigė', 'Scroll'],
      ['Stygos', 'Strings'],
      ['Korpusas', 'Body'],
    ],
    intro: [
      'Susipažink su mano violončele! Šis styginis instrumentas toks didelis, kad jį smaigu atremiu į grindis. Braukiu stryku per stygas arba jas užgaunu pirštais. Paklausyk, kaip švelniai gali dainuoti net žemos natos! Prieš tris šimtus metų Bachas sukūrė šešias siuitas vienai violončelei.',
      'Meet my cello! This string instrument is so large that I rest its metal spike on the floor. I draw a bow across the strings or pluck them with my fingers. Listen to how sweetly even the low notes can sing! Three hundred years ago, Bach wrote six suites for solo cello.',
    ],
  },
  {
    id: 3,
    name: ['Kontrabosas', 'Double bass'],
    family: 0,
    parts: [
      ['Sraigė', 'Scroll'],
      ['Stygos', 'Strings'],
      ['Korpusas', 'Body'],
    ],
    intro: [
      'Mano kontrabosas aukštesnis už mane! Iš visų orkestro styginių, kuriais griežiama stryku, jis skamba žemiausiai. Jo ilgos, storos stygos virpa lėtai. Galiu jas užgauti ir pirštais, tada aiškiai girdėti muzikos pulsas. Praėjusio amžiaus džiazo grupėse kontrabosas dažnai taip ir grodavo.',
      'My double bass is taller than I am! It has the deepest voice among the bowed strings of the orchestra. Its long, thick strings vibrate slowly. I can also pluck them with my fingers to bring out the pulse of the music. Many jazz bands of the last century used the bass this way.',
    ],
  },
  {
    id: 4,
    name: ['Arfa', 'Harp'],
    family: 0,
    parts: [
      ['Kaklelis', 'Neck'],
      ['Stygos', 'Strings'],
      ['Rezonatorius', 'Soundbox'],
    ],
    intro: [
      'Aš skambinu arfa. Tai styginis instrumentas, kuriuo groju abiejų rankų pirštais. Kai pirštais užgaunu daugybę stygų iš eilės, pasigirsta tarsi garso banga. Kad nesusipainiočiau, visas do stygas atpažįstu iš raudonos spalvos. Arfų atvaizdų rasta net senovės Egipto kapavietėse!',
      'My harp belongs to the string family. I pluck its strings with the fingers of both hands. When I sweep across many strings in a row, you hear a wave of sound. To find my way, I look for the red strings that play C. Pictures of harps even appear in ancient Egyptian tombs!',
    ],
  },
  {
    id: 5,
    name: ['Fleita', 'Flute'],
    family: 1,
    parts: [
      ['Lūpų plokštelė', 'Lip plate'],
      ['Vožtuvėliai', 'Keys'],
      ['Kojelė', 'Foot joint'],
    ],
    intro: [
      'Laikau fleitą skersai ir pučiu orą į angos kraštą. Vamzdelyje ima virpėti oras. Mano sidabrinė fleita priklauso medinių pučiamųjų šeimai, o seniau tokias fleitas dažniausiai gamindavo iš medžio. Pirštais spaudau vožtuvėlius ir keičiu natas. Girdi, kaip greitai galiu čiulbėti?',
      'I hold my flute sideways and blow across the edge of a hole. The air inside the tube starts to vibrate. My silver flute belongs to the woodwind family, and earlier flutes like this were usually made of wood. I press keys to change notes. Can you hear how fast I can chirp?',
    ],
  },
  {
    id: 6,
    name: ['Pikolo fleita', 'Piccolo'],
    family: 1,
    parts: [
      ['Pūtimo anga', 'Embouchure hole'],
      ['Vožtuvėliai', 'Keys'],
      ['Vamzdelio galas', 'Tube end'],
    ],
    intro: [
      'Štai mano mažylė pikolo fleita! Kaip ir didžioji fleita, ji priklauso mediniams pučiamiesiems. Pučiu orą į angos kraštą, ir trumpame vamzdelyje oras suvirpa. Taip pat sudėjus pirštus, natos skamba oktava aukščiau nei fleitos. Pikolo fleitą gali išgirsti ir Bethoveno penktosios simfonijos pabaigoje.',
      'Here is my little piccolo! Like the flute, it belongs to the woodwind family. When I blow across the edge of a hole, the air in the short tube vibrates. With the same fingering, the notes sound an octave above the flute. Listen for a piccolo in the finale of Beethoven’s Fifth Symphony.',
    ],
  },
  {
    id: 7,
    name: ['Klarnetas', 'Clarinet'],
    family: 1,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Vožtuvėliai', 'Keys'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Labas, aš groju klarnetu! Jis priklauso medinių pučiamųjų šeimai. Kai pučiu, prie pūstuko pritvirtintas plonas nendrės liežuvėlis suvirpa. Žemos natos skamba aksomiškai, o aukštos gali skardžiai nusijuokti. Pirmieji klarnetai atsirado maždaug prieš tris šimtus metų Vokietijoje.',
      'Hello, I play the clarinet! It belongs to the woodwind family. When I blow, a single thin reed fastened to the mouthpiece starts to vibrate. The low notes sound velvety, while the high notes can ring out like laughter. The first clarinets appeared in Germany about three hundred years ago.',
    ],
  },
  {
    id: 8,
    name: ['Bosinis klarnetas', 'Bass clarinet'],
    family: 1,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Vožtuvėliai', 'Keys'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Mano bosinis klarnetas priklauso mediniams pučiamiesiems. Oras priverčia virpėti vieną nendrės liežuvėlį prie pūstuko. Matai, kaip ilgo vamzdžio galas užriestas aukštyn? Dėl savo ilgio jis skamba oktava žemiau už įprastą klarnetą. Šį instrumentą tobulino ir saksofono išradėjas Adolfas Saksas.',
      'My bass clarinet belongs to the woodwind family. My breath makes one cane reed vibrate against the mouthpiece. The tube is so long it curls back up at the bottom! That length lets it sound an octave below the usual clarinet. Adolphe Sax, who invented the saxophone, also improved this instrument.',
    ],
  },
  {
    id: 9,
    name: ['Obojus', 'Oboe'],
    family: 1,
    parts: [
      ['Dvigubas liežuvėlis', 'Double reed'],
      ['Vožtuvėliai', 'Keys'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Aš groju obojumi, mediniu pučiamuoju instrumentu. Pučiu tarp dviejų plonų nendrės plokštelių ir jos suvirpa. Mano balsą lengva išgirsti tarp kitų garsų. Todėl prieš koncertą dažnai groju la natą, pagal kurią derinasi visas orkestras. Obojaus protėvis Prancūzijoje skambėjo dar karaliaus Liudviko keturioliktojo laikais.',
      'I play the oboe, a woodwind instrument. I blow between two thin blades of cane and they vibrate together. My voice is easy to pick out in a crowd. That’s why I often play the A that the orchestra tunes to before a concert. Early oboes entertained the court of King Louis the Fourteenth in France.',
    ],
  },
  {
    id: 10,
    name: ['Fagotas', 'Bassoon'],
    family: 1,
    parts: [
      ['Lenktas vamzdelis', 'Bocal'],
      ['Vožtuvėliai', 'Keys'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Ar matai lenktą vamzdelį ant mano fagoto? Pučiant virpa jo gale pritvirtintas dvigubas liežuvėlis. Šio medinio pučiamojo viduje oras keliauja žemyn ir vėl aukštyn. Todėl net ir neištiesus ilgo vamzdžio galiu groti labai žemai. Prokofjevas pasakoje „Petriukas ir vilkas“ fagotui patikėjo senelio vaidmenį.',
      'See the curved tube on my bassoon? When I blow, the double reed on the end vibrates. Inside this woodwind, the air travels down and back up again. That long folded passage helps me play very low notes. Prokofiev chose the bassoon to play Grandfather in Peter and the Wolf.',
    ],
  },
  {
    id: 11,
    name: ['Saksofonas', 'Saxophone'],
    family: 1,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Vožtuvėliai', 'Keys'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Mano saksofonas žvilga lyg auksas! Nors vamzdis metalinis, šis instrumentas priklauso medinių pučiamųjų šeimai. Kai pučiu, prie pūstuko virpa vienas nendrės liežuvėlis. Lūpomis galiu švelniai palenkti natą aukštyn ar žemyn. Instrumentą sukūrė belgas Adolfas Saksas dar gerokai prieš atsirandant džiazui.',
      'My saxophone shines like gold! Even with a metal tube, it belongs to the woodwind family. When I blow, a single cane reed vibrates against the mouthpiece. I can gently bend a note up or down with my lips. A Belgian named Adolphe Sax invented the instrument long before jazz began.',
    ],
  },
  {
    id: 12,
    name: ['Trimitas', 'Trumpet'],
    family: 2,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Ventiliai', 'Valves'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Paklausyk mano trimito! Kaip ir kiti variniai pučiamieji, jis suskamba, kai pūstuke suvirpa mano lūpos. Kai spaudžiu ventilius, oras keliauja papildomais vamzdeliais ir nata žemėja. Skardų trimito balsą girdėti net iš tolo. Todėl senovėje trimitais perduodavo žinias.',
      'Listen to my trumpet! Like other brass instruments, it sings when I buzz my lips into the mouthpiece. I press three valves to send air through extra lengths of tubing and lower the pitch. The bright call of a trumpet carries a long way. In ancient times people used trumpets to send signals.',
    ],
  },
  {
    id: 13,
    name: ['Trombonas', 'Trombone'],
    family: 2,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Slankiklis', 'Slide'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Štai mano trombonas, varinis pučiamasis instrumentas. Pučiu taip, kad prie pūstuko priglaustos lūpos virpėtų. Stumiu slankiklį tolyn, vamzdis ilgėja, o nata žemėja. Galiu net tolygiai nuslysti nuo vieno garso prie kito! Panašius slankiklius muzikantai naudojo jau prieš penkis šimtus metų.',
      'This is my trombone, a brass instrument. I set my lips against the mouthpiece and make them buzz. When I push the slide away, the tube gets longer and the note gets lower. I can even glide all the way from one pitch to another! Musicians used similar slides five hundred years ago.',
    ],
  },
  {
    id: 14,
    name: ['Valtorna', 'French horn'],
    family: 2,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Ventiliai', 'Valves'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Kiek ratų susisuko mano valtorna? Ji priklauso varinių pučiamųjų šeimai. Kai pūstuke virpa lūpos, ilgame vamzdyje suvirpa ir oras. Dešinę ranką įkišu į plačias žiotis, kad galėčiau keisti garso atspalvį. Prieš patekdami į orkestrą tokie ragai aido lydimi skambėdavo medžioklėse.',
      'How many loops can you count on my French horn? It belongs to the brass family. Buzzing my lips into the mouthpiece makes the air vibrate in that long tube. I put my right hand inside the wide bell to shape the sound. Long before horns joined the orchestra, their calls echoed on hunts.',
    ],
  },
  {
    id: 15,
    name: ['Eufonija', 'Euphonium'],
    family: 2,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Ventiliai', 'Valves'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Aš groju eufonija, variniu pučiamuoju instrumentu. Pūstuke suvirpa mano lūpos ir garsas pasklinda pro plačias žiotis. Šiltas eufonijos balsas primena dainuojantį tenorą. Net jos vardas kilo iš graikų kalbos žodžio, reiškiančio gražų skambesį! Šis instrumentas atsirado devynioliktajame amžiuje.',
      'I play the euphonium, a member of the brass family. My lips buzz into the mouthpiece and sound flows out of the wide bell. Its warm voice reminds me of a tenor singing. Even its name comes from a Greek word for a beautiful sound! This instrument appeared in the nineteenth century.',
    ],
  },
  {
    id: 16,
    name: ['Tūba', 'Tuba'],
    family: 2,
    parts: [
      ['Pūstukas', 'Mouthpiece'],
      ['Ventiliai', 'Valves'],
      ['Žiotys', 'Bell'],
    ],
    intro: [
      'Susipažink su tūba, žemiausiu orkestro varinių pučiamųjų balsu! Giliai įkvepiu ir lėtai virpinu lūpas prie pūstuko. Garsas iškeliauja pro didžiules žiotis. Nors tūba tokia didelė, ja galiu groti ir visai tyliai. Pirmąją bosinę tūbą du meistrai užpatentavo devynioliktajame amžiuje Berlyne.',
      'Meet the tuba, the deepest brass voice in the orchestra! I take a big breath and buzz my lips slowly against the mouthpiece. The sound comes out through a huge bell. Even with such a big instrument, I can play very softly. The first bass tuba was patented in Berlin in the nineteenth century.',
    ],
  },
  {
    id: 17,
    name: ['Timpanai', 'Timpani'],
    family: 3,
    parts: [
      ['Membrana', 'Head'],
      ['Lankas', 'Rim'],
      ['Katilas', 'Bowl'],
    ],
    intro: [
      'Prieš mane timpanai, mušamieji instrumentai, primenantys didžiulius katilus. Minkšta lazdele užgaunu įtemptą membraną ir ji suvirpa. Pedalu ją įtempiu dar labiau ir nata paaukštėja. Taip vienu būgnu galiu groti kelias skirtingas natas. Seniau po du mažus timpanus tvirtindavo net prie žirgo balno!',
      'Here are my timpani, percussion instruments shaped like big kettles. I tap the stretched drumhead with a soft mallet to make it vibrate. A pedal pulls the head tighter and raises the pitch. That lets me play different notes on one drum. Smaller kettledrums once travelled in pairs on horseback!',
    ],
  },
  {
    id: 18,
    name: ['Mažasis būgnas', 'Snare drum'],
    family: 3,
    parts: [
      ['Membrana', 'Head'],
      ['Lankas', 'Rim'],
      ['Korpusas', 'Shell'],
    ],
    intro: [
      'Ar girdi, kaip tarška mano mažasis būgnas? Šiuo mušamuoju instrumentu groju dviem lazdelėmis. Užgavus viršutinę membraną, suvirpa ir apatinė, o prie jos barška metalinės vielutės. Greitai kaitaliojant rankas galima išgauti ilgą, nenutrūkstantį garsą. Seniau tokie būgnai padėdavo kariams žygiuoti vienodu žingsniu.',
      'Hear the rattle of my snare drum? I play this percussion instrument with two sticks. When I strike the top head, the lower one vibrates too, rattling the wires against it. Alternating my hands quickly makes one long drum roll. Snare drums once helped soldiers march in step.',
    ],
  },
  {
    id: 19,
    name: ['Didysis būgnas', 'Bass drum'],
    family: 3,
    parts: [
      ['Membrana', 'Head'],
      ['Lankas', 'Rim'],
      ['Korpusas', 'Shell'],
    ],
    intro: [
      'Pasiruošk griaustiniui! Čia mano mušamasis instrumentas, didysis būgnas. Minkštu muštuku užgaunu plačią membraną ir ji ima virpėti taip žemai, kad garsą gali pajusti net pilve. Kai priglaudžiu delną, gaudesys nutyla. Europoje didieji būgnai išpopuliarėjo susižavėjus turkų orkestrų muzika.',
      'Get ready for thunder! This is my bass drum, a member of the percussion family. I strike its wide head with a padded beater and it vibrates so low you can feel it in your tummy. A touch of my palm stops the rumble. Turkish bands helped make big drums popular in Europe.',
    ],
  },
  {
    id: 20,
    name: ['Lėkštės', 'Cymbals'],
    family: 3,
    parts: [
      ['Kairioji lėkštė', 'Left cymbal'],
      ['Dirželis', 'Strap'],
      ['Dešinioji lėkštė', 'Right cymbal'],
    ],
    intro: [
      'Rankose laikau porą orkestro lėkščių. Šie mušamieji instrumentai dažniausiai gaminami iš bronzos. Kai slystamu judesiu sudaužiu jas vieną į kitą, abu diskai suvirpa ir ilgai žvanga. Kai prispaudžiu jas prie savęs, žvangėjimas nutyla. Lėkštėmis žmonės grojo jau prieš kelis tūkstančius metų!',
      'I hold a pair of orchestral cymbals. These percussion instruments are usually made of bronze. I clash them together with a glancing blow and both discs vibrate, ringing for a long time. Pressing them against my body quiets the sound. People were playing cymbals thousands of years ago!',
    ],
  },
  {
    id: 21,
    name: ['Trikampis', 'Triangle'],
    family: 3,
    parts: [
      ['Strypelis', 'Rod'],
      ['Tarpas', 'Gap'],
      ['Muštukas', 'Beater'],
    ],
    intro: [
      'Matai, vienas mano trikampio kampas atviras! Šį mušamąjį instrumentą pakabinu ant plonos kilpelės, kad metalas galėtų laisvai virpėti. Lengvai stukteliu metaliniu muštuku ir skambesys pakyla virš viso orkestro. Pirštu galiu jį akimirksniu nutildyti. Viduramžiais ant trikampių dar verdavo žiedelius, kad šie barškėtų.',
      'See the open corner of my triangle? I hang this percussion instrument from a fine loop so the metal can vibrate freely. A gentle tap with a metal beater sends a bright ping over the whole orchestra. One finger can stop the sound. In the Middle Ages, extra rings often jingled on triangles.',
    ],
  },
  {
    id: 22,
    name: ['Ksilofonas', 'Xylophone'],
    family: 3,
    parts: [
      ['Plokštelės', 'Bars'],
      ['Rėmas', 'Frame'],
      ['Kojos', 'Legs'],
    ],
    intro: [
      'Mano ksilofonas primena laiptus iš medinių plokštelių. Tai mušamasis instrumentas. Lazdelėmis užgaunu plokšteles ir jos virpa, kiekviena skamba vis kita nata. Trumposios skamba aukščiau už ilgąsias. Dar gerokai prieš ksilofonui patenkant į Europos orkestrus, jo giminaičiais grojo Afrikos ir Azijos muzikantai.',
      'My xylophone looks like steps made of wooden bars. It belongs to the percussion family. I strike the bars with mallets and they vibrate, each sounding its own note. The shorter bars play higher notes than the longer ones. Musicians in Africa and Asia played relatives of the xylophone long before it joined European orchestras.',
    ],
  },
  {
    id: 23,
    name: ['Tambūrinas', 'Tambourine'],
    family: 3,
    parts: [
      ['Membrana', 'Head'],
      ['Lankas', 'Rim'],
      ['Žvangučiai', 'Jingles'],
    ],
    intro: [
      'Mano delne telpa visas tambūrino orkestras! Šis mušamasis instrumentas slepia du garsus. Baksteliu pirštu į įtemptą membraną ir ji subilda, o kai purtau lanką, susidaužia metaliniai žvangučiai. Galiu išgauti abu garsus iš karto. Panašius rėminius būgnelius muzikantai laikė rankose dar senovės Egipte.',
      'My tambourine is a tiny orchestra in my hand! This percussion instrument has two sounds. Tapping the tight drumhead gives a little thump, and shaking the frame makes the metal jingles clash. I can make both sounds at once. Musicians in ancient Egypt held similar frame drums in their hands.',
    ],
  },
  {
    id: 24,
    name: ['Būgnų komplektas', 'Drum kit'],
    family: 3,
    parts: [
      ['Didysis būgnas', 'Bass drum'],
      ['Tomtomas', 'Tom-tom'],
      ['Lėkštė', 'Cymbal'],
    ],
    intro: [
      'Sėdu už būgnų komplekto. Tai keli mušamieji instrumentai vienam muzikantui! Lazdelėmis užgaunu būgnų membranas ir lėkštes, o koja spaudžiu pedalą, kad muštukas trenktų į didįjį būgną. Kiekviena ranka ir koja gali groti vis kitą ritmą. Tokius komplektus išpopuliarino pirmieji džiazo muzikantai.',
      'I sit at the drum kit. It’s a whole collection of percussion instruments for one player! My sticks strike drumheads and cymbals while my foot works a pedal to hit the bass drum. Each hand and foot can play a different rhythm. Early jazz musicians helped make drum kits popular.',
    ],
  },
  {
    id: 25,
    name: ['Fortepijonas', 'Piano'],
    family: 4,
    parts: [
      ['Klavišai', 'Keys'],
      ['Korpusas', 'Case'],
      ['Pedalai', 'Pedals'],
    ],
    intro: [
      'Skambinu fortepijonu. Šio klavišinio instrumento viduje slepiasi maži plaktukai. Spusteliu klavišą ir plaktukas užgauna įtemptas stygas, o jos suvirpa. Kuo greičiau nuspaudžiu klavišą, tuo garsiau skamba nata. Pirmąjį fortepijoną prieš daugiau kaip tris šimtus metų sukūrė italų meistras Bartolomėjas Kristoforis.',
      'I play the piano. Tiny hammers hide inside this keyboard instrument. When I press a key, a hammer strikes the tight strings and they vibrate. The faster I push the key down, the louder the note sounds. An Italian craftsman named Bartolomeo Cristofori built the first piano over three hundred years ago.',
    ],
  },
  {
    id: 26,
    name: ['Čelesta', 'Celesta'],
    family: 4,
    parts: [
      ['Klavišai', 'Keys'],
      ['Korpusas', 'Case'],
      ['Pedalai', 'Pedals'],
    ],
    intro: [
      'Klausyk, lyg skambėtų maži varpeliai! Aš groju čelesta, klavišiniu instrumentu. Kai nuspaudžiu klavišą, minkštas plaktukas užgauna metalinę plokštelę ir ji suvirpa. Po plokštele esanti dėžutė sustiprina skambesį. Čaikovskis šį stebuklingą balsą pasirinko fėjos šokiui balete „Spragtukas“.',
      'Listen, it sounds like tiny bells! I play the celesta, a keyboard instrument. When I press a key, a soft hammer strikes a metal plate and makes it vibrate. A box under the plate helps the note ring out. Tchaikovsky chose this magical voice for the Dance of the Sugar Plum Fairy in The Nutcracker.',
    ],
  },
]

let cancelVoice: (() => void) | undefined
let activeVoice: HTMLAudioElement | undefined

export function setVoiceSpeed(speed: number) {
  if (activeVoice) activeVoice.playbackRate = speed
}

export function replaySentence(time: number) {
  if (activeVoice) activeVoice.currentTime = time
}

/** Stop narration without starting any queued solo that awaits its completion. */
export function stopVoice(): void {
  cancelVoice?.()
}

/** One on-demand local recording at a time, independent of the concert clock. */
export function narrate(
  id: number,
  lang: 0 | 1,
  volume: number,
  playback?: { speed: number; onTime: (t: number) => void },
): Promise<void> {
  stopVoice()
  return new Promise((resolve, reject) => {
    const clip = new Audio()
    activeVoice = clip
    clip.volume = Math.min(1, Math.max(0, volume))
    const finish = (error?: Error) => {
      if (cancelVoice !== cancel) return
      cancelVoice = undefined
      activeVoice = undefined
      clip.onended = null
      clip.onerror = null
      clip.ontimeupdate = null
      clip.pause()
      clip.removeAttribute('src')
      clip.load()
      if (error) reject(error)
      else resolve()
    }
    const cancel = () => finish(new DOMException('Narration stopped', 'AbortError'))
    cancelVoice = cancel
    clip.onended = () => finish()
    clip.onerror = () => finish(new Error('Narration unavailable'))
    clip.src = asset(`/voices/${lang === 0 ? 'lt' : 'en'}/${id}.mp3`)
    if (playback) {
      clip.preservesPitch = true
      clip.defaultPlaybackRate = clip.playbackRate = playback.speed
      clip.ontimeupdate = () => playback.onTime(clip.currentTime)
    }
    clip.play().catch(finish)
  })
}
