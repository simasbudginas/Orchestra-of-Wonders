// Avoid pulling the story scripts or the music catalogue into the village.
import { timings } from './narration'
import tracks from './markers-lt.json'
export const storyCount = Object.keys(timings).length + Object.keys(tracks).length
