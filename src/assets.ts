// The portable build substitutes in-memory Blob URLs for files on disk.
export function asset(path: string): string {
  const bundle = (globalThis as { orchestraAssets?: Record<string, string> }).orchestraAssets
  return bundle?.[path] ?? (import.meta.env?.BASE_URL ?? '/') + path.slice(1)
}
