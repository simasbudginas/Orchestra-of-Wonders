# Instrumentų pristatymai ir balsai

Žaidime yra 27 lietuviški ir 27 angliški instrumentų pristatymai. Tekstus rasite `src/instruments.ts`. Lietuviškai juos skaito „Reginutė“, angliškai – keli „Kokoro“ balsai. Visi balsai sugeneruoti dirbtiniu intelektu. [Šaltiniai, autoriai ir licencijos](public/voices/CREDITS.txt) taip pat pateikiami žaidimo pagalbos lange.

Klausantis paryškinamas skaitomas sakinys. Mygtukas „Pakartoti sakinį“ grąžina į jo pradžią. Skiltyje „Balso greitis“ galima pasirinkti nuo 0,8 iki 1,2 karto įprasto greičio. Naršyklė pasirinkimą išsaugo ir pritaiko kitiems pristatymams. Solo ir orkestro tempas lieka toks pat. Tarimas ir kirčiavimas kartais gali būti netikslūs, ypač tariant asmenvardžius.

## Įrašai ir laiko žymos

Žaidimui nereikia internetinio kalbos sintezatoriaus. Įrašai saugomi `public/voices/lt/` ir `public/voices/en/`, nuo `0.mp3` iki `26.mp3`. Kiekvienas numeris atitinka instrumento ID. MP3 įrašai yra vieno kanalo, 64 kbit/s. Lietuviškų įrašų dažnis 22,05 kHz, angliškų 24 kHz. Siekiamas garsumas –18 LUFS. Įrašas trunka apie 18–22 sekundes.

`src/content/lt.json` ir `src/content/en.json` saugo kiekvieno sakinio pradžią sekundėmis nuo įrašo pradžios. Pirmoji žyma visada lygi nuliui. Galite pakeisti bet kurį įrašą savo įgarsinimu išlaikydami failo vardą. Atnaujinkite jo laiko žymas, tekstą ir autorystės informaciją.

## Natų pavadinimai

„Reginutė“ lietuviškai taria „do, re, mi, fa, sol, la, si“ (`public/academy/voice-lt.mp3`). „Kokoro“ balsas Nr. 2 angliškai taria „do, re, mi, fa, sol, la, ti“ (`public/academy/voice-en.mp3`). Įrašai veikia ir atsisiųstoje žaidimo versijoje.

Kiekviename faile iš eilės sudėti septyni skiemenys. Kiekvienam skirta po 0,8 sekundės, įskaitant tylą skiemens pabaigoje. Keičiant įrašus reikia išlaikyti šiuos tarpus arba pakoreguoti `voiceSlot` reikšmę faile `src/academy/sound.ts`. Abu failai yra vieno kanalo, 24 kHz, 80 kbit/s.

## Kaip atnaujinti instrumentų pristatymus

Generuoti įrašus reikia tik keičiant pristatymus. Naudota „Node.js“ 24, „Python“ 3.12 ir „FFmpeg“ 7.1.5 su „libmp3lame“. Iš projekto šakninio katalogo sukurkite atskirą „Python“ aplinką.

```sh
python3 -m venv /tmp/orkestras-tts
/tmp/orkestras-tts/bin/python -m pip install piper-tts==1.9.1 onnxruntime==1.32.0 sherpa-onnx==1.12.29 numpy==2.5.5
```

Pasirinktame modelių aplanke, pavyzdžiui, `/tmp/balsai`, paruoškite šiuos failus.

- Iš [„Reginutės“ v1.0.0](https://github.com/RobertasTa/reginute/releases/tag/v1.0.0) atsisiųskite `lt_LT-reginute1-medium.onnx` ir `lt_LT-reginute1-medium.onnx.json`. Programa naudoja „Piper“ lietuvių kalbos fonetinio perrašymo modulį ir kirčiavimo žodyną.
- Iš [„sherpa-onnx“ modelių rinkinio](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2) išskleiskite aplanką `kokoro-multi-lang-v1_0`. Naudoto archyvo SHA-256 yra `60703707bc05ccd48d60e1eb723f38b07d6e474795a0b6a588d7220400e0f7a4`. Prieš sintezę programa patikrina abiejų modelių pagrindinių failų SHA-256 reikšmes.

Šios komandos perrašo atitinkamos kalbos MP3 failus ir sakinių laiko žymas. Pridėkite `--ids 0 7`, jei reikia atnaujinti tik smuiko ir klarneto įrašus. Norėdami išbandyti sintezę atskirai pridėkite `--dest /tmp/perklausa --timings /tmp/perklausa`.

```sh
/tmp/orkestras-tts/bin/python src/content/render.py lt /tmp/balsai
/tmp/orkestras-tts/bin/python src/content/render.py en /tmp/balsai
npm test -- src/content/voices.test.ts
```

Žaidimas platinamas be modelių ir jų mokymo duomenų. Prieš skelbdami pakeistus pristatymus perklausykite įrašus, patikrinkite terminus, tarimą ir naudojimo teises.
