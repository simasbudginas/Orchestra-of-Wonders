import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Star } from 'lucide-react'
import { useGame, IconButton } from '../ui'
import { asset } from '../assets'
import { SoundButton, SettingsButton, Fullscreen } from '../Menu'
import Library from './Library'
import Workshop from './Workshop'
import Lake from './Lake'
import './places.css'

export type ActivityProps = { blocked: boolean; onComplete: () => void }
const stops = {
  lake: { title: ['Mėnulio ežeras', 'Moon Lake'], image: 'night', Activity: Lake },
  workshop: { title: ['Lapino dirbtuvės', 'Fox’s Workshop'], image: 'spring', Activity: Workshop },
  library: { title: ['Pelėdos biblioteka', 'Owl’s Library'], image: 'joy', Activity: Library },
}
type Props = ActivityProps & { place: keyof typeof stops; home: () => void }

export default function Places({ place, home, blocked, onComplete }: Props) {
  const { s, t } = useGame()
  const { title, image, Activity } = stops[place]
  const [prize, mark] = useState(false)
  const awarded = useRef(false)
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !blocked) home()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [home, blocked])
  useEffect(() => {
    awarded.current = false
    mark(false)
  }, [place])
  function done() {
    if (awarded.current) return
    awarded.current = true
    mark(true)
    onComplete()
  }
  return (
    <main
      className={'pl-stop pl-' + place}
      style={{ backgroundImage: 'url(' + asset('/worlds/' + image + '.webp') + ')' }}
    >
      <header>
        <div className="row">
          <IconButton title={t('Grįžti į žemėlapį', 'Back to map')} onClick={home}>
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
      <Activity blocked={blocked} onComplete={done} />
    </main>
  )
}
