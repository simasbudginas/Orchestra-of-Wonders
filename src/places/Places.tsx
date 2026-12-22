import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Star } from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { asset } from '../assets'
import { SoundButton, SettingsButton, Fullscreen } from '../Menu'
import Library from './Library'
import Workshop from './Workshop'
import Lake from './Lake'
import './places.css'

export type ActivityProps = {
  libraryTab?: 'quiz' | 'mystery'
  continuePath?: () => void
  blocked: boolean
  onComplete: (task?: string) => void
}
const stops = {
  lake: { title: ['Mėnulio ežeras', 'Moon Lake'], image: 'night', Activity: Lake },
  workshop: { title: ['Lapino dirbtuvės', 'Fox’s Workshop'], image: 'workshop', Activity: Workshop },
  library: { title: ['Pelėdos biblioteka', 'Owl’s Library'], image: 'joy', Activity: Library },
}
type Props = ActivityProps & { place: keyof typeof stops; home: () => void }

export default function Places({ libraryTab, place, home, blocked, onComplete, continuePath }: Props) {
  const { s, t } = useGame()
  const { title, image, Activity } = stops[place]
  const [prize, mark] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !blocked && !document.querySelector('dialog[open]')) home()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [home, blocked])
  useEffect(() => () => clearTimeout(timer.current), [])
  function done(task?: string) {
    clearTimeout(timer.current)
    mark(true)
    timer.current = window.setTimeout(() => mark(false), 3200)
    onComplete(task)
  }
  return (
    <main
      className={'pl-stop pl-' + place}
      style={{
        backgroundImage:
          'url(' + asset((place === 'workshop' ? '/village/' : '/worlds/') + image + '.webp') + ')',
      }}
    >
      <header>
        <div className="row">
          <IconButton title={t('Grįžti', 'Back')} onClick={home}>
            <ArrowLeft />
          </IconButton>
          {prize && (
            <span className="pl-earned" role="status">
              <Star size={20} fill="currentColor" />
              {t('Puiku!', 'Well done!')}
            </span>
          )}
        </div>
        <h1>{title[s.lang]}</h1>
        <div className="row">
          <SoundButton />
          <Fullscreen />
          <SettingsButton />
        </div>
      </header>
      <Activity libraryTab={libraryTab} continuePath={continuePath} blocked={blocked} onComplete={done} />
    </main>
  )
}
