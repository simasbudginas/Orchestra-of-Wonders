import { useEffect, useState, type ReactNode } from 'react'
import { RotateCcw, Music2 } from 'lucide-react'
import { useGame } from '../ui'
import { asset } from '../assets'
import { read } from '../save'
import { stops } from './destinations'
import type { Place } from './players'

// Keep a few decoded textures alive across the transition to the activity.
// Failed requests are evicted so Retry really makes another request.
const images = new Map<string, Promise<HTMLImageElement>>()
export function preloadArt(path: string) {
  const prior = images.get(path)
  if (prior) return prior
  const image = new Image()
  image.src = asset(path)
  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Scene timeout')), 25000)
    image
      .decode()
      .then(() => resolve(image), reject)
      .finally(() => clearTimeout(timeout))
  })
  images.set(path, pending)
  pending.catch(() => {
    if (images.get(path) === pending) images.delete(path)
  })
  if (images.size > 9) images.delete(images.keys().next().value!)
  return pending
}
export function mapArt(
  weather = read('valley', { season: 1, time: 0, rain: false }),
  hour = new Date().getHours(),
) {
  const night = weather.time === 0 ? hour >= 20 || hour < 6 : weather.time === 2
  return '/village/' + (weather.season === 3 ? 'snow' : night ? 'night' : 'valley') + '.webp'
}
export const sceneArt: Partial<Record<Place, string>> = {
  studio: '/theatre.webp',
  workshop: '/village/workshop.webp',
  cottage: '/village/room.webp',
  library: '/worlds/joy.webp',
  lake: '/worlds/night.webp',
  trail: '/worlds/spring.webp',
  family: '/worlds/cancan.webp',
}

export function SceneLoading({ place, retry }: { place?: Place; retry?: () => void }) {
  const { s, t } = useGame()
  return (
    <section className="scene-loading" role={retry ? 'alert' : 'status'} aria-live="polite">
      <div>
        <Music2 size={42} className={retry ? '' : 'loader'} />
        <h2>{place ? stops[place].name[s.lang] : t('Stebuklų orkestras', 'Orchestra of Wonders')}</h2>
        {retry ? (
          <>
            <p>
              {t(
                'Nepavyko įkelti vaizdo. Patikrink ryšį.',
                'Could not load the scene. Check your connection.',
              )}
            </p>
            <button className="btn primary" onClick={retry}>
              <RotateCcw />
              {t('Bandyti dar kartą', 'Retry')}
            </button>
          </>
        ) : (
          <p>{t('Ruošiame sceną…', 'Getting the stage ready…')}</p>
        )}
      </div>
    </section>
  )
}

export function ReadyScene({
  picture,
  place,
  children,
  exit,
}: {
  picture?: string
  place?: Place
  children: ReactNode
  exit?: () => void
}) {
  const { t } = useGame()
  const [state, set] = useState<{ path: string; ok: boolean }>()
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!picture) return
    let current = true
    const complete = (ok: boolean) => {
      if (current) set({ path: picture, ok })
    }
    const paths = [picture]
    if (place === 'family')
      paths.push(...['fox', 'carol', 'rabbit', 'cards'].map((name) => '/quick/' + name + '.webp'))
    void Promise.all(paths.map(preloadArt)).then(
      () => complete(true),
      () => complete(false),
    )
    return () => {
      current = false
    }
  }, [picture, attempt, place])
  if (!picture || (state?.path === picture && state.ok)) return children
  return (
    <>
      {exit && (
        <button style={{ position: 'fixed', top: 10, left: 10, zIndex: 1 }} className="btn" onClick={exit}>
          {t('Pradžia', 'Home')}
        </button>
      )}
      <SceneLoading
        place={place}
        retry={
          state?.path === picture
            ? () => {
                set(undefined)
                retry((n) => n + 1)
              }
            : undefined
        }
      />
    </>
  )
}
