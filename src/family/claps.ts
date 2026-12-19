import type { Player } from './games'

// Phrases are in beats. Keep the first two attacks well apart, then
// introduce an additional beat or a single offbeat as the player advances.
const phrases = [
  [
    [0, 1],
    [0, 2],
  ],
  [
    [0, 1, 3],
    [0, 1, 2],
    [0, 2, 3],
  ],
  [
    [0, 1, 2, 3],
    [0, 1.5, 2, 3],
    [0, 1, 2, 2.5],
  ],
  [
    [0, 0.5, 1, 2.5, 3],
    [0, 1, 1.5, 2.5, 3],
    [0, 1, 2, 2.5, 3],
  ],
]

export function clapCall(level: Player['level'], round: number) {
  const stage = Math.min(phrases.length - 1, level + Math.floor((round - 1) / 3))
  const options = phrases[stage]
  const beats = options[(round - 1) % options.length]
  const beatMs = 60000 / ([72, 84, 98][level] + 2 * stage)
  return { beats, beatMs }
}

// Anchor each reply to its first attack. This cancels a constant device
// latency and lets beginners start in their own time after the count-in.
export function compareClaps(beats: number[], beatMs: number, reply: number[]) {
  const tolerance = Math.min(240, beatMs * 0.33)
  const matches = beats.map((beat, i) => {
    if (reply[i] === undefined) return false
    return Math.abs(reply[i] - reply[0] - beat * beatMs) <= tolerance
  })
  const hits = matches.filter(Boolean).length
  const exact = hits === beats.length && hits === reply.length
  const points = Math.round((200 * hits) / Math.max(beats.length, reply.length))
  return { matches, hits, exact, points }
}

// Use a relative threshold above the ambient room level. A quiet release
// and a short refractory period prevent a single clap or echo double firing.
export function clapDetector() {
  let baseline = 0
  let armed = true
  let last = -Infinity
  return (rms: number, time: number, calibrating: boolean) => {
    if (calibrating) {
      baseline = baseline * 0.88 + rms * 0.12
      return false
    }
    const threshold = Math.max(0.016, baseline * 3.8)
    if (rms < threshold * 0.62) {
      armed = true
      baseline = baseline * 0.98 + rms * 0.02
    }
    if (rms < threshold || !armed || time - last < 160) return false
    last = time
    armed = false
    return true
  }
}

export function hearClaps(ready: () => void, hit: (time: number) => void, fail: () => void) {
  let active = true
  let context: AudioContext | undefined
  let stream: MediaStream | undefined
  let timer: number | undefined
  function stop() {
    if (!active) return
    active = false
    clearInterval(timer)
    stream?.getTracks().forEach((track) => track.stop())
    void context?.close().catch(() => {})
  }
  async function listen() {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
      throw Error('Microphone unavailable')
    context = new AudioContext()
    await context.resume()
    if (!active) return
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
      video: false,
    })
    if (!active) {
      stream.getTracks().forEach((track) => track.stop())
      return
    }
    stream.getAudioTracks()[0].onended = () => {
      if (active) fail()
    }
    const node = context.createAnalyser()
    node.fftSize = 2048
    context.createMediaStreamSource(stream).connect(node)
    const frame = new Float32Array(node.fftSize)
    const detect = clapDetector()
    const started = performance.now()
    ready()
    timer = window.setInterval(() => {
      node.getFloatTimeDomainData(frame)
      let energy = 0
      for (const x of frame) energy += x * x
      const now = performance.now()
      if (detect(Math.sqrt(energy / frame.length), now, now - started < 650)) hit(now)
    }, 16)
  }
  void listen().catch(() => {
    if (active) {
      stop()
      fail()
    }
  })
  return stop
}
