import { MathUtils } from 'three'

type Note = { time: number; duration: number; pitch: number; velocity?: number }
export type Cues = {
  bpm?: number
  bodyTime?: number
  notes?: readonly Note[]
  entrance?: number
  bowTime?: number
  reduced?: boolean
  muted?: boolean
}
export type Pose = 'idle' | 'play' | 'bow' | 'enter'
export const { smoothstep: smooth, lerp } = MathUtils
const { cos, sin, PI } = Math

function lastAttack(notes: readonly Note[], time: number) {
  let lo = 0,
    hi = notes.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (notes[mid].time > time) hi = mid
    else lo = mid + 1
  }
  return lo - 1
}

// Map pitches to the instrument before interpolating. A leap should travel
// directly to the new key, without playing every intermediate hand pose.
function fingering(pitch: number) {
  return sin((pitch - 62) * 0.432)
}
function keyLocation(id: number, pitch: number) {
  if (id === 22) {
    const bar = MathUtils.clamp(5 + Math.round(((pitch - 72) * 7) / 12), 0, 13)
    return (bar - 6.5) * 0.094
  }
  const centre = id === 26 ? 76 : 62
  return MathUtils.clamp((centre - pitch) * 0.032, -0.46, 0.46)
}

// An absolute-time pose can be reconstructed after a seek or a missed frame.
// The anticipation of each hit starts just before the sound, even during a rest.
export function phrasing(id: number, time: number, activity: number, pose: Pose, cues: Cues) {
  const playing = pose === 'play' && !cues.muted && !cues.reduced
  const notes = cues.notes
  const beat = (time * (cues.bpm ?? 110)) / 60
  const walk = pose === 'enter' ? 1 - smooth(cues.entrance ?? 0, 0.77, 1) : 0
  const progress = cues.bowTime ?? time
  const salutation =
    pose === 'enter' ? smooth(cues.entrance ?? 0, 0.7, 0.9) * (1 - smooth(cues.entrance ?? 0, 0.9, 1)) : 0
  const delay = ((id + 1) % 5) * 0.04
  const bow =
    pose === 'bow' ? smooth(progress, 0.34 + delay, 0.94 + delay) * (1 - smooth(progress, 1.3, 1.93)) : 0
  const step = Math.PI * beat
  const phase = (cues.bodyTime ?? time) * 2.15 + id * 1.41
  const pulse = playing ? 0.5 + 0.5 * cos(step * 2 - 0.5 - delay) : 0
  const breathe = sin(phase * 0.77)
  const stride = 0.36 * sin(time * 4.7 + id * 1.08) * walk

  // Individual body phrases, always anchored to the shared conductor's pulse.
  const length = 4 + ((id + 1) % 3)
  const lilt = playing
    ? 0.78 * sin((step * 2) / length + id * 0.82) + 0.22 * sin(step - 0.35 + id * 1.3)
    : 0.28 * sin(phase * 0.66)
  const generic = playing ? activity : 0
  let finger = 0,
    accent = generic,
    right = generic,
    left = generic,
    energy = generic,
    stroke = 0.48
  let key = 0,
    kick = 0
  if (playing && notes?.length) {
    const index = lastAttack(notes, time)
    const note = notes[index],
      next = notes[index + 1]
    const age = note ? time - note.time : Infinity
    const toNext = next ? next.time - time : Infinity
    // The hand slides to the next position before the tap. The stick rebounds
    // independently on each side so one hand can prepare while the other plays.
    const transition = smooth(toNext, 0, Math.min(0.168, age + toNext))
    const after = next?.pitch ?? note.pitch
    const before = note?.pitch ?? next.pitch
    finger = lerp(fingering(after), fingering(before), transition)
    key = lerp(keyLocation(id, after), keyLocation(id, before), transition)
    const down = 1 - smooth(age, 0, 0.155)
    const prepare = 1 - smooth(toNext, 0, 0.092)
    right = index % 2 === 0 ? down : prepare
    left = index % 2 === 0 ? prepare : down
    if (id === 22 || id >= 25) {
      // Strike with the nearest hand. Around the middle, alternate the
      // mallets to keep repeated xylophone notes flowing.
      const useRight = (pitch: number, i: number) => {
        const x = keyLocation(id, pitch)
        return id === 22 && Math.abs(x) < 0.14 ? i % 2 === 0 : x <= 0
      }
      const currentRight = useRight(before, index)
      const nextRight = useRight(after, index + 1)
      right = Math.max(currentRight ? down : 0, nextRight ? prepare : 0)
      left = Math.max(currentRight ? 0 : down, nextRight ? 0 : prepare)
    } else if (id === 24) {
      right = Math.max(before === 38 ? down : 0, after === 38 ? prepare : 0)
      left = Math.max(before === 42 ? down : 0, after === 42 ? prepare : 0)
      kick = Math.max(before === 36 ? down : 0, after === 36 ? prepare : 0)
    }
    accent = Math.max(down, prepare)
    const sustain = note ? 1 - smooth(age - note.duration, -0.05, 0.35) : 0
    energy = Math.max(sustain, 1 - smooth(toNext, 0, 0.23))
    if (note) {
      const amount = smooth(age, 0, Math.min(note.duration + 0.06, age + toNext))
      stroke += 0.172 * (index % 2 === 0 ? 1 : -1) * cos(amount * PI)
    } else stroke = 0.65
  } else if (playing) {
    stroke += 0.18 * sin(step)
    right *= 0.5 + 0.5 * cos(step)
    left *= 0.5 - 0.5 * cos(step)
  }
  return {
    beat,
    step,
    playing,
    walk,
    bow,
    salutation,
    phase,
    pulse,
    breathe,
    stride,
    lilt,
    finger,
    key,
    kick,
    accent,
    right,
    left,
    energy,
    stroke,
  }
}
export type Phrase = ReturnType<typeof phrasing>
