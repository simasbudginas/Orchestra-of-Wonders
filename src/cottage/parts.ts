import type { Role } from '../music/scores'
import type { Member } from './band'

export const principals = ['theme', 'answer', 'bass', 'beat'] as const
export type Principal = (typeof principals)[number]
export type Chairs = readonly Pick<Member, 'instrument' | 'part'>[]
export const drum = (id: number) => [18, 19, 20, 21, 23, 24].includes(id)
const low = (id: number) => [2, 3, 8, 10, 13, 15, 16, 17].includes(id)
const chords = (id: number) => [4, 25, 27].includes(id)

export function availableParts(chairs: Chairs) {
  const pitched = chairs.filter(({ instrument }) => !drum(instrument)).length
  return principals.filter((part) =>
    part === 'beat' ? pitched < chairs.length : part === 'theme' ? pitched > 0 : pitched > 1,
  )
}

// Keep assignments with the musician, even when a neighbour leaves. Drop
// incompatible or duplicate requests from older imports and instrument changes.
export function validParts(members: Member[]) {
  const available = new Set(availableParts(members))
  let free = members.filter((m) => !drum(m.instrument)).length
  return members.map((member) => {
    const { part, ...rest } = member
    if (!part || !available.has(part) || drum(member.instrument) !== (part === 'beat')) return rest
    if (part === 'answer' || part === 'bass') {
      if (free <= 1) return rest
      free--
    }
    available.delete(part)
    return member
  })
}

// Automatic casting favours a treble voice for the tune. An explicit choice
// reserves its seat before assigning the other lines and supporting layers.
export function rolesFor(chairs: Chairs): Role[] {
  const pitched = chairs.filter(({ instrument }) => !drum(instrument))
  const free = pitched.filter((m) => !m.part)
  const lead =
    pitched.find((m) => m.part === 'theme') ??
    free.find(({ instrument: id }) => !low(id) && !chords(id)) ??
    free.find(({ instrument: id }) => !low(id)) ??
    free.find(({ instrument: id }) => id !== 17) ??
    free[0] ??
    pitched[0]
  const bass =
    pitched.find((p) => p !== lead && p.part === 'bass') ?? free.find((p) => p !== lead && low(p.instrument))
  const keys = free.find((p) => p !== lead && chords(p.instrument))
  const layers: Role[] = ['inner', 'pedal', 'ripple']
  let addAnswer = !pitched.some((m) => m.part === 'answer')
  let layer = 0
  return chairs.map((p) => {
    if (drum(p.instrument)) return 'beat'
    if (p === lead) return 'theme'
    if (p === bass) return 'bass'
    if (p.part === 'answer') return 'answer'
    if (p === keys) return 'ripple'
    if (p.instrument === 17) return 'pedal'
    if (addAnswer && layer === 1) {
      addAnswer = false
      return 'answer'
    }
    return layers[layer++ % layers.length]
  })
}

// A chosen percussionist can tap the tune's rhythm alongside pitched voices.
// A percussion-only band always has a rhythm leader.
export function rhythmLeader(chairs: Chairs) {
  const chosen = chairs.findIndex((p) => p.part === 'beat' && drum(p.instrument))
  return chosen < 0 && chairs.every((p) => drum(p.instrument)) ? 0 : chosen
}

export function assignPart(members: Member[], seat: number, part: Principal) {
  if (
    !members[seat] ||
    drum(members[seat].instrument) !== (part === 'beat') ||
    !availableParts(members).includes(part)
  )
    return members
  const roles = rolesFor(members)
  const previous = part === 'beat' ? rhythmLeader(members) : roles.indexOf(part)
  const old = roles[seat]
  const next = members.map((m, i): Member => {
    if (i === seat) return { ...m, part }
    // Exchange the principal lines so the displaced musician can keep playing.
    if (i === previous)
      return { ...m, part: old === 'theme' || old === 'answer' || old === 'bass' ? old : undefined }
    return m
  })
  // In a duo, switching the lead to a new supporting line gives the
  // remaining player the melody, even if they previously had a fixed part.
  if (old === 'theme' && previous < 0 && !next.some((m) => !drum(m.instrument) && !m.part)) {
    const partner = next.findIndex((m, i) => i !== seat && !drum(m.instrument))
    next[partner] = { ...next[partner], part: 'theme' }
  }
  return validParts(next)
}
