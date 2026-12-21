// Some mobile players cannot seek in an MP3 until the server supplies byte
// ranges. Keep picture prompts independently playable on those hosts too.
import { execFileSync } from 'node:child_process'
import { timings } from '../src/places/narration.ts'

for (const [id, markers] of Object.entries(timings)) {
  for (const [i, language] of ['lt', 'en'].entries()) {
    const source = 'public/stories/' + id + '-' + language + '.mp3'
    // Keep a short lead-in for the MP3 bit reservoir and copy complete frames.
    const start = markers[i][4] - 0.13
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-ss',
      String(start),
      '-i',
      source,
      '-map',
      '0:a:0',
      '-c:a',
      'copy',
      'public/stories/quiz-picture-' + id + '-' + language + '.mp3',
    ])
  }
}
