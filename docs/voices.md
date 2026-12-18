# Įgarsintos istorijos ir pirmieji žingsniai

Šešios Pelėdos bibliotekos istorijos ir dešimt trumpų žaidimo paaiškinimų turi po lietuvišką ir anglišką įrašą. Visi 32 MP3 failai saugomi `public/stories/`. Klausytis galima ir be interneto. Įrašai sukurti iš anksto. Žaidėjas gali klausytis neįjungdamas mikrofono.

## Ką girdi žaidėjas

- Istorijoje pasakotoja pristato tris scenas. Po jų skamba šešių sekundžių muzikinis pavyzdys. Pasakotoja palaukia, kol muzika nutils, ir užduoda klausimą.
- Kiekvieną pasakojimą ir jo pavyzdį sudėjome į vieną stereofoninį 48 kHz MP3 failą. Visų scenų laiką skaičiuojame pagal tą patį garso takelį. Telefone nereikia atskirai paleisti muzikos viduryje istorijos.
- Trumpi paaiškinimai įrašyti kaip vieno kanalo 24 kHz MP3 failai. Jų duomenų srautas yra 80 kb/s.

## Šaltiniai ir teisės

**Abu balsai sintetiniai.** Lietuviškai kalba „Reginutė“ (`lt_LT-reginute1-medium`, 1.0.0, © 2026 Robertas Tarasevičius, CC BY 4.0). Balsas išmokytas naudojant LIEPA garsyną. Kirčiavimui naudojamas „Piper“ lietuvių kalbos modulis, LIEPA anotacijos bei Arūno Smaliuko žodynas. Atskirai patikslintas kai kurių vardų ir žodžių kirčiavimas. Angliškai kalba „Kokoro-82M“ (1.0, „hexgrad“, `af_heart`, Apache 2.0) per „sherpa-onnx“. Gali pasitaikyti netikslaus tarimo, ypač tariant asmenvardžius. [Išsamūs autorių duomenys, modelių nuorodos ir licencijos](../public/voices/CREDITS.txt).

Muzika sukurta pagal žaidimo aranžuotes. Skamba Vivaldžio „Pavasaris“, Mocarto „Mažoji nakties muzika“, Bethoveno „Odė džiaugsmui“, Rosinio „Viliamo Telio“ uvertiūros finalas, Grigo „Kalnų karaliaus oloje“ ir Čaikovskio „Cukrinių slyvų fėjos šokis“. Grigo melodiją šiek tiek pagreitiname ir sustipriname, kad per kelias sekundes būtų girdėti laipsniškas tempo ir garsumo pokytis. [Instrumentų įrašų autoriai, pakeitimai ir licencijos](../public/music/CREDITS.txt).

## Kaip atnaujinti įrašus

Pasakojimų tekstai laikomi [tales.json](../src/places/tales.json), o trumpi paaiškinimai – [prompts.json](../src/content/prompts.json). Kiekvienoje poroje pirmas tekstas lietuviškas, antras angliškas. Istorijai reikia keturių porų. Paskutinėje pateikiamas klausimas.

Paruoškite „Python“ aplinką ir modelių katalogą pagal [balsų parengimo instrukciją](../VOICES.md). Muzikos ištraukoms reikia „Node.js“, „Playwright“, „Chromium“ ir „FFmpeg“ su „libmp3lame“. Šias komandas vykdykite iš projekto šakninio katalogo.

```sh
CHROMIUM_PATH=/usr/bin/chromium node scripts/render-tales.mjs /tmp/istraukos
/tmp/orkestras-tts/bin/python src/content/render_stories.py /tmp/balsai --excerpts /tmp/istraukos
```

Pridėję `--ids spring garden` prie antros komandos atnaujinsite tik „Pavasario“ istoriją ir Natų sodo paaiškinimą abiem kalbomis. Prieš dalindamiesi perklausykite įrašus ir patikrinkite tarimą.

Kiekvieną sakinį įgarsiname atskirai, tarp sakinių paliekame pauzes. „FFmpeg“ filtrais sumažiname žemųjų dažnių triukšmą, paryškiname priebalsius ir suvienodiname garsumą. Scenų žymos sugeneruojamos į [narration.ts](../src/places/narration.ts). Kiekvienos istorijos abiem kalboms iš eilės pateikiamos trijų scenų pradžios, muzikos pradžia, klausimo pradžia ir įrašo pabaiga sekundėmis.
