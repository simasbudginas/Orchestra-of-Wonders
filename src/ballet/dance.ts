import { songs, type Song } from '../music/scores'
import { steps, type Step } from './motion'

export type DancePlan = { steps: Step[]; song: string }
export const limit = 8
// These arrangements use even eight-count phrases throughout.
export const danceSongs = ['fairy', 'joy', 'spring', 'night', 'king', 'cancan'].map(
  (id) => songs.find((song) => song.id === id)!,
)
export function readDance(value: unknown): DancePlan {
  const plan = value as Partial<DancePlan> | null
  return {
    steps:
      Array.isArray(plan?.steps) &&
      plan.steps.length <= limit &&
      plan.steps.every((step) => steps.includes(step))
        ? [...plan.steps]
        : ['port', 'plie'],
    song: danceSongs.find((song) => song.id === plan?.song)?.id ?? danceSongs[0].id,
  }
}

export const exercises = [
  'port',
  'plie',
  'releve',
  'tendu',
  'passe',
  'curtsy',
  'arabesque',
  'saute',
  'pirouette',
] satisfies Step[]

// Each cue is a safe invitation to move, without asking for a technical jump,
// forced turnout, spin or unsupported one-legged balance.
export const prompts: Record<Step, [string, string]> = {
  port: ['Lėtai kelk rankas ir išskleisk tarsi sparnus.', 'Lift your arms slowly and open them like wings.'],
  plie: ['Truputį sulenk kelius ir vėl išsitiesk.', 'Bend your knees a little, then stand tall.'],
  releve: ['Laikykis už atramos. Lėtai pakelk kulnus.', 'Hold on for support. Lift your heels slowly.'],
  tendu: ['Brauk pėda į šoną ir grąžink ją atgal.', 'Slide your foot to the side and back again.'],
  passe: ['Laikykis už atramos. Kilstelėk vieną pėdą.', 'Hold on for support. Lift one foot a little.'],
  curtsy: ['Linktelėk galva ir padėkok žiūrovams.', 'Give the audience a little bow to say thanks.'],
  arabesque: [
    'Tiesk ranką pirmyn, o pėda slysk atgal.',
    'Reach forward with one hand and slide one foot back.',
  ],
  saute: ['Kai pelytė šoka į viršų, pakelk rankas.', 'When the mouse jumps, lift your hands.'],
  pirouette: ['Stebėk sukinį. Ranka ore nupiešk ratą.', 'Watch the turn. Draw a circle in the air.'],
}

export const still: Record<Step, number> = {
  plie: 0.69,
  releve: 0.5,
  tendu: 0.5,
  passe: 0.49,
  arabesque: 0.54,
  saute: 0.75,
  pirouette: 0.45,
  port: 0.74,
  curtsy: 0.53,
}

// Trim to whole phrases and reserve space for natural sample releases.
export function excerpt(song: Song, phrases: number): Song {
  const end = 0.08 + (phrases * 8 * 60) / song.bpm
  const trim = (notes: Song['parts'][number]['notes']) => notes.filter((note) => note.time < end - 0.001)
  return {
    ...song,
    duration: end + 1.15,
    parts: song.parts.map((part) => ({ ...part, notes: trim(part.notes) })),
    melody: song.melody && trim(song.melody),
  }
}

export function danceClock(seconds: number, bpm: number, phrases: number) {
  // Exact phrase boundaries lose a few bits on the way from beats to
  // seconds and back. Snap only sub-nanobeat residue at an integer.
  const raw = ((seconds - 0.08) * bpm) / 60
  const nearest = Math.round(raw)
  const count = Math.abs(nearest - raw) < 1e-9 ? nearest : raw
  const position = Math.max(0, Math.min(phrases, count / 8))
  const index = Math.min(phrases - 1, Math.floor(position))
  return {
    index,
    progress: position - index,
    countIn: Math.min(4, Math.max(0, -Math.floor(count))),
    beat: Math.min(8 * phrases - 1, Math.floor(count)),
  }
}

// A tap is credited once per beat. Include an early/late margin in both
// directions so the visual count and the sound are equally useful cues.
export function tappedBeat(seconds: number, bpm: number, phrases: number) {
  const count = ((seconds - 0.08) * bpm) / 60
  const nearest = Math.round(count)
  return nearest >= 0 && nearest < phrases * 8 && Math.abs(nearest - count) <= 0.44
    ? Math.max(0, nearest)
    : -1
}
