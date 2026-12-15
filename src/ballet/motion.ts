import { Euler, Quaternion, Vector3 } from 'three'

export const steps = [
  'plie',
  'releve',
  'tendu',
  'passe',
  'arabesque',
  'saute',
  'pirouette',
  'port',
  'curtsy',
] as const
export type Step = (typeof steps)[number]
export type Leg = { hip: Vector3; knee: Vector3; ankle: Vector3; toe: Vector3 }
export type Arm = { shoulder: Vector3; elbow: Vector3; wrist: Vector3; tip: Vector3 }
export type Pose = {
  hip: Vector3
  torso: Quaternion
  head: Quaternion
  legs: [Leg, Leg]
  arms: [Arm, Arm]
  /** Yaw applied to the whole figure after solving all branch joints. */
  turn: number
  flare: number
}

const { sin, cos, sqrt, PI, abs } = Math
const axis = new Vector3(0, 1, 0)
const thigh = 0.46,
  reach = thigh * 2,
  socket = 0.108
const shoe = 0.235,
  sole = 0.05,
  flat = Math.asin((0.09 - sole) / shoe)
const turnout = 1.06,
  high = 1.36
type V = [number, number, number]

function ease(x: number) {
  const u = Math.min(1, Math.max(0, x))
  return u * u * (3 - 2 * u)
}
/** Curves are addressed in counts, not increments per rendered frame. */
function swell(t: number, start: number, arrive: number, leave: number, finish: number) {
  return ease((t - start) / (arrive - start)) * ease((finish - t) / (finish - leave))
}
function direction(side: number, tilt: number, angle = turnout) {
  return new Vector3(side * sin(angle) * cos(tilt), -sin(tilt), cos(angle) * cos(tilt))
}
function contact(side: number) {
  return direction(side, flat)
    .multiplyScalar(shoe)
    .add(new Vector3(side * socket, 0.09, 0))
}

/** Solve the isosceles triangle between a hip socket and its ankle.
 * The knee tracks the turned-out toes rather than bending straight ahead. */
function leg(hip: Vector3, ankle: Vector3, toe: Vector3, pole: Vector3): Leg {
  const line = ankle.clone().sub(hip)
  const bend = sqrt(Math.max(0, thigh * thigh - line.lengthSq() * 0.25))
  line.normalize()
  pole.addScaledVector(line, -pole.dot(line)).normalize()
  const knee = hip.clone().lerp(ankle, 0.5).addScaledVector(pole, bend)
  return { hip, knee, ankle, toe }
}

// One unit vector per arm segment, in the unrotated torso frame. Rounding
// comes from the different directions of the upper arm, forearm and paw.
type Line = [V, V, V]
const shapes = {
  low: [
    [0.65, -0.61, 0.5],
    [-0.65, -0.34, 0.73],
    [-0.91, -0.14, 0.42],
  ],
  first: [
    [0.7, -0.16, 0.71],
    [-0.68, 0.04, 0.74],
    [-0.98, 0.09, 0.19],
  ],
  open: [
    [0.97, -0.16, 0.2],
    [0.91, -0.06, 0.4],
    [0.89, -0.27, 0.33],
  ],
  high: [
    [0.84, 0.42, 0.33],
    [0.21, 0.89, 0.41],
    [-0.5, 0.84, 0.27],
  ],
  // Let the elbow arc outwards and down so the forward arm clears the
  // mouse's cheek as her torso leans into the arabesque.
  reach: [
    [0.32, 0.3, 0.91],
    [-0.08, 0.66, 0.76],
    [-0.26, 0.62, 0.75],
  ],
  back: [
    [0.9, -0.09, -0.42],
    [0.79, -0.08, -0.57],
    [0.77, -0.23, -0.54],
  ],
  skirt: [
    [0.69, -0.61, 0.39],
    [0.32, -0.8, 0.48],
    [0.08, -0.98, 0.2],
  ],
} satisfies Record<string, Line>

type Key = [number, keyof typeof shapes]
const phrases: Record<Step, Key[]> = {
  plie: [
    [0, 'low'],
    [1.45, 'first'],
    [3.35, 'open'],
    [5.35, 'first'],
    [6.66, 'open'],
    [8, 'low'],
  ],
  releve: [
    [0, 'low'],
    [1.52, 'first'],
    [3.45, 'high'],
    [4.8, 'high'],
    [6.5, 'open'],
    [8, 'low'],
  ],
  tendu: [
    [0, 'low'],
    [1.36, 'first'],
    [3.16, 'open'],
    [5.04, 'open'],
    [6.68, 'first'],
    [8, 'low'],
  ],
  passe: [
    [0, 'low'],
    [1.96, 'first'],
    [3.66, 'high'],
    [4.83, 'high'],
    [6.2, 'open'],
    [8, 'low'],
  ],
  arabesque: [
    [0, 'low'],
    [1.44, 'first'],
    [2.62, 'open'],
    [3.97, 'back'],
    [5.06, 'back'],
    [6.53, 'open'],
    [8, 'low'],
  ],
  saute: [
    [0, 'low'],
    [1.29, 'first'],
    [2, 'open'],
    [2.8, 'first'],
    [4, 'low'],
    [5.29, 'first'],
    [6, 'high'],
    [6.94, 'open'],
    [8, 'low'],
  ],
  pirouette: [
    [0, 'low'],
    [1.9, 'open'],
    [2.78, 'open'],
    [3.76, 'first'],
    [4.91, 'first'],
    [6.27, 'open'],
    [8, 'low'],
  ],
  port: [
    [0, 'low'],
    [1.84, 'first'],
    [3.96, 'high'],
    [4.4, 'high'],
    [6.06, 'open'],
    [8, 'low'],
  ],
  curtsy: [
    [0, 'low'],
    [1.8, 'open'],
    [3.52, 'skirt'],
    [4.92, 'skirt'],
    [6.53, 'open'],
    [8, 'low'],
  ],
}
const forwardArm: Key[] = [
  [0, 'low'],
  [1.44, 'first'],
  [2.62, 'open'],
  [3.97, 'reach'],
  [5.06, 'reach'],
  [6.53, 'open'],
  [8, 'low'],
]
function arm(centre: Vector3, body: Quaternion, side: number, t: number, keys: Key[]): Arm {
  function segment(index: number, length: number) {
    // Let the wrist and fingertips trail the elbow on the way up and down.
    const beat = t - index * 0.078 * sin((PI * t) / 8)
    let k = 1
    while (k < keys.length - 1 && beat > keys[k][0]) k++
    const [start, a] = keys[k - 1],
      [end, b] = keys[k]
    const vector = new Vector3(...shapes[a][index]).lerp(
      new Vector3(...shapes[b][index]),
      ease((beat - start) / (end - start)),
    )
    vector.x *= side
    return vector.setLength(length).applyQuaternion(body)
  }
  const shoulder = new Vector3(side * 0.21, 0.49, 0).applyQuaternion(body).add(centre)
  const elbow = segment(0, 0.33).add(shoulder)
  const wrist = segment(1, 0.3).add(elbow)
  const tip = segment(2, 0.13).add(wrist)
  return { shoulder, elbow, wrist, tip }
}

/** An eight-count phrase can be sampled at any speed or scrubbed both ways.
 * For unilateral steps the +X leg works and the opposite foot anchors the
 * body, with the roles reversed on a mirrored performance. */
export function pose(step: Step, progress: number, mirror = false): Pose {
  const t = 8 * Math.max(0, Math.min(1, progress))
  const side = mirror ? -1 : 1
  const phrase = swell(t, 0, 2, 6, 8)
  const peak = swell(t, 1.25, 3.8, 4.35, 6.85)
  let bend = 0,
    rise = 0,
    flight = 0,
    point = 0,
    travel = 0,
    draw = 0,
    cross = 0,
    turn = 0
  let lean = 0,
    twist = 0,
    pitch = 0,
    look = 0,
    nod = 0,
    tilt = 0,
    flare = 0

  switch (step) {
    case 'plie':
      bend = 0.58 * swell(t, 0, 1.64, 1.84, 3.69) + 0.71 * swell(t, 3.8, 5.48, 5.7, 7.79)
      look = 0.26 * sin((t * PI) / 4) * phrase
      nod = 0.14 * bend
      flare = bend * 0.52
      break
    case 'releve':
      bend = 0.38 * (swell(t, 0.08, 0.91, 1, 2.14) + swell(t, 5.86, 6.69, 6.76, 7.98))
      rise = swell(t, 1.26, 2.96, 5, 6.47)
      nod = -0.18 * rise
      tilt = -0.09 * peak
      flare = 0.2 * rise
      break
    case 'tendu':
      point = swell(t, 0.85, 3.25, 4.78, 7.1)
      travel = point
      look = 0.55 * point
      lean = 0.052 * point
      twist = 0.12 * point
      nod = 0.09 * point
      break
    case 'passe':
      draw = swell(t, 0.52, 3.3, 4.65, 7.35)
      travel = draw
      look = 0.3 * draw
      tilt = -0.12 * draw
      twist = 0.12 * draw
      nod = -0.12 * peak
      break
    case 'arabesque':
      point = swell(t, 0.36, 2.57, 5.61, 7.65)
      travel = point
      turn = 1.02 * swell(t, 0.91, 3.21, 5, 7.06)
      pitch = 0.415 * peak
      twist = 0.18 * peak
      nod = -0.13 * peak
      look = -0.19 * peak
      flare = 0.36 * peak
      break
    case 'saute': {
      // Each landing reverses the take-off through demi-pointe to a
      // cushioning plié. In flight the centre follows a ballistic arc.
      const large = t > 4
      const d = abs(t - (large ? 6 : 2))
      const half = large ? 0.5 : 0.398
      const airborne = Math.max(0, 1 - (d / half) ** 2)
      const squash = ease((d - half) / 0.4) * ease((1.76 - d) / 0.96)
      bend = (large ? 0.74 : 0.63) * squash
      rise = ease((half + 0.32 - d) / 0.34)
      flight = (large ? 0.393 : 0.249) * airborne
      flare = Math.min(1, 0.5 * rise + 0.9 * flight + 0.37 * squash)
      nod = 0.14 * squash - 0.12 * rise
      tilt = (large ? 0.08 : -0.08) * rise
      break
    }
    case 'pirouette': {
      bend = 0.56 * swell(t, 0.94, 2.32, 2.54, 3.5) + 0.46 * swell(t, 5.01, 5.96, 6.06, 7.69)
      draw = swell(t, 2.46, 3.53, 4.99, 6.31)
      rise = swell(t, 2.76, 3.69, 4.9, 5.98)
      travel = draw
      turn = 2 * PI * ease((t - 3.19) / 2.12)
      twist = -0.34 * swell(t, 0.65, 2.45, 2.57, 3.62) + 0.18 * swell(t, 4.9, 5.72, 6, 7.18)
      // Spot the audience. The face waits, catches up rapidly, then settles.
      look = -0.97 * sin(turn) + 0.28 * twist
      tilt = 0.07 * draw
      flare = swell(t, 3.16, 4.07, 4.56, 6.07)
      break
    }
    case 'port':
      look = 0.34 * sin((t * PI) / 4) * phrase
      lean = 0.11 * sin((t * PI) / 4) * phrase
      twist = 0.17 * sin((t * PI) / 4) * phrase
      nod = -0.23 * peak
      tilt = -0.08 * phrase
      break
    case 'curtsy':
      cross = swell(t, 0.69, 3.27, 5.01, 7.32)
      bend = 0.69 * swell(t, 1.53, 3.74, 4.74, 6.64)
      travel = cross
      pitch = 0.32 * peak
      nod = 0.53 * swell(t, 1.98, 3.95, 4.54, 6.46)
      twist = 0.17 * cross
      look = 0.27 * cross
      tilt = 0.13 * peak
      flare = 0.31 * peak
      break
  }

  turn *= side
  // Rotate around the actual supporting toe. Compensating in dancer-local
  // space keeps that toe still in the room throughout a spin.
  const pivot = contact(-side)
  const shift = pivot.clone().applyAxisAngle(axis, -turn).sub(pivot)
  const heel = flat + (high - flat) * rise
  const anchor = pivot.clone().add(shift)
  anchor.y += flight
  const fixed = anchor.clone().addScaledVector(direction(-side, heel), -shoe)
  const hip = shift.clone()
  hip.x += travel * (fixed.x - shift.x)
  hip.z += fixed.z - shift.z
  const dy = (reach * cos(bend)) ** 2 - (hip.x - side * socket - fixed.x) ** 2
  hip.y = fixed.y + sqrt(Math.max(0, dy))
  const supporting = leg(hip.clone().setX(hip.x - side * socket), fixed, anchor, direction(-side, 0))
  const joint = hip.clone().setX(hip.x + side * socket)
  let ankle: Vector3, toe: Vector3
  if (step === 'tendu' || step === 'arabesque') {
    // Slide the toe with a straight knee until the shoe and shin form
    // one line. Only then can the extended leg leave the stage.
    const back = step === 'arabesque'
    const heading = back ? PI - 0.28 : 1.52
    const lift = back ? swell(t, 2.57, 4.01, 4.84, 5.61) : 0
    const brush = point * Math.acos((hip.y - sole) / (reach + shoe))
    const angle = brush + lift * 0.82
    ankle = joint.clone().addScaledVector(direction(side, PI / 2 - angle, heading), reach)
    const toeAngle = lift ? PI / 2 - angle : Math.asin(Math.min(1, (ankle.y - sole) / shoe))
    toe = ankle
      .clone()
      .addScaledVector(direction(side, toeAngle, turnout + (heading - turnout) * point), shoe)
  } else {
    toe = contact(side).add(shift)
    toe.y += flight
    let foot = direction(side, heel)
    if (draw) {
      // The toe traces the standing leg and passes beside the knee.
      const atKnee = supporting.knee.clone()
      atKnee.x += side * 0.112
      atKnee.y -= 0.044
      atKnee.z += 0.082 * (1 - 2 * ease((t - 3.3) / 1.35))
      toe.lerp(atKnee, draw)
      foot.lerp(new Vector3(-side * 0.11, -0.96, 0.06), draw).normalize()
    } else if (cross) {
      toe.lerp(shift.clone().add(new Vector3(-side * 0.115, sole, -0.44)), cross)
      foot.lerp(new Vector3(-side * 0.48, -0.77, -0.43), cross).normalize()
    }
    ankle = toe.clone().addScaledVector(foot, -shoe)
  }
  const working = leg(joint, ankle, toe, direction(side, 0, turnout + draw * 0.38 - cross * 0.67))
  const torso = new Quaternion().setFromEuler(new Euler(pitch, side * twist, side * lean, 'YXZ'))
  const head = new Quaternion().setFromEuler(new Euler(nod, side * look, side * tilt, 'YXZ'))
  const keys = phrases[step]
  const a = arm(hip, torso, -side, t, step === 'arabesque' ? forwardArm : keys)
  const b = arm(hip, torso, side, t, keys)
  return {
    hip,
    torso,
    head,
    turn,
    flare,
    legs: mirror ? [working, supporting] : [supporting, working],
    arms: mirror ? [b, a] : [a, b],
  }
}
