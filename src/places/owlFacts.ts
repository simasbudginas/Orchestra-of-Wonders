// One row per question. Put the correct answer first in both languages.
// The matching catalog lesson provides the explanation shown after the choice.
type Line = [question: string, answer: string, other: string, another: string]
type Fact = [id: string, lt: Line, en: Line]
export const facts: Fact[] = [
  [
    'roosters',
    ['Kada vėl išgirsi pirmą frazę?', 'Iš karto', 'Tik pabaigoje', 'Ji nesikartoja'],
    ['When does the first phrase return?', 'Straight away', 'Only at the end', 'It never returns'],
  ],
  [
    'jacques',
    ['Kaip vadinamas dainavimas paeiliui pradedant tą pačią melodiją?', 'Kanonas', 'Solo', 'Maršas'],
    ['What do we call the same tune sung with staggered starts?', 'A round', 'A solo', 'A march'],
  ],
  [
    'twinkle',
    ['Kiek variacijų šiai melodijai sukūrė Mocartas?', '12', '2', '24'],
    ['How many variations did Mozart write on this tune?', '12', '2', '24'],
  ],
  [
    'buns',
    ['Kiek skirtingo aukščio garsų užtenka šiai dainelei?', '3', '5', '7'],
    ['How many different pitches does this tune need?', '3', '5', '7'],
  ],
  [
    'elise',
    ['Kas skiria pirmuosius du šios pjesės garsus?', 'Pustonis', 'Visas tonas', 'Oktava'],
    ['What separates the first two notes of this piece?', 'A semitone', 'A whole tone', 'An octave'],
  ],
  [
    'shoes',
    ['Kiek aštuntinių telpa į vieną ketvirtinę?', '2', '3', '4'],
    ['How many eighth notes fit in a quarter note?', '2', '3', '4'],
  ],
  [
    'cancan',
    [
      'Kokiam scenos kūriniui Ofenbachas parašė šį galopą?',
      'Orfėjas pragare',
      'Spragtukas',
      'Vilhelmas Telis',
    ],
    ['Which stage work gave us this galop?', 'Orpheus in the Underworld', 'The Nutcracker', 'William Tell'],
  ],
  [
    'bridge',
    ['Kuo skiriasi dvi ilgosios frazės?', 'Pabaigomis', 'Pradžiomis', 'Jos vienodos'],
    ['Where do the two long phrases differ?', 'At the end', 'At the start', 'They are identical'],
  ],
  [
    'silent',
    ['Kuo pirmą kartą pritarta šiai giesmei?', 'Gitara', 'Arfa', 'Smuiku'],
    ['Which instrument accompanied the first performance?', 'Guitar', 'Harp', 'Violin'],
  ],
  [
    'prelude',
    ['Kaip Bacho preliude skamba akordo garsai?', 'Vienas po kito', 'Visi kartu', 'Visada poromis'],
    ['How do the chord notes sound in Bach’s prelude?', 'One by one', 'All together', 'Always in pairs'],
  ],
  [
    'polka',
    ['Kiek dūžių viename šios polkos takte?', '2', '3', '5'],
    ['How many beats are in one bar of this polka?', '2', '3', '5'],
  ],
  [
    'king',
    [
      'Kas parašė dramą „Peras Giuntas“?',
      'Henrikas Ibsenas',
      'Hansas Kristianas Andersenas',
      'Viljamas Šekspyras',
    ],
    ['Who wrote the play Peer Gynt?', 'Henrik Ibsen', 'Hans Christian Andersen', 'William Shakespeare'],
  ],
  [
    'lamb',
    [
      'Kur žengia pirmieji du melodijos žingsneliai?',
      'Abu žemyn',
      'Abu aukštyn',
      'Pirma aukštyn, tada žemyn',
    ],
    ['Which way do the first two steps go?', 'Both down', 'Both up', 'Up and then down'],
  ],
  [
    'wish',
    ['Kaip vadinamas motyvo kartojimas vis nuo kito aukščio?', 'Sekvencija', 'Pauzė', 'Akordas'],
    ['What is a pattern repeated at different pitches called?', 'A sequence', 'A rest', 'A chord'],
  ],
  [
    'lullaby',
    ['Kaip vadiname natas prieš pirmą stiprų takto dūžį?', 'Prieštaktis', 'Priedainis', 'Koda'],
    ['What are the notes before the first downbeat called?', 'A pickup', 'A refrain', 'A coda'],
  ],
  [
    'goose',
    ['Koks šios lietuvių liaudies dainos metras?', '3/4', '2/4', '5/4'],
    ['What is the metre of this Lithuanian folk song?', '3/4', '2/4', '5/4'],
  ],
  [
    'halls',
    ['Iš kur kilusi senoji šios dainos melodija?', 'Iš Velso', 'Iš Italijos', 'Iš Latvijos'],
    ['Where does the old tune of this carol come from?', 'Wales', 'Italy', 'Latvia'],
  ],
  [
    'gymnopedie',
    ['Kiek gimnopedijų fortepijonui parašė Sati?', '3', '1', '9'],
    ['How many Gymnopédies did Satie write for piano?', '3', '1', '9'],
  ],
  [
    'birthday',
    ['Per kokį intervalą pašoka trečios frazės melodija?', 'Oktavą', 'Terciją', 'Kvintą'],
    ['Which leap opens the third phrase?', 'An octave', 'A third', 'A fifth'],
  ],
  [
    'willow',
    ['Kiek dūžių čia gali tęstis viso takto nata?', '4', '2', '3'],
    ['How many beats does a note spanning a full bar last here?', '4', '2', '3'],
  ],
  [
    'tree',
    ['Ką išgirsi po vidurinės dainos dalies?', 'Vėl pradžią', 'Naują šokį', 'Tik tylą'],
    ['What comes back after the middle section?', 'The opening', 'A new dance', 'Only silence'],
  ],
  [
    'joycarol',
    ['Kokia gama prasideda ši giesmė?', 'Mažorine žemyn', 'Mažorine aukštyn', 'Minorine aukštyn'],
    ['Which scale opens this carol?', 'Descending major', 'Ascending major', 'Ascending minor'],
  ],
  [
    'chopin',
    [
      'Kas kinta už užsitęsusios melodijos natos?',
      'Kairės rankos akordai',
      'Fortepijono derinimas',
      'Taktų skaičius',
    ],
    ['What changes under a sustained melody note?', 'Left-hand chords', 'The tuning', 'The number of bars'],
  ],
]
