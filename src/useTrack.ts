import { useEffect, useState } from 'react'
import { asset } from './assets.ts'

// Some simple static servers ignore byte ranges. With those hosts Chromium
// plays a remote MP3 from zero on every seek. Use the complete response as
// a local, seekable Blob. Range-capable hosts return only the first two bytes.
export function useTrack(path: string) {
  const url = asset(path)
  const embedded = url.startsWith('blob:')
  const [track, ready] = useState<{ url: string; source: string }>()
  useEffect(() => {
    if (embedded) return
    const controller = new AbortController()
    let disposed = false
    let local: string | undefined
    const timeout = setTimeout(() => controller.abort(), 6000)
    async function prepare() {
      try {
        const response = await fetch(url, { headers: { Range: 'bytes=0-1' }, signal: controller.signal })
        if (response.status === 200) {
          const clip = await response.blob()
          if (!disposed && clip.size) local = URL.createObjectURL(clip)
        }
      } catch {
        // If a server blocks probing, the native player can still try playback.
      } finally {
        clearTimeout(timeout)
        if (!disposed) ready({ url, source: local ?? url })
      }
    }
    void prepare()
    return () => {
      disposed = true
      controller.abort()
      clearTimeout(timeout)
      if (local) URL.revokeObjectURL(local)
    }
  }, [url, embedded])
  return embedded ? url : track?.url === url ? track.source : undefined
}
