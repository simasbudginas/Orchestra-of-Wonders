import type { Song } from '../music/scores'

// Render one pulse at a time. Keep all shorter notes between two
// downbeats, including the original rests and relative attack velocities.
export function phrase(song: Song, pulse: number, interval: number) {
  const part = song.melody!
  const start = part[0].time
  const beat = 60 / song.bpm
  return part.flatMap((n) => {
    const position = (n.time - start) / beat - pulse
    if (position < -0.001 || position >= 0.999) return []
    return [
      {
        pitch: n.pitch,
        delay: Math.max(0, position) * interval,
        length: Math.min(interval * (1 - position), (n.duration * interval) / beat),
        gain: n.velocity ?? 0.8,
      },
    ]
  })
}
export function motionBeat() {
  let resting = true,
    previous = -Infinity
  return (a: DeviceMotionEventAcceleration | null, now: number) => {
    if (!a) return false
    const magnitude = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0)
    if (magnitude < 0.45) resting = true
    if (!resting || magnitude < 1.6 || now - previous < 350) return false
    previous = now
    resting = false
    return true
  }
}
