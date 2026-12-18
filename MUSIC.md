# Muzika

## Įrašų klausymas

Mygtuku „Klausytis įrašo“ galima išgirsti dešimt atskirų atlikimų ir jų ištraukų. [Atlikėjai, šaltiniai ir licencijos](public/recordings/CREDITS.txt) pateikti prie MP3 failų. Devyni įrašai stereofoniniai, „Kankanas“ monofoninis. „Cukrinių slyvų fėjos šokio“ ir „Su gimimo diena“ įrašų šaltiniai nepatvirtina, ar šie du atlikimai įrašyti gyvai.

Kiekvieno įrašo trukmė ir 110 amplitudės reikšmių saugomos `src/music/waves.json`. Atkūrimą ir persukimą valdo naršyklės garso leistuvė. Perėjus prie kito kūrinio ar į sceną, jos atkūrimas sustoja.

## Interaktyvios aranžuotės

Dešimt instrumentinių aranžuočių sukurtos pagal istorinių kūrinių temas. Kiekvienas kūrinys turi šešias atskiras partijas. Natos, jų pradžia, trukmė, garsumas ir instrumentų vaidmenys aprašyti `src/music/scores.ts`. Tas pats natų laikas valdo koncertą, ritmo užduotis ir karaokės tekstą.

## Instrumentų įrašai

Žaidimas turi 27 instrumentų garso rinkinius, kuriuose yra 453 garso fragmentai. [Įrašų sąraše](public/music/CREDITS.txt) yra kiekvieno fragmento šaltinis, autoriai, licencija ir atlikti pakeitimai.

- „VSCO 2 Community Edition“ ir „Versilian Community Sample Library“ sudaro orkestro pagrindą.
- Bosinio klarneto įrašai yra iš Ajovos universiteto bibliotekos, saksofono – iš „Karoryfer“.
- Fortepijonui panaudoti Alexanderio Holmo „Salamander Grand Piano“ įrašai, atlikti „Yamaha C5“ instrumentu. Čelestai naudojama šešiolika „stamperadam“ įrašų iš „Sonatina Symphonic Orchestra“ bibliotekos. Aštuoni garsai įrašyti silpniau ir stipriau užgaunant metalines plokšteles.
- Eufonijos tembras yra apytikslis. Jis sukurtas iš tenorinio trombono įrašų pakoregavus aukštį, obertonų santykį ir vibrato.

## Garso atkūrimas

24 instrumentų garso rinkiniai išlaiko kairiojo ir dešiniojo kanalų skirtumus. Bosinis klarnetas, saksofonas ir eufonija naudoja vieno kanalo garsą. Skirtingo stiprumo įrašai parenkami ir derinami pagal kūrinio dinamiką. Švelnios pučiamųjų įstojimo ir styginių stryko variacijos kaskart atkuriamos vienodai. Įstojimas vėluoja iki 11 ms, kad kitos natos pradžia nepatektų į ankstesnę ritmo užduotį.

Aidas sukuriamas sąsūkos būdu naudojant Belgijoje Šv. Lauryno bažnyčioje dviem mikrofonais užfiksuotą impulsinę charakteristiką. Iš `public/music/hall.wav` pašalintas tiesioginis garsas. Koncerto pradžioje instrumentai derinasi naudodami savo įrašus. Pabaigoje suskamba „thaighaudio“ žiūrovų plojimų įrašas.

`src/music/sampler.ts` parenka artimiausio aukščio įrašą ir atsižvelgia į kiekvieno įrašo derinimą. Trumpoms natoms naudojami staccato ir spiccato įrašai, trumpoms kontraboso boso natoms – pizzicato. Pasikartojantys garsai, kur yra keli atlikimai, grojami pakaitomis. Ksilofono tembras priklauso nuo smūgio stiprumo. Ilgesnėse smuiko natose solisto garsas derinamas su smuikų grupės skambesiu.

Vienas `public/music/<id>.mp3` failas skirtas vienam instrumentui. Pradžioje yra 100 ms kalibravimo atkarpa, kurios žaidėjas negirdi. Toliau iš eilės sudėti 960 ms trumpų natų ir 2880 ms kitų garsų fragmentai pagal `src/music/bank.ts` nurodytą tvarką. Garsas paruoštas 48 kHz dažniu. Partijos iš anksto apskaičiuojamos atskirai, o `src/music.ts` sujungia jas į stereofoninį skambesį ir prideda salės aidą.

Ritmo režime pasirinkto instrumento partija atskiriama nuo akompanimento. Pataikius pasigirsta jos fragmentas iki kito taikinio. Praleidus taikinį naujas fragmentas nepaleidžiamas. Muzikos tempas nekinta.

## Karaokė ir baletas

Šešios karaokės dainos turi po du stereofoninius MP3 įrašus aplanke `public/karaoke/`. „Skamba varpeliai“ ir „Linksmų Kalėdų“ naudoja orkestro aranžuotes. Keturios papildomos aranžuotės aprašytos `src/music/christmas.ts`. Tai Franzo Xavero Gruberio „Tyli naktis“, valų melodija „Nos Galan“ („Puoškim salę“), vokiška „O Tannenbaum“ („O eglute“) ir „Antioch“ („Džiaugsmas žemei“). Lietuviški žodžiai pritaikyti šioms aranžuotėms. Abiejų kalbų skiemenų laiką nustato `src/carols.ts`.

Aplanke yra 12 įrašų. Pritarimo versijose nutildytos abi melodiją atliekančios partijos. Įrašų duomenų srautas yra 192 kb/s. Trijų varpelių pradžia ir abiejų versijų trukmė sutampa. Šokių studijos įrašas `public/fairy.mp3` yra tos pačios „Cukrinių slyvų fėjos šokio“ aranžuotės stereofoninė versija. Spektaklio laikas seka jos atkūrimą, todėl stabdant ir persukant muziką kartu keičiasi ir balerinų bei orkestro judesiai.

## Patikra

`npm test -- tests/music.test.ts` patikrina partitūras, MP3 fragmentų trukmę, garso sinchronizaciją, pauzę ir žaidėjo partijos atkūrimą. Vienetiniuose testuose garso dekoderį pakeičia žinomos formos signalas. Tikram skambesiui patikrinti paleiskite `npm run dev` ir naršyklėje atverkite koncertą arba pasirinkite instrumento solo pavyzdį.
