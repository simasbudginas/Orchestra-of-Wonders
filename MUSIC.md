# Muzika

Dešimt instrumentinių aranžuočių sukurtos pagal istorinių kūrinių temas. Kiekvienas kūrinys turi šešias atskiras partijas. Natos, jų pradžia, trukmė, garsumas ir instrumentų vaidmenys aprašyti `src/music/scores.ts`. Tas pats natų laikas valdo koncertą, ritmo užduotis ir karaokės tekstą.

## Instrumentų įrašai

Žaidimas turi 27 instrumentų garso rinkinius, kuriuose yra 368 garso fragmentai. [Įrašų sąraše](public/music/CREDITS.txt) yra kiekvieno fragmento šaltinis, autoriai, licencija ir atlikti pakeitimai.

- „VSCO 2 Community Edition“ ir „Versilian Community Sample Library“ sudaro orkestro pagrindą.
- Bosinio klarneto įrašai yra iš Ajovos universiteto bibliotekos, saksofono – iš „Karoryfer“.
- Fortepijonui panaudoti Alexanderio Holmo „Salamander Grand Piano“ įrašai, atlikti „Yamaha C5“ instrumentu. Čelesta skamba pagal „FluidR3 GM“ garso banką.
- Eufonijos tembras yra apytikslis. Jis sukurtas iš tenorinio trombono įrašų pakoregavus aukštį, obertonų santykį ir vibrato.

## Garso atkūrimas

`src/music/sampler.ts` parenka artimiausio aukščio įrašą ir atsižvelgia į kiekvieno įrašo derinimą. Trumpoms natoms naudojami staccato ir spiccato įrašai, trumpoms kontraboso boso natoms – pizzicato. Pasikartojantys garsai, kur yra keli atlikimai, grojami pakaitomis. Ksilofono tembras priklauso nuo smūgio stiprumo. Ilgesnėse smuiko natose solisto garsas derinamas su smuikų grupės skambesiu.

Vienas `public/music/<id>.mp3` failas skirtas vienam instrumentui. Pradžioje yra 100 ms kalibravimo atkarpa, kurios žaidėjas negirdi. Toliau iš eilės sudėti 960 ms trumpų natų ir 2880 ms kitų garsų fragmentai pagal `src/music/bank.ts` nurodytą tvarką. Garsas paruoštas 48 kHz dažniu. Partijos iš anksto apskaičiuojamos atskirai, o `src/music.ts` sujungia jas į stereofoninį skambesį ir prideda salės aidą.

Ritmo režime pasirinkto instrumento partija atskiriama nuo akompanimento. Pataikius pasigirsta jos fragmentas iki kito taikinio. Praleidus taikinį naujas fragmentas nepaleidžiamas. Muzikos tempas nekinta.

## Karaokė ir baletas

`public/karaoke/` saugomi keturi iš šių partijų sukurti stereofoniniai MP3 įrašai. Pritarimo versijose nutildytos abi melodiją atliekančios partijos. Trijų varpelių pradžia ir abiejų versijų trukmė sutampa. Šokių studijos įrašas `public/fairy.mp3` yra tos pačios „Cukrinių slyvų fėjos šokio“ aranžuotės stereofoninė versija. Spektaklio laikas seka jos atkūrimą, todėl stabdant ir persukant muziką kartu keičiasi ir balerinų bei orkestro judesiai.

## Patikra

`npm test -- tests/music.test.ts` patikrina partitūras, MP3 fragmentų trukmę, garso sinchronizaciją, pauzę ir žaidėjo partijos atkūrimą. Vienetiniuose testuose garso dekoderį pakeičia žinomos formos signalas. Tikram skambesiui patikrinti paleiskite `npm run dev` ir naršyklėje atverkite koncertą arba pasirinkite instrumento solo pavyzdį.
