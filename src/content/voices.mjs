// Optional build tool, run from the project root using Node 24.
// No speech engine, FFmpeg or network request is needed to play the files.
import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync } from 'node:fs'
import { instruments } from '../instruments.ts'

// Voice and pitch by musician. Use the same character for both languages.
const actors = [
  ['f3', 57], ['f4', 62], ['m5', 50], ['m3', 42], ['f5', 42],
  ['m3', 53], ['f3', 65], ['f4', 48], ['m5', 44], ['m3', 68],
  ['m3', 39], ['f3', 47], ['m5', 48], ['m3', 50], ['f4', 64],
  ['f5', 47], ['m3', 38], ['m5', 47], ['f3', 53], ['f4', 49],
  ['m5', 64], ['f3', 55], ['m3', 66], ['f4', 55], ['m5', 59],
  ['m3', 62], ['f5', 50],
]

// Correct some default English pronunciations, preserving the displayed text.
// eSpeak NG uses its own ASCII phoneme alphabet between double brackets.
const diction = {
  viola: "vi:'oUl@", oboe: "'oUboU", bassoon: "b@s'u:n",
  timpani: "t'Imp@ni", tambourine: "t,amb@r'i:n", celesta: "tS@l'Est@",
  Tchaikovsky: "tSaIk'0vski", Prokofiev: "pr@k'0fiEf",
}
function voiceText(text) {
  return text.replace('the A that', "the [['eI]] that").replace(/\b\w+\b/g, word =>
    Object.hasOwn(diction, word) ? '[[' + diction[word] + ']]' : word)
}

for (const [lang, folder] of ['lt', 'en'].entries()) {
  const dir = 'public/voices/' + folder
  mkdirSync(dir, { recursive: true })
  for (const { id, intro } of instruments) {
    const [variant, pitch] = actors[id]
    const voice = (lang ? 'en-us' : 'lt') + '+' + variant
    const render = rate => execFileSync(process.env.ESPEAK || 'espeak-ng',
      ['-v', voice, '-a', '84', '-p', String(pitch), '-s', String(rate), '--stdin', '--stdout'],
      { input: lang ? voiceText(intro[lang]) : intro[lang], maxBuffer: 8 * 1024 * 1024 })
    let rate = lang ? 126 : 137
    let wav = render(rate)
    // eSpeak NG outputs 22050 Hz signed PCM mono. Aim for 24–30 s per introduction.
    while (wav.length / 44100 < 24 && rate > 114) wav = render(rate -= 3)
    const file = dir + '/' + id + '.mp3'
    // Publish only a complete, decodable file while Vite is serving this folder.
    const temp = dir + '/.' + id + '-' + process.pid + '.mp3'
    execFileSync('ffmpeg', [
      '-v', 'error', '-y', '-i', 'pipe:0', '-map_metadata', '-1',
      '-af', 'highpass=f=75,equalizer=f=3200:t=q:w=1:g=-3,lowpass=f=8000,loudnorm=I=-18:LRA=8:TP=-2',
      '-ar', '22050', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '48k', temp,
    ], { input: wav })
    renameSync(temp, file)
    console.log(file, voice, rate, (wav.length / 44100).toFixed(1), 's')
  }
}
