# Stebuklų orkestras · Orchestra of Wonders

Lietuviškas ir angliškas naršyklinis muzikos žaidimas. Vienuolika vietų jungia interaktyvus žemėlapis. Žaidimą galima tyrinėti pele ar lietimu. Ritmo užduotims ir šeimos duetui patogiausia naudoti klaviatūrą. Žaidime yra 10 orkestrinių aranžuočių, po šešias atskirai valdomas partijas, 27 instrumentai ir 180 ritmo sekų. Šešias kalėdines dainas galima dainuoti abiem kalbomis. Šokių studijoje trys pelytės atlieka baletą ir kviečia susipažinti su devyniais judesiais. Natų akademijoje šešios veiklos padeda susieti garsus, klavišus ir natų rašybą. Visas pamokas galima rinktis iš karto.

## Aštuntoji versija

**[Atsisiųsti žaidimą (ZIP, 100 MB)](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/zaidimas-8/Stebuklu-orkestras-8.zip?raw=true)** · [Žaidimo specifikacija ir patikros planas](docs/ZAIDIMAS-8.md) · [Pasakojimų įgarsinimas](docs/voices.md)

- Paliesk „Mano profilis“, pasirink gyvūnėlį ir išsaugok. Vardo rašyti nebūtina. Pradėti galima ir iš karto.
- „Mano kelias“ veda nuo septynių skambančių gėlių iki koncerto. Spausk „Paaiškink“, jei nori išgirsti, ką veikti. Palietęs „Mano kelias“ matysi visus aštuonis žingsnius.
- Skiltyje „Vienam“ rinkis „Žaisk“, „Mokykis“, „Kurk“ arba „Scena“. Skiltyje „Su šeima“ susėskite prie vieno įrenginio. Galite kartu groti, dainuoti, kurti arba žaisti paeiliui.
- „Ritmo aide“ išsirink vieną iš keturių instrumentų porų. Pasiklausyk ir užpildyk 4 arba 8 langelius. Norėdamas didesnio iššūkio sukeisk garsus arba atkurk ritmą nuo galo. Užuominą gali įjungti pats.
- „Atspėk kūrinį“ siūlo 25 melodijas. Mažajame koncerte ir šeimos duete yra po 14 kūrinių. „Istorijose“ galima išgirsti šešis pasakojimus su animacija ir muzika lietuviškai arba angliškai.

### Žaidimas telefonu

Interneto versijoje garsai ir vaizdai įkeliami pagal poreikį. Paruošti failai yra [gh-pages šakoje](https://github.com/simasbudginas/Orchestra-of-Wonders/tree/gh-pages). Šaka pati svetainės neįjungia.

Jei norite skelbti žaidimą ir paskyros planas leidžia naudoti „Pages“ privačioje saugykloje, savininkas gali atverti [Settings → Pages](https://github.com/simasbudginas/Orchestra-of-Wonders/settings/pages). Prieš įjungdami patikrinkite matomumą ir turinio licencijas. „Pages“ svetainė gali būti vieša net tada, kai saugykla privati.

1. Skiltyje „Build and deployment“ rinkitės „Deploy from a branch“.
2. Nurodykite šaką `gh-pages`, aplanką `/ (root)` ir išsaugokite.
3. Pasibaigus diegimui telefone atverkite nuorodą „Visit site“. Jei naršyklė leidžia, įtraukite nuorodą į pagrindinį ekraną.

Atnaujinant svetainę reikia perkelti naują `npm run build` sukurto `dist/` turinį į šakos šaknį. Palikite `.nojekyll` failą. Norint žaisti be interneto kompiuteryje, vieną HTML failą paruošia `npm run portable`.

### Ankstesnė septintoji versija

- [7 versijos žaidimas](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/zaidimas-7/Stebuklu-orkestras-7.zip?raw=true)
- [Atskira kalėdinė karaokė](https://github.com/simasbudginas/Orchestra-of-Wonders/blob/karaoke-7/Kaledine-karaoke-7.zip?raw=true)

### Ankstesnė šeštoji versija

- [Visas žaidimas (ZIP, 82 MB)](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-6.zip)
- [Tik Kompozitoriaus studija (ZIP, 15 MB)](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/kompozitoriaus-studija-6.zip)
- [Tik Natų akademija (ZIP, 15 MB)](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/natu-akademija-6.zip)

Prisijunk prie „GitHub“ paskyros, turinčios prieigą prie šios privačios saugyklos. Išskleisk pasirinktą ZIP archyvą ir naršyklėje atidaryk jame esantį HTML failą. Visi trys leidimai veikia be interneto.

### Ankstesnė penktoji versija

- [Visas „Stebuklų orkestras“ su Natų akademija (ZIP, 78 MB)](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/zaidimas-5.zip)
- [Tik „Natų akademija“ (ZIP, 15 MB)](https://github.com/simasbudginas/Orchestra-of-Wonders/archive/refs/tags/natu-akademija-5.zip)

## Kaip žaisti

Jei turi vieno failo leidimą **Stebuklu-orkestras-8.html**, išsaugok jį kompiuteryje ir atidaryk šiuolaikinėje naršyklėje. Visi vaizdai, garsai, balsai ir programos kodas įtraukti į šį failą. Jei organizacijos naršyklė draudžia vietinius HTML failus, žaidimą galima paleisti iš projekto per HTTP.

### Muzikos pasaulis

Pradžios ekrane spausk „Žemėlapis“ ir pasirink pastatą. Telefone brauk į šonus arba spausk „Visos vietos“. Čia rasi ir klasikinį meniu. Viršuje galima pasirinkti metų laiką, orą ir dieną arba naktį. Režimas „Pagal laikrodį“ rodo naktį nuo 20 iki 6 valandos pagal įrenginio laiką.

- **Muzikantai.** Spausk portretą viršuje ir susikurk profilį. Kiekvienas muzikantas turi savo žvaigždutes, namus, kūrinius, rekordus ir Natų akademijos pažangą. Jei žaidei ankstesnę versiją tuo pačiu adresu toje pačioje naršyklėje, ankstesnė pažanga priskiriama pirmajam muzikantui. Skirtingų atsisiųstų HTML failų duomenys gali būti saugomi atskirai.
- **Paslėptos natos.** Surink septynias auksines natas. Už kiekvieną pirmą kartą gausi žvaigždutę. Mygtukas „Paslėptos natos“ parodys užuominą, o surinkus visas natas atvers slaptą melodiją. Stebėk šviečiančius klavišus ir pamėgink ją pakartoti. Spausk „Keisti melodiją studijoje“, jei nori sukurti savo versiją arba atsisiųsti natas.
- **Dienos užduotys.** Už visas tris tos dienos užduotis gausi tris papildomas žvaigždutes. Jas galima įveikti ir kartojant pažįstamas veiklas. Įprastos žvaigždutės už tą patį pasiekimą skiriamos tik kartą, o pagerinus rezultatą pridedamas skirtumas.
- **Muzikanto namai.** Vilk daiktus po kambarį, keisk jų dydį, apversk ir išbandyk instrumentus. Žvaigždutės atrakina baldus, gyvūnėlius ir aprangą. Surinkus 12 žvaigždučių galima pasistatyti arfą, o surinkus 30 – taurę. Žvaigždutės neišleidžiamos. Per „Mano muziką“ atverk savo kūrinius.
- **Kompozitoriaus studija.** Grok ekrane arba klavišais A, S, D, F, G, H, J, K. Gali išbandyti „Pavyzdį“. Sukurk iki trijų partijų po 16 taktų, rinkis iš devynių instrumentų ir keturių nuotaikų. Redaguok natas penklinėje, tempą, dinamiką, tonaciją ir akordus. Automatiškai sukurti pritarimą gali arfa ir violončelė. Išsaugok kūrinį bibliotekoje arba atsisiųsk WAV įrašą, MIDI failą ar PDF natas.
- **Šeimos žaidimai.** Prie vieno įrenginio gali žaisti 2–4 žmonės. Kiekvienam parink profilį arba svečio vietą ir sunkumą. Tik profiliai išsaugo žvaigždutes. Rinkis „Melodijų dvikovą“, „Ritmo mūšį“, „Šeimos duetą“, „Atspėk kūrinį“, „Šeimos karaokę“, „Muzikinį telefoną“ arba „Surask klaidą“.
- **Pelėdos biblioteka.** Šešiuose puslapiuose rasi pasakojimus apie kompozitorius, klausymo užduotis ir muzikos įrašus. Pasitikrink žinias viktorinoje.
- **Lapino dirbtuvės.** Pasirink vieną iš keturių užsakymų. Palygink trijų stygų skambesį, įverk tinkamą ir sureguliuok išsiderinusias stygas. Trumpindamas stygą garsą aukštini, ilgindamas žemini. Pagrok melodiją liesdamas stygas arba klavišais A, S, D ir F. Baigęs išgirsi visą kūrinį su pritarimu.
- **Mėnulio ežeras.** Nuplukdyk kiškį iki mėnulio. „Srovėje“ atpažink, ar antras garsas aukštesnis, ar žemesnis už pirmąjį. „Aide“ jie gali būti ir vienodi. „Bangose“ pasirink trijų natų melodijos kryptį. Keturi teisingi atsakymai įžiebia keturias žvaigždes. Rekordui skaičiuojami atsakymai iš pirmo karto be pagalbos. „Poilsio“ skiltyje rasi tris kūrinius, bangų garsą ir miego laikmatį.

### Šeimos koncertas

- **Ritmo mūšis.** Pasirinkite 1, 3, 5 ar 10 ratų arba ∞. Pirmas žaidėjas sukuria ritmą langeliuose arba po įskaičiavimo muša jį klavišais A ir D. Kitas atidžiai klausosi, atkartoja ir tuomet gali pakeisti ritmą bei perduoti jį toliau. Už tikslų dūžį kitu būgnu skiriama pusė taškų. Ratui pasibaigus galima perklausyti visų sukurtus ritmus. Kiekvieną ratą visi po kartą kuria ir atkartoja.
- **Šeimos duetas.** Pasirinkite vieną iš 14 melodijų. Režimas „Neskubant“ palaukia, kol visi pagros savo natas. Režime „Pagal tempą“ pasirinkite greitį ir žaiskite su metronomu. Keiskitės partijomis ir perklausykite savo atlikimą. Galite groti liečiamaisiais klavišais arba atskiromis klaviatūros eilėmis.
- **Šeimos karaokė.** Pasirinkite dainą ir dainuokite paeiliui arba poromis. Virš eilutės matysite, kieno eilė dainuoti, o apačioje – kas dainuos toliau. Užbaigus dainą kiekvienas gauna 200 taškų.

### Koncertai, ritmas, dainos ir šokiai

- **Klausytis įrašo.** Skiltyje „Magiškasis orkestras“ pasirink vieną iš dešimties kūrinių ir spausk „Klausytis įrašo“. Šalia mygtuko matysi atlikėją arba įrašo šaltinį. Spausk garso bangą, kad pereitum į kitą įrašo vietą. Įrašas ir žaidimo aranžuotė gali skirtis trukme, atlikėjais ir tempu.
- **Magiškasis orkestras.** Pasirink kūrinį ir spausk „Į sceną“. Prieš koncertą spustelėk muzikantą, kad išgirstum jo pasakojimą. Spausk „Pradėti koncertą“. Grojant spustelėk muzikantą arba rask jo instrumentą garso pulte apačioje. Išbandyk nutildymą ir „Solo“. Informacijos mygtukas sustabdo koncertą, kol vyksta pristatymas.
- **Kamera.** Viršuje pasirink sceną, dirigento žvilgsnį, vaizdą iš viršaus, laisvą kamerą arba kino režimą. Vilk pele, ratuku keisk atstumą. Jei „WebGL 2“ neveikia, muzikantus galima valdyti per 2D schemą.
- **Ritmo nuotykis.** Pasirink kūrinį, instrumentą ir sunkumą. Paspausk klavišą, kai nata pasieks liniją. Tik pataikęs išgirsi savo partiją. Praleidus natą orkestras groja toliau, o tavo instrumentas tyli iki kito pataikymo. Natos artėja vis greičiau, į užduotį įtraukiama daugiau kūrinio natų, bet muzikos tempas nekinta. Sujungtas natas grok kartu, ilgas laikyk iki galo. Treniruočių bandymas trunka 20 sekundžių ir neįrašomas į rekordus. Tarpas arba Esc pristabdo. Nustatymuose galima keisti klavišus ir kompensuoti garso vėlavimą.
- **Kalėdinė karaokė.** Rinkis „Skamba varpeliai“, „Linksmų Kalėdų“, „Tyli naktis“, „Puoškim salę“, „O eglute“ arba „Džiaugsmas žemei“. LT ir EN mygtukais gali pakeisti dainos kalbą net viduryje posmo. Spausk „Dainuoti“ ir sek auksu paryškintus skiemenis. Išjungęs „Melodiją“ girdėsi tik pritarimą. Rodyklėmis pereik prie kitos ar ankstesnės eilutės. Vėžliuko mygtukas sulėtina dainą iki 80 % pradinio tempo nepakeisdamas garso aukščio. Rodyklės su vienetu kartoja esamą eilutę. Mikrofono nereikia, balsas neįrašomas ir nevertinamas.
- **Šokių studija.** Spausk „Pradėti baletą“. Trijų pelyčių šokį lydi šešių instrumentų orkestras, grojantis Piotro Čaikovskio „Cukrinių slyvų fėjos šokį“. Rodyklėmis pereik prie kito judesio. Spausk „Mokytis judesio“, kad iš arčiau pamatytum, kaip jį atlieka pagrindinė balerina. Grįžus į „Spektaklį“ muzika tęsis nuo tos pačios vietos.
- **Judesiai ir spėlionė.** Pasirink vieną iš devynių judesių. Pelytė jį kartos be muzikos. Šalia prancūziško pavadinimo perskaitysi paaiškinimą lietuviškai arba angliškai. Gali sulėtinti judesį perpus, stebėti iš šono ir slankikliu pasirinkti konkrečią pozą. Spėlionėje rinkis vieną iš trijų pavadinimų. Pabaigoje matysi, kiek judesių atpažinai iš pirmo karto.
- **Instrumentai.** Pasuk modelį pele arba rodyklėmis. Klausydamasis pristatymo sek paryškintą sakinį, kartok jį arba keisk balso greitį. Gali pereiti prie solo arba išbandyti tembro, šeimos ir registro klausos užduotis.

## Natų akademija

Žemėlapyje spausk „Natų akademija“ arba atidaryk atskirą failą `Natu-akademija.html`. Abiem atvejais pamokos ir instrumentų įrašai vienodi.

1. **Natų sodas.** Paliesk gėlytę, išgirsk natą ir jos pavadinimą. Sek pažymėtą natą penklinėje ir klavišą. Vėliau išjunk balsą, užrašus ar spalvas. Nuo DO iki SI grok klavišais A, S, D, F, G, H, J.
2. **Kas skamba?** Iš pradžių atskirk DO ir SOL. Garsą gali pakartoti arba palyginti su DO. Suklydus išgirsi savo pasirinktą ir ieškomą natą. Vėliau išbandyk visą gamą, skirtingus instrumentus bei dvi oktavas.
3. **Pelytės fortepijonas.** Rask natą pagal jos vietą penklinėje. Išbandyk diezus, bemolius ir boso raktą. Užuomina parodo ir natą, ir atitinkamą klavišą.
4. **Pagauk natą.** Sugrok natą, kol drugelis nepasiekė krašto. Kylant lygiui laikas trumpėja. Mygtukas „Be laiko ribos“ leidžia treniruotis neskubant.
5. **Muzikinė atmintis.** Pakartok tris melodijas. Pradėk nuo dviejų garsų, paskutiniame lygyje atkartok ir ritmą.
6. **Mažasis koncertas.** Pasirink vieną iš 14 kūrinių. Režimu „Mokausi“ orkestras tavęs palauks. Režimu „Koncertas“ pritariama tolygiai, o melodiją girdi tik pataikęs. Lietuviškos melodijos „Du gaideliai“ ir „Keturinė polka“ pateiktos supaprastintomis mokomosiomis aranžuotėmis.

Mikrofoną galima pasirinkti pelytės pamokoje. „Dainuoju“ priima tą pačią natą bet kurioje oktavoje, „Groju“ tikrina ir oktavą. Įjunk tik davęs naršyklei leidimą ir išlaikyk vieną stabilų garsą. Žaidimas analizuoja garsą įrenginyje, jo nesaugo ir nesiunčia. Mikrofonas išsijungia atpažinus natą, užvėrus užduotį arba praėjus minutei. Kai naršyklė neleidžia naudoti mikrofono, grok ekrane arba klaviatūra.

Skiltyje „Pažanga“ matysi, kaip dažnai pavyko atsakyti iš pirmo karto. Klausos ir skaitymo pratimuose sunkesnės natos parenkamos dažniau. Žvaigždutės skaičiuojamos už geriausią kiekvieno lygio ir kūrinio rezultatą. Jos atrakina arfą, fleitą bei čelestą sode, pelytės aprangą ir fonus. Naršyklė pažangą saugo vietoje. Atskirame faile ir visame žaidime pažanga gali skirtis.

## Ritmo nuotykio valdymas

| Sunkumas | Klavišai | Leistina paklaida | Užduotys |
| --- | --- | --- | --- |
| Lengvas | A S D | ±180 ms | Po vieną natą |
| Vidutinis | A S D F | ±120 ms | Dviejų natų akordai ir ilgos natos |
| Sunkus | A S D F G | ±85 ms | Iki trijų natų akordai ir ilgos natos |

Ankstesni numatytieji deriniai atnaujinami automatiškai. Žaidėjo pakeisti deriniai išsaugomi.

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
| `npm run portable -- --karaoke` | Šešios dainos, žodžiai ir pritarimai faile `release/Kaledine-karaoke.html` |
| `npm run portable -- --composer` | Tik studija su instrumentais faile `release/Kompozitoriaus-studija.html` |
| `npm run portable -- --academy` | Tik akademija su įrašais ir vaizdais faile `release/Natu-akademija.html` |

Žiniatinklio leidimui iškelk visą `dist/` turinį į vieną svetainės katalogą išlaikydamas aplankų struktūrą. Vienam failui naudok `npm run portable`. Daugiafailis `dist/index.html` reikalauja HTTP serverio.

## Projekto sandara

- `src/main.tsx`, `Menu.tsx`, `Selection.tsx`, `Options.tsx` ir `save.ts` valdo ekranus, LT/EN sąsają, nustatymus ir vietinius rekordus.
- `src/village/` valdo žemėlapį, profilius, dienos užduotis ir žvaigždutes. `src/cottage/` saugo kiekvieno kambario išdėstymą.
- `src/composer/` saugo kūrinius bei juodraščius, atkuria aranžuotes ir ruošia WAV, MIDI ir PDF failus.
- `src/family/` apima septynis šeimos žaidimus ir keturis vieno žaidėjo variantus, o `src/places/` apima biblioteką, dirbtuves ir ežerą.
- `src/academy/` apima pamokas, interaktyvų fortepijoną, penklinę, garso aukščio nustatymą, mokomąsias partitūras ir pažangą.
- `src/Concert.tsx`, `Stage.tsx`, `stage/`, `models.ts` ir `models/` sukuria sceną, gyvūnus bei instrumentus naudodami „Three.js“. Procedūriniai modeliai turi judančias dalis, o grojimo judesius valdo partijų natų įvykiai.
- `src/instruments.ts`, `Learning.tsx` ir `Viewer.tsx` aprašo instrumentų šeimas, tekstus, apžiūrą ir klausos iššūkius. Skaičiai nuo 0 iki 26 sieja modelius, garso banką, pristatymus ir partijas.
- `src/music/scores.ts` saugo kūrinių, aranžuočių, tempų, pasaulių ir partijų aprašus. `src/music/bank.ts` ir `sampler.ts` aprašo įrašytus instrumentų garsus, artikuliaciją ir partijų generavimą. `src/music.ts` parengia vienodo ilgio 48 kHz garso buferius ir išlaiko stereo įrašų kanalus. Atskiras partijas valdo stiprintuvai, panoramos mazgai ir bendras „Web Audio“ laikrodis. Ritmo režime paleidžiamos penkios pritarimo partijos. Pataikymas paleidžia pasirinktos partijos atkarpą iki kitos užduoties.
- `src/rhythm.ts` kuria ritmo sekas iš tikslių partijų natų pradžių, vertina pataikymus ir medalius. `RhythmGame.tsx` piešia perspektyvinę trasą per „Canvas 2D“. Pakeitus natų išdėstymo logiką padidink `chartVersion`, kad rekordai liktų atskirti.
- `src/carols.ts` susieja skiemenis su melodijos natų pradžiomis. `src/Karaoke.tsx` sinchronizuoja tekstą su MP3 atkūrimo laiku. Aplanke `public/karaoke/` kiekvienai dainai yra įrašai su melodija ir vien su pritarimu. Abu prasideda trimis varpelių dūžiais. Keturių papildomų dainų aranžuotės saugomos `src/music/christmas.ts`. Jei pakeisi aranžuotę, įrašus atnaujinsi su `node scripts/render-carols.mjs`. Ši komanda taip pat atkuria baleto garso takelį. Šiam kūrimo žingsniui reikia „Playwright“, „Chromium“ ir „FFmpeg“ su „libmp3lame“.
- `src/Studio.tsx` valdo spektaklį, pamokas ir spėlionę. `src/ballet/score.ts` priskiria judesius 16 muzikos frazių po aštuonis skaičius. `src/ballet/motion.ts` apskaičiuoja pozas, o `mouse.ts` ir `render.ts` piešia sceną. Kai įrenginyje neveikia „WebGL 2“, `canvas.ts` naudoja tas pačias pozas 2D vaizdui.
- `src/Recording.tsx` rodo atskiro atlikimo įrašą ir jo garsumo grafiką pagal `src/music/waves.json`. Garso failai ir licencijos yra `public/recordings/`. Žaidimo aranžuotes ir jų garso šaltinius aprašo [MUSIC.md](MUSIC.md).
- `src/useTrack.ts` pasirūpina garso takelio persukimu ir tuomet, kai žiniatinklio serveris nepalaiko dalinių užklausų.
- `public/` saugo paveikslus, miniatiūras ir MP3. `scripts/portable.mjs` įterpia resursus į vieną HTML dokumentą.

## Patikra

Testai tikrina visų 180 sekų laikus, akordus, laikomas natas, taškus, klavišų derinių perkėlimą, atskirą grojamos partijos paleidimą, bendrą partijų laikrodį, abiejų kalbų karaokės skiemenis, balsų laiko žymas, baleto judesių tęstinumą, galūnių ilgius, pėdų sąlytį su grindimis, modelių geometriją ir rekordų atskyrimą.

Testai taip pat tikrina profilių pažangą ir dienos premijas, namų daiktų atrakinimą, kūrinių harmoniją ir išsaugojimą, failų formatus, šeimos žaidimų taškus bei dirbtuvių ir bibliotekos užduotis.

Vieno failo leidimas bandomas „Chromium“ naršyklėje užblokavus išorinius išteklius. Rezultatai priklauso nuo įrenginio, ypač naudojant „Bluetooth“ ausines. Ritmo nustatymuose galima pakoreguoti delsą.

## Garso šaltiniai ir ribos

Scenos muziką žaidimas atkuria pagal savo aranžuotes iš instrumentų garso pavyzdžių. Naudojami „VSCO 2 CE“, „VCSL“, „Salamander Grand Piano“, „Karoryfer“, „stamperadam“ akustinės čelestos ir Ajovos universiteto bibliotekų garsai. Eufonijos tembras modeliuotas iš tenoro trombono įrašų. Lietuviškus tekstus skaito „Reginutė“, angliškus – „Kokoro“. Abu balsai sintetiniai, tarimas gali būti netikslus. Lietuviški dainų žodžiai pritaikyti šioms aranžuotėms. Prieš viešą platinimą patikrink turinio naudojimo sąlygas savo šalyje.

Žr. [teisių aprašą](licenses.json), [muzikos šaltinius](public/music/CREDITS.txt), [atlikėjų įrašų šaltinius](public/recordings/CREDITS.txt), [balsų šaltinius](public/voices/CREDITS.txt), [balsų keitimo instrukcijas](VOICES.md) ir [bibliotekų licencijas](public/NOTICES.txt).
