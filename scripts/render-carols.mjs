// Optional asset build: node scripts/render-carols.mjs with Playwright, Chromium
// Pass specific song IDs after the script name to rebuild only those tracks.
// Requires FFmpeg (libmp3lame) installed. No extra dependencies for players or Vite.
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
try {
  await mkdir('public/karaoke', { recursive: true })
  await server.listen()
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0] + 'music/CREDITS.txt')
  const chunks = []
  await page.route('**/record-carol', (route) => {
    chunks.push(route.request().postDataBuffer())
    return route.fulfill({ status: 200, body: 'ok' })
  })
  const songs = await page.evaluate(async () =>
    (await import('/src/carols.ts')).carols.map((song) => song.id),
  )
  const requested = process.argv.slice(2)
  const all = [...songs, 'fairy']
  for (const id of requested) if (!all.includes(id)) throw Error('Unknown song ' + id)
  for (const id of requested.length ? requested : all)
    for (const guide of id === 'fairy' ? [true] : [true, false]) {
      chunks.length = 0
      const { path, title } = await page.evaluate(
        async ({ id, guide }) => {
          const { carols, countIn, carolTrack, carolTonic } = await import('/src/carols.ts')
          const ballet = id === 'fairy'
          const song = ballet
            ? (await import('/src/ballet/score.ts')).fairy
            : carols.find((song) => song.id === id)
          const seconds = ballet ? 0.1 : countIn(song)
          const rate = 48000
          const ctx = new OfflineAudioContext(
            2,
            Math.ceil(rate * (seconds + song.duration + (ballet ? 1 : 0))),
            rate,
          )
          ctx.resume = async () => {}
          window.AudioContext = class {
            constructor() {
              return ctx
            }
          }
          // Each track needs a fresh engine because offline contexts are single use.
          const { audio } = await import(/* @vite-ignore */ '/src/music.ts?render=' + id + Number(guide))
          audio.volume(1, 0)
          await audio.prepare(song)
          for (const part of song.parts) {
            if (!ballet && (part.role === 'theme' || part.role === 'answer'))
              audio.mix(part.id, guide ? 0.85 : 0)
          }
          // The transport schedules all parts 100ms after the play command.
          audio.play(0.1 - seconds)
          // Bell cues sound immediately and share the score's tempo and key.
          for (let i = 0; i < 3 && !ballet; i++) {
            const start = (i * seconds) / 3
            const hz = 440 * 2 ** ((carolTonic(song) + 12 - 69) / 12) * (i === 2 ? 1.5 : 1)
            for (const [ratio, peak, tail] of [
              [1, 0.107, 0.52],
              [2.013, 0.028, 0.36],
              [3.93, 0.014, 0.15],
            ]) {
              const osc = ctx.createOscillator(),
                gain = ctx.createGain()
              osc.frequency.value = hz * ratio
              osc.connect(gain).connect(ctx.destination)
              gain.gain.setValueAtTime(0, start)
              gain.gain.linearRampToValueAtTime(peak, start + 0.004)
              gain.gain.exponentialRampToValueAtTime(0.00005, start + tail)
              osc.start(start)
              osc.stop(start + tail)
            }
          }
          const result = await ctx.startRendering()
          const left = result.getChannelData(0),
            right = result.getChannelData(1)
          const stereo = new Float32Array(2 * result.length)
          for (let i = 0; i < result.length; i++) {
            const fade = Math.min(1, (result.length - i) / (rate * 0.35))
            stereo[i * 2] = left[i] * fade
            stereo[i * 2 + 1] = right[i] * fade
          }
          for (let i = 0; i < stereo.length; i += 524288) {
            await fetch('/record-carol', { method: 'POST', body: stereo.subarray(i, i + 524288) })
          }
          return { path: ballet ? '/fairy.mp3' : carolTrack(song, guide), title: song.title.join(' / ') }
        },
        { id, guide },
      )
      execFileSync(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-ar',
          '48000',
          '-ac',
          '2',
          '-f',
          'f32le',
          '-i',
          'pipe:0',
          '-c:a',
          'libmp3lame',
          ...(id === 'fairy' ? ['-ss', '0.1', '-q:a', '1'] : ['-b:a', ['lantern', 'snowflake'].includes(id) ? '128k' : '192k']),
          '-metadata',
          'artist=Stebuklų orkestras',
          '-metadata',
          'title=' + title,
          '-metadata',
          'comment=Game arrangement. Sample credits in music/CREDITS.txt',
          'public' + path,
        ],
        { input: Buffer.concat(chunks) },
      )
      console.log(path)
      // Release the previous six decoded stereo players before the next mix.
      await page.reload()
    }
} finally {
  await browser.close()
  await server.close()
}
