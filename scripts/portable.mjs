// Bundle a self-contained, file:// playable edition alongside the normal web build.
import { build } from 'vite'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'

const { output } = await build({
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
const encoded = {}
for (const [path, buffer] of Object.entries(files)) {
  encoded[path] = 'data:' + mime[extname(path)] + ';base64,' + buffer.toString('base64')
}
const js = output.find((part) => part.type === 'chunk' && part.isEntry).code
const styles = String(output.find((part) => part.fileName.endsWith('.css')).source).replace(
  /url\(["']?(\/[^)'"]+)["']?\)/g,
  (_, path) => {
    if (!encoded[path]) throw Error('Missing asset ' + path)
    const data = encoded[path]
    return 'url(' + data + ')'
  },
)
for (const name of Object.keys(encoded)) {
  if (name.endsWith('.woff2') || name === '/forest.webp' || name === '/rhythm.webp') delete encoded[name]
}
// Blob URLs keep binary assets in the browser's media cache. They expire on close.
const preload = `
globalThis.orchestraAssets = {};
for(const [path,data] of Object.entries(${JSON.stringify(encoded)})) {
  // Decode only the assets the player requests. In particular, the entire
  // listening library need not be decoded just to show the main menu.
  Object.defineProperty(globalThis.orchestraAssets, path, {
    configurable: true,
    get() {
      const [header, body] = data.split(',');
      const raw = atob(body);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes],{type:header.slice(5,-7)}));
      Object.defineProperty(this, path, {value:url});
      return url;
    }
  });
}
`
const html = `<!doctype html><html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Stebuklų orkestras</title><style>${styles}</style></head>
<body style="margin:0;background:#0e1232"><div id="root"></div><script type="module">${preload}\n${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
await mkdir('release', { recursive: true })
await writeFile('release/Stebuklu-orkestras.html', html)
console.log('release/Stebuklu-orkestras.html', Buffer.byteLength(html), 'bytes')
