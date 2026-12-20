// Short musical illustrations for the Owl Library, from our own game arrangements.
// Run with Chromium, Playwright and FFmpeg installed. No added runtime dependencies.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdir } from 'node:fs/promises'
import tales from '../src/places/tales.json' with { type: 'json' }

const { chromium } = createRequire(import.meta.url)('playwright')
const target = process.argv[2] ?? tmpdir()
await mkdir(target, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
try {
  await server.listen()
  const page = await browser.newPage()
  const chunks = []
  await page.route('**/excerpt', (route) => {
    chunks.push(route.request().postDataBuffer())
    return route.fulfill({ status: 200, body: 'ok' })
  })
  for (const id of Object.keys(tales)) {
    chunks.length = 0
    await page.goto(server.resolvedUrls.local[0] + 'music/CREDITS.txt')
    await page.evaluate(async (id) => {
      const rate = 48000
      const ctx = new OfflineAudioContext(2, 6.1 * rate, rate)
      ctx.resume = async () => {}
      window.AudioContext = class {
        constructor() {
          return ctx
        }
      }
      const { audio, songs } = await import('/src/music.ts')
      const song = songs.find((s) => s.id === id)
      // Let the trolls accelerate and make a crescendo within this short clip.
      const faster = (t) => Math.max(0, t * 1.24 - t * t * 0.04)
      const parts = song.parts.map((part) => ({
        ...part,
        notes: part.notes
          .filter((note) => note.time < 6)
          .map((note) =>
            id === 'king'
              ? {
                  ...note,
                  time: faster(note.time),
                  duration: faster(note.time + note.duration) - faster(note.time),
                  velocity: (note.velocity ?? 0.6) * (0.65 + 0.12 * note.time),
                }
              : note,
          ),
      }))
      audio.volume(1, 0)
      await audio.prepare({ ...song, duration: 6, parts })
      audio.play()
      const result = await ctx.startRendering()
      const stereo = new Float32Array(2 * result.length)
      for (let channel = 0; channel < 2; channel++) {
        const data = result.getChannelData(channel)
        for (let i = 0; i < result.length; i++) stereo[2 * i + channel] = data[i]
      }
      await fetch('/excerpt', { method: 'POST', body: stereo })
    }, id)
    const file = join(target, 'stories8-' + id + '.wav')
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
        '-af',
        'atrim=start=0.1,asetpts=PTS-STARTPTS,afade=t=out:st=5.45:d=0.55,loudnorm=I=-19:TP=-1.7:LRA=8',
        '-ar',
        '48000',
        file,
      ],
      { input: Buffer.concat(chunks) },
    )
    console.log(file)
  }
} finally {
  await browser.close()
  await server.close()
}
