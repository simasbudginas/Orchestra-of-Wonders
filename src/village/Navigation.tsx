import { ArrowLeft, Map, House, StepForward } from 'lucide-react'
import { useGame } from '../ui'
import Avatar from './Avatar'
import './navigation.css'

export default function Navigation({
  back,
  map,
  home,
  next,
}: {
  back: () => void
  map: () => void
  home: () => void
  next?: () => void
}) {
  const { t, player, open } = useGame()
  return (
    <nav className="travel" aria-label={t('Kelionė', 'Travel')}>
      <button onClick={back}>
        <ArrowLeft />
        {t('Atgal', 'Back')}
      </button>
      <button onClick={map}>
        <Map />
        {t('Žemėlapis', 'Map')}
      </button>
      <button
        className="travel-profile"
        onClick={() => open('musicians')}
        aria-label={t('Keisti žaidėją', 'Switch player') + ' · ' + player.name}
      >
        <span>
          <Avatar avatar={player.avatar} />
        </span>
        {t('Žaidėjas', 'Player')}
      </button>
      <button onClick={home}>
        <House />
        {t('Pradžia', 'Home')}
      </button>
      {next && (
        <button className="forward" onClick={next}>
          <StepForward />
          {t('Toliau', 'Continue')}
        </button>
      )}
    </nav>
  )
}
