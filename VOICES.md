# Instrumentų pristatymai ir balsai

Pristatymų tekstai parašyti šiam žaidimui lietuvių ir anglų kalbomis. Juos, instrumentų šeimas ir trijų rodomų dalių pavadinimus rasite `src/instruments.ts`. Dalys išvardytos ta pačia tvarka kaip taškai modelyje. Instrumento numeris sieja tekstą, modelį, muzikos partiją ir balsą.

Žaidime naudojami 54 demonstraciniai sintetinės kalbos įrašai. Juos vietoje sugeneravo [eSpeak NG](https://github.com/espeak-ng/espeak-ng) 1.52.0 (Debian paketas 1.52.0+dfsg-5, GPL-3.0-or-later), naudojant įprastus `lt` ir `en-us` balsus su skirtingais aukščio ir tembro nustatymais. Įrašai apdoroti ir užkoduoti [FFmpeg](https://ffmpeg.org/) 7.1.5 su LAME. Žaidime platinami tik iš šių tekstų sugeneruoti MP3 failai. Sintezatoriaus, jo balso duomenų bazės ir koduotuvo kartu neplatiname. Balsai gali skambėti robotiškai, gali pasitaikyti tarimo ir kirčiavimo klaidų. Prieš viešą leidimą turinį bei tarimą turėtų patikrinti muzikos specialistas ir abiejų kalbų redaktoriai.

## Kaip atnaujinti įrašus

Naršyklė pasirinkus instrumentą užkrauna tik vieną failą iš `public/voices/lt/` arba `public/voices/en/`. Failo vardas yra instrumento numeris nuo `0.mp3` iki `26.mp3`. Žaidimui nereikia nei įdiegtų balsų, nei išorinės kalbos sintezės paslaugos.

Norėdami iš naujo sugeneruoti **visus** failus, projekto šakniniame aplanke naudokite Node.js 24, eSpeak NG ir FFmpeg su `libmp3lame`. Komanda perrašo ir rankiniu būdu pakeistus įrašus.

```sh
node src/content/voices.mjs
```

Balsų parinktys ir angliško tarimo pataisos yra tame pačiame scenarijuje. Pakartotinai generuojant balsus su kvėpavimo efektu, failų kontrolinės sumos gali skirtis. Jei reikia, nustatykite aplinkos kintamąjį `ESPEAK` į sintezatoriaus vykdomojo failo kelią.

Galima įrašyti gyvus atlikėjus ir pakeisti atitinkamus failus išlaikant jų vardus bei kelią. Derinkite įrašą su rodomu tekstu ir garsumu. Demonstraciniai failai yra vieno kanalo, 22,05 kHz, 48 kbit/s MP3, siekiamas garsumas –18 LUFS. Įrašas trunka apie 24–30 sekundžių. Prieš platinant naujus įrašus būtina turėti naudojimo teises ir užregistruoti šaltinį bei licenciją.
