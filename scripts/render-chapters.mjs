// Render both arrangements from the same score and sample bank as the listening room.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { join } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'

const { chromium } = createRequire(import.meta.url)('playwright')
const target = process.argv[2]
await mkdir(target, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
try {
  await server.listen()
  const page = await browser.newPage()
  await page.route('**/excerpt/*', (route) => {
    const bytes = route.request().postDataBuffer()
    const file = route.request().url().split('/').pop()
    const fade = bytes.length / (4 * 48000) - 0.45
    execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-ar',
        '48000',
        '-ac',
        '1',
        '-f',
        'f32le',
        '-i',
        'pipe:0',
        '-af',
        'afade=t=out:st=' + fade + ':d=0.45,loudnorm=I=-20:TP=-2.5:LRA=8',
        '-ar',
        '48000',
        join(target, file + '.wav'),
      ],
      { input: bytes },
    )
    console.log(file)
    return route.fulfill({ status: 200, body: 'ok' })
  })
  await page.goto(server.resolvedUrls.local[0] + 'music/CREDITS.txt')
  if (!process.argv.includes('--script-only'))
    await page.evaluate(async () => {
      const { example } = await import('/src/places/example.ts')
      const { works } = await import('/src/catalog/works.ts')
      const { preparePart } = await import('/src/music/sampler.ts')
      const ctx = new AudioContext()
      for (const work of works) {
        for (const dream of [false, true]) {
          const id = dream ? 4 : work.id === 'fairy' ? 26 : 25
          const notes = example(work, dream)
          const last = notes.at(-1)
          const track = (await preparePart(ctx, { id }))(notes, last.time + last.duration + 0.55)
          const mono = new Float32Array(track.length)
          for (let c = 0; c < track.numberOfChannels; c++) {
            const side = track.getChannelData(c)
            for (let j = 0; j < mono.length; j++) mono[j] += side[j] / track.numberOfChannels
          }
          await fetch('/excerpt/' + (dream ? 'dream-' : 'find-') + work.id, { method: 'POST', body: mono })
        }
      }
      await ctx.close()
    })
  if (!process.argv.includes('--music-only')) {
    const episodes = await page.evaluate(async () => (await import('/src/places/episodes.ts')).episodes)
    await writeFile(join(target, 'episodes.json'), JSON.stringify(episodes))
  }
} finally {
  await browser.close()
  await server.close()
}
