// Bundle a self-contained, file:// playable edition alongside the normal web build.
import { build } from 'vite'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'

const archive = process.argv.includes('--archive')
const academyOnly = process.argv.includes('--academy')
const composerOnly = process.argv.includes('--composer')
const karaokeOnly = process.argv.includes('--karaoke')
if ([academyOnly, composerOnly, karaokeOnly].filter(Boolean).length > 1)
  throw Error('Choose a single portable edition')
const filename = karaokeOnly
  ? 'Kaledine-karaoke'
  : academyOnly
    ? 'Natu-akademija'
    : composerOnly
      ? 'Kompozitoriaus-studija'
      : 'Stebuklu-orkestras'
const { output } = await build({
  define: {
    'import.meta.env.VITE_KARAOKE_ONLY': JSON.stringify(String(karaokeOnly)),
    'import.meta.env.VITE_ACADEMY_ONLY': JSON.stringify(String(academyOnly)),
    'import.meta.env.VITE_COMPOSER_ONLY': JSON.stringify(String(composerOnly)),
  },
  base: '/',
  build: {
    write: false,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const mime = {
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain',
}
const files = {}
for (const name of await readdir('public', { recursive: true })) {
  if (mime[extname(name)]) files['/' + name.replaceAll('\\', '/')] = await readFile('public/' + name)
}
for (const item of output) {
  if (item.type === 'asset' && mime[extname(item.fileName)])
    files['/' + item.fileName] = Buffer.from(item.source)
}
const js = output.find((part) => part.type === 'chunk' && part.isEntry).code
const styles = String(output.find((part) => part.fileName.endsWith('.css')).source).replace(
  /url\(["']?(\/[^)'"]+)["']?\)/g,
  (_, path) => {
    if (!files[path]) throw Error('Missing asset ' + path)
    return 'url(data:' + mime[extname(path)] + ';base64,' + files[path].toString('base64') + ')'
  },
)

// Five ASCII characters per four bytes reduces overhead for embedded audio.
// Exclude double quotes, backslashes and '<' for JSON inside an HTML script.
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#%&()*+,-./:;=?@[]^_{}'
const digits = Buffer.from(alphabet)
function encode85(bytes) {
  const encoded = Buffer.allocUnsafe(Math.ceil(bytes.length / 4) * 5)
  for (let i = 0, j = 0; i < bytes.length; i += 4, j += 5) {
    // Bitwise operations zero-pad the last word if it has fewer than four bytes.
    let word = ((bytes[i] << 24) | (bytes[i + 1] << 16) | (bytes[i + 2] << 8) | bytes[i + 3]) >>> 0
    for (let d = 4; d >= 0; d--) {
      encoded[j + d] = digits[word % 85]
      word = Math.floor(word / 85)
    }
  }
  return encoded.toString('ascii')
}
const encoded = {}
for (const [path, bytes] of Object.entries(files)) {
  if (path.endsWith('.woff2') || path === '/quick/forest.webp' || path === '/forest.webp') continue
  // Each standalone activity includes only the sound and images it can use.
  if (
    karaokeOnly &&
    !path.startsWith('/karaoke/') &&
    !path.startsWith('/quick/songs/') &&
    !/^\/worlds\/(bells|wish|tree|halls|silent|joycarol|fairy|night)\.webp$/.test(path) &&
    !path.endsWith('.txt')
  )
    continue
  if (
    academyOnly &&
    !/^\/(academy\/|worlds\/|music\/(0|2|4|5|7|25|26|29)\.mp3$)/.test(path) &&
    !path.endsWith('.txt')
  )
    continue
  if (
    composerOnly &&
    !/^\/(academy\/voice-(lt|en)\.mp3$|worlds\/(spring|night|king|joy)\.webp$|theatre\.webp$|thumbs\/|music\/(0|2|4|5|7|9|12|25|26|29)\.mp3$)/.test(
      path,
    ) &&
    !path.endsWith('.txt')
  )
    continue
  encoded[path] = [mime[extname(path)], bytes.length, encode85(bytes)]
}

// This function runs in the browser. Defer decoding until the player requests
// an asset, then cache its Blob URL until the document closes.
function registerAssets(bundle, alphabet) {
  const values = new Uint8Array(128)
  for (let i = 0; i < alphabet.length; i++) values[alphabet.charCodeAt(i)] = i
  globalThis.orchestraAssets ??= {}
  for (const [path, [type, length, data]] of Object.entries(bundle)) {
    Object.defineProperty(globalThis.orchestraAssets, path, {
      configurable: true,
      get() {
        const view = new DataView(new ArrayBuffer((data.length / 5) * 4))
        for (let i = 0, j = 0; i < data.length; j += 4) {
          let word = 0
          for (let d = 0; d < 5; d++) word = word * 85 + values[data.charCodeAt(i++)]
          view.setUint32(j, word)
        }
        const bytes = new Uint8Array(view.buffer, 0, length)
        const url = URL.createObjectURL(new Blob([bytes], { type }))
        Object.defineProperty(this, path, { value: url })
        return url
      },
    })
  }
}
// GitHub limits individual files to 100 MiB. The optional archive keeps
// the same audio bytes in sibling classic scripts so it also works locally.
const outputDirectory = archive ? 'release/archive' : 'release'
await mkdir(outputDirectory, { recursive: true })
const sidecar = archive && !academyOnly && !karaokeOnly && !composerOnly
if (sidecar) {
  const music = {}
  const chapters = {}
  for (const [path, entry] of Object.entries(encoded)) {
    if (path.startsWith('/chapters/')) {
      chapters[path] = entry
      delete encoded[path]
      continue
    }
    if (!path.startsWith('/recordings/') && !path.startsWith('/music/')) continue
    music[path] = entry
    delete encoded[path]
  }
  await writeFile(
    outputDirectory + '/Stories.js',
    `(${registerAssets})(${JSON.stringify(chapters)}, ${JSON.stringify(alphabet)});`,
  )
  await writeFile(
    outputDirectory + '/Music.js',
    `(${registerAssets})(${JSON.stringify(music)}, ${JSON.stringify(alphabet)});`,
  )
}
const payload = JSON.stringify(encoded).replaceAll('<', '\\u003c')
const preload = `(${registerAssets})(${payload}, ${JSON.stringify(alphabet)});`
const html = `<!doctype html><html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Stebuklų orkestras</title><style>${styles}</style></head>
<body style="margin:0;background:#0e1232"><div id="root"></div>${sidecar ? '<script src="./Music.js"></script><script src="./Stories.js"></script>' : ''}<script type="module">${preload}\n${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
const target = outputDirectory + '/' + filename + '.html'
await writeFile(target, html)
console.log(target, Buffer.byteLength(html), 'bytes')
