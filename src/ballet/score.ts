import { songs } from '../music/scores'
import type { Step } from './motion'

export const fairy = songs.find((song) => song.id === 'fairy')!
export const phraseDuration = (8 * 60) / fairy.bpm
export const routine: Step[] = [
  'port',
  'plie',
  'releve',
  'tendu',
  'passe',
  'arabesque',
  'saute',
  'pirouette',
  'port',
  'tendu',
  'arabesque',
  'passe',
  'pirouette',
  'saute',
  'releve',
  'curtsy',
]
export const moves = {
  plie: [
    'Demi-plié',
    'Pusinis pritūpimas',
    'Half bend',
    'Keliai linksta pėdų kryptimi. Kulnai lieka ant grindų, nugara tiesi.',
    'The knees bend over the toes. Heels stay down and the back stays tall.',
  ],
  releve: [
    'Relevé',
    'Pasistiebimas',
    'Rise',
    'Balerina kyla ant abiejų pėdų pagalvėlių, tada lėtai nuleidžia kulnus.',
    'The dancer rises onto the balls of both feet and slowly lowers her heels.',
  ],
  tendu: [
    'Battement tendu',
    'Kojos tiesimas',
    'Stretch',
    'Tiesi koja slysta į šoną. Ištempti pirštai liečia grindis ir grįžta atgal.',
    'One straight leg slides to the side. The pointed toes brush the floor on the way out and back.',
  ],
  passe: [
    'Passé',
    'Kojos pervedimas',
    'Passing step',
    'Vienos pėdos pirštai kyla ir praeina pro kitos kojos kelį. Kelis pasuktas į šoną.',
    'One foot lifts and passes by the other knee, with the raised knee pointing out.',
  ],
  arabesque: [
    'Arabesque',
    'Arabeska',
    'Arabesque',
    'Viena koja remiasi į grindis, kita tiesiama atgal. Ranka siekia pirmyn.',
    'One leg supports the dancer as the other stretches behind. One arm reaches forward.',
  ],
  saute: [
    'Sauté',
    'Šuoliukas',
    'Jump',
    'Balerina sulenkia kelius, pašoka ir minkštai nusileidžia vėl sulenkdama kelius.',
    'The dancer bends her knees, springs up and bends her knees again for a soft landing.',
  ],
  pirouette: [
    'Pirouette',
    'Piruetas',
    'Turn',
    'Balerina sukasi ant vienos kojos. Žvilgsnis greitai sugrįžta į tą patį tašką.',
    'The dancer spins on one leg. Her gaze quickly returns to the same spot.',
  ],
  port: [
    'Port de bras',
    'Rankų judesys',
    'Carriage of the arms',
    'Suapvalintos rankos kyla aukštyn, atsiveria į šalis ir švelniai nusileidžia.',
    'Rounded arms float up, open to the sides and gently lower.',
  ],
  curtsy: [
    'Révérence',
    'Nusilenkimas',
    'Curtsey',
    'Pelytė stato vieną pėdą už kitos ir nusilenkia, dėkodama žiūrovams.',
    'The dancer crosses one foot behind the other and bows to thank the audience.',
  ],
} satisfies Record<Step, string[]>

export function cue(seconds: number) {
  const pos = Math.max(0, (seconds - 0.08) / phraseDuration)
  const index = Math.min(routine.length - 1, Math.floor(pos))
  return { index, step: routine[index], progress: Math.min(1, pos - index) }
}
