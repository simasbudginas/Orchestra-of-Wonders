import {
  BookOpen,
  Church,
  Drama,
  Drum,
  Flower2,
  Hammer,
  House,
  MicVocal,
  MoonStar,
  Piano,
  Tent,
  Footprints,
  type LucideIcon,
} from 'lucide-react'
import type { Place, Journey } from './players'

export type Landmark = {
  name: [string, string]
  x: number
  y: number
  icon: LucideIcon
  color: string
  original?: number
}
export const stops: Record<Place, Landmark> = {
  trail: { name: ['Rasos takas', 'Dewdrop trail'], x: 41, y: 40, icon: Footprints, color: '#086b62' },
  library: { name: ['Pelėdos biblioteka', 'Owl’s Library'], x: 21, y: 30, icon: BookOpen, color: '#166361' },
  orchestra: {
    name: ['Magiškasis orkestras', 'Magical Orchestra'],
    x: 53,
    y: 30,
    icon: Church,
    color: '#263485',
    original: 0,
  },
  karaoke: {
    name: ['Kalėdinė karaokė', 'Christmas Karaoke'],
    x: 84,
    y: 27,
    icon: MicVocal,
    color: '#932b43',
    original: 2,
  },
  workshop: { name: ['Lapino dirbtuvės', 'Fox’s Workshop'], x: 13, y: 57, icon: Hammer, color: '#88431b' },
  academy: {
    name: ['Natų akademija', 'Note Academy'],
    x: 39,
    y: 57,
    icon: Flower2,
    color: '#863f90',
    original: 4,
  },
  studio: {
    name: ['Šokių studija', 'Dance Studio'],
    x: 64,
    y: 57,
    icon: Drama,
    color: '#aa3460',
    original: 3,
  },
  beat: {
    name: ['Ritmo nuotykis', 'Rhythm Adventure'],
    x: 88,
    y: 58,
    icon: Drum,
    color: '#47298e',
    original: 1,
  },
  cottage: { name: ['Muzikanto namai', 'Musician’s Home'], x: 13, y: 89, icon: House, color: '#336038' },
  lake: { name: ['Mėnulio ežeras', 'Moon Lake'], x: 38, y: 91, icon: MoonStar, color: '#116179' },
  family: { name: ['Šeimos žaidimai', 'Family Games'], x: 61, y: 89, icon: Tent, color: '#9e275e' },
  composer: {
    name: ['Kompozitoriaus studija', 'Composer’s Studio'],
    x: 87,
    y: 90,
    icon: Piano,
    color: '#3b3181',
  },
}
export const locations = Object.keys(stops) as Place[]
export const tasks: Record<Journey, [string, string]> = {
  academy: ['Užbaik vieną natų pamoką', 'Finish one music lesson'],
  composer: ['Sukurk ir išsaugok melodiją', 'Write and save a tune'],
  library: ['Užbaik istoriją arba viktoriną', 'Finish a story or the library quiz'],
  workshop: ['Sutaisyk lyrą ir pagrok melodiją', 'Repair a lyre and play its tune'],
  lake: ['Įžieb keturias ežero žvaigždes', 'Light four stars on the lake'],
  orchestra: ['Išklausyk visą koncertą', 'Listen to a full concert'],
  beat: ['Užbaik kūrinį ir pataikyk į ritmą', 'Finish a song and hit a beat'],
  studio: ['Peržiūrėk baletą arba įveik spėlionę', 'Watch the ballet or finish the quiz'],
  karaoke: ['Sudainuok kalėdinę dainą', 'Sing a Christmas song'],
}
