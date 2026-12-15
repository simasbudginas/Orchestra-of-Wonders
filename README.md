# Stebuklų orkestras · Orchestra of Wonders

Lietuviškas ir angliškas naršyklinis muzikos žaidimas. Skirtas kompiuteriui su pele ir klaviatūra. Žaidime yra 10 demonstracinių aranžuočių, po šešias atskirai valdomas partijas, 27 instrumentai ir 180 ritmo sekų. Visas turinys pasiekiamas iš karto.

## Kaip žaisti

Jei turi failą **Stebuklu-orkestras.html**, išsaugok jį kompiuteryje ir atidaryk šiuolaikinėje naršyklėje. Visi vaizdai, garsai, balsai ir programos kodas įtraukti į šį failą. Jei organizacijos naršyklė draudžia vietinius HTML failus, žaidimą galima paleisti iš projekto per HTTP.

- **Magiškasis orkestras.** Pasirink kūrinį ir spausk „Į sceną“. Prieš koncertą spustelėk muzikantą, kad išgirstum jo pasakojimą. Spausk „Pradėti koncertą“. Grojant spustelėk muzikantą arba rask jo instrumentą garso pulte apačioje. Išbandyk nutildymą ir „Solo“. Informacijos mygtukas sustabdo koncertą, kol vyksta pristatymas.
- **Kamera.** Viršuje pasirink sceną, dirigento žvilgsnį, vaizdą iš viršaus, laisvą kamerą arba kino režimą. Vilk pele, ratuku keisk atstumą. Jei „WebGL 2“ neveikia, muzikantus galima valdyti per 2D schemą.
- **Ritmo nuotykis.** Pasirink kūrinį, instrumentą ir sunkumą. Paspausk klavišą, kai nata pasieks liniją. Sujungtas natas grok kartu, ilgas laikyk iki galo. Treniruočių bandymas trunka 20 sekundžių ir neįrašomas į rekordus. Tarpas arba Esc pristabdo. Nustatymuose galima keisti klavišus ir kompensuoti garso vėlavimą.
- **Instrumentai.** Pasuk modelį pele arba rodyklėmis. Gali išklausyti pristatymą, pereiti prie solo arba išbandyti tembro, šeimos ir registro klausos užduotis.

| Sunkumas | Klavišai | Leistina paklaida | Praleidus natą |
| --- | --- | --- | --- |
| Lengvas | D F J | ±180 ms | Partija 250 ms skamba perpus tyliau |
| Vidutinis | D F J K | ±120 ms | Partija nutyla 500 ms |
| Sunkus | D F G J K | ±85 ms | Partija nutyla 800 ms |

Už labai tikslų pataikymą skiriama 100 taškų, už gerą – 70. Daugiklis didėja pasiekus 10, 25 ir 50 pataikymų seriją. Medalius lemia tikslumas be daugiklio. Bronza skiriama nuo 60 %, sidabras nuo 80 %, auksas nuo 95 %. Rekordai ir nustatymai saugomi naršyklėje per `localStorage`. Jie gali skirtis tarp failų, įrenginių ir domenų. Privatus naršymas ar naršyklės politika gali neleisti jų išsaugoti.

## Paleidimas iš projekto

Išbandyta su „Node.js“ 24. Aplanke su `package.json` vykdyk šias komandas.

```sh
npm ci
npm run dev
```

Atverk terminale nurodytą vietinį adresą. Nereikia prisijungimo, API raktų ar duomenų bazės. Žaidime nėra reklamos ar pirkimų.

| Komanda | Rezultatas |
| --- | --- |
| `npm test` | „Vitest“ testai |
| `npm run build` | „TypeScript“ patikra ir statinis leidimas kataloge `dist/` |
| `npm run preview` | Vietinė `dist/` leidimo peržiūra |
| `npm run portable` | Vienas savarankiškas failas `release/Stebuklu-orkestras.html` |

Žiniatinklio leidimui iškelk visą `dist/` turinį į svetainės šaknį. Vienam failui naudok `npm run portable`. Daugiafailis `dist/index.html` reikalauja HTTP serverio.

## Projekto sandara

- `src/main.tsx`, `Menu.tsx`, `Selection.tsx`, `Options.tsx` ir `save.ts` valdo ekranus, LT/EN sąsają, nustatymus ir vietinius rekordus.
- `src/Concert.tsx`, `Stage.tsx`, `stage/`, `models.ts` ir `models/` sukuria sceną, gyvūnus bei instrumentus naudodami „Three.js“. Procedūriniai modeliai turi judančias dalis, o grojimo judesius valdo partijų natų įvykiai.
- `src/instruments.ts`, `Learning.tsx` ir `Viewer.tsx` aprašo instrumentų šeimas, tekstus, apžiūrą ir klausos iššūkius. Skaičiai nuo 0 iki 26 sieja modelius, garso banką, pristatymus ir partijas.
- `src/music/scores.ts` saugo kūrinių, aranžuočių, tempų, pasaulių ir partijų aprašus. `src/music/bank.ts` ir `sampler.ts` aprašo garso pavyzdžius, sintezę ir partijų generavimą. `src/music.ts` parengia vienodo ilgio 32 kHz monofoninius buferius, atskirus stiprintuvus, panoramą ir bendrą „Web Audio“ laikrodį. Naudojama 30 ms garsumo perėjimo trukmė.
- `src/rhythm.ts` kuria ritmo sekas iš tikslių partijų natų pradžių, vertina pataikymus ir medalius. `RhythmGame.tsx` piešia perspektyvinę trasą per „Canvas 2D“. Pakeitus natų išdėstymo logiką padidink `chartVersion`, kad rekordai liktų atskirti.
- `public/` saugo paveikslus, miniatiūras ir MP3. `scripts/portable.mjs` įterpia resursus į vieną HTML dokumentą.

## Patikra

Praėjo 24 automatiniai testai. Tikrinami visų 180 sekų laikai ir įveikiamumas, akordai, laikomos natos, taškai, klaidų poveikis garsui, 20 partijos perjungimų, pauzė ir bendras partijų startas. Taip pat tikrinami balso failai, modelių geometrija, instrumentų dalių žymos ir rekordų atskyrimas.

„Chromium“ naršyklėje tikrinti 3D ir atsarginis 2D režimai, paleidimas po garso įkėlimo klaidos, nutildymas, „Solo“, pristatymo pauzė, tęsimas, koncerto pabaiga, pakartojimas, kalbos perjungimas ir įrašytų duomenų atkūrimas. Vieno failo turinys išbandytas pateikiant HTML naršyklei ir blokuojant išorinius išteklius. Tiesioginį vietinių failų atidarymą bandomojoje aplinkoje draudžia naršyklės politika. Automatizuotas sunkus „Pavasario“ smuiko bandymas surinko 43 000 taškų, 128 iš eilės ir 100 % tikslumą. Tai programinis laiko patikrinimas. Žaidimo sudėtingumą dar verta išbandyti su žmonėmis.

## Demonstracinio leidimo ribos

Garsas sukurtas iš „VSCO 2 Community Edition“ instrumentų pavyzdžių ir sintezės. Kūrinių fragmentai peraranžuoti žaidimui. Balsai sintetiniai. Galutiniam leidimui reikėtų profesionaliai įrašytų partijų ir balsų, muzikos specialisto peržiūros, teisių patikros platinimo teritorijose bei bandymų fiziniuose įrenginiuose su skirtingomis naršyklėmis. 60 FPS ir konkreti garso išvesties delsa negarantuojami.

Norint pakeisti garso pavyzdžius, atnaujink atitinkamo instrumento failą `public/music/`, derinimo aukščius `src/music/bank.ts` ir šaltinių aprašą. MP3 rinkiniuose yra 100 ms kalibravimo pradžia su žyme ties 50 ms ir 2,6 s lizdai. Studijinėms partijoms `audio.prepare` vietoje `renderPart` naudok vienodo ilgio dekoduotus buferius, patikrink kiekvieno pradžios poslinkį ir atnaujink natų laikus. Pakeitęs turinį pakartok testus ir sukurk abu leidimus.

Žr. [teisių aprašą](licenses.json), [garso šaltinius](public/music/CREDITS.txt), [balsų keitimo instrukcijas](VOICES.md) ir [bibliotekų licencijas](public/NOTICES.txt).
