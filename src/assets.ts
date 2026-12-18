// The portable build substitutes in-memory Blob URLs for files on disk.
export function asset(path: string): string {
  const bundle = (globalThis as { orchestraAssets?: Record<string, string> }).orchestraAssets
  if (bundle?.[path]) return bundle[path]
  // CSS custom properties containing url() otherwise resolve relative to the
  // bundled stylesheet in assets/, including on GitHub Pages project sites.
  const source = (import.meta.env?.BASE_URL ?? '/') + path.slice(1)
  return typeof document === 'undefined' ? source : new URL(source, document.baseURI).href
}
