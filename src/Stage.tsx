import { asset } from './assets.ts'
import { useEffect, useRef, useState } from 'react'
import { Music2, VolumeX } from 'lucide-react'
import { instruments } from './instruments'
import { concert, type StageProps } from './stage/concert'
import './stage/stage.css'

/** One WebGL session per song and graphics setting. Controls update in place. */
export default function Stage(props: StageProps) {
  return <Performance key={props.song.id + '-' + props.quality} {...props} />
}

function Performance(props: StageProps) {
  const { song, lang, muted, onPick } = props
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const settings = useRef(props)
  const [flat, setFlat] = useState(false)
  const [attempt, retry] = useState(0)
  settings.current = props
  useEffect(() => {
    if (flat) return
    const surface = canvas.current!
    const fallback = () => setFlat(true)
    surface.addEventListener('webglcontextlost', fallback)
    let dispose: (() => void) | undefined
    try {
      dispose = concert(surface, labels.current!, () => settings.current)
    } catch (error) {
      console.warn('Using 2D orchestra', error)
      fallback()
    }
    return () => {
      surface.removeEventListener('webglcontextlost', fallback)
      dispose?.()
    }
  }, [flat, attempt])

  return (
    <div
      className={'orchestra-stage' + (flat ? ' stage-flat' : '')}
      style={{ backgroundImage: 'url(' + asset('/worlds/' + song.id + '.webp') + ')' }}
    >
      {!flat && <canvas key={attempt} ref={canvas} aria-hidden="true" />}
      <div ref={labels} className="stage-tags">
        {song.parts.map(({ id }) => (
          <button
            key={id}
            type="button"
            className={'stage-tag' + (muted.includes(id) ? ' muted' : '')}
            onClick={() => onPick(id)}
            aria-label={instruments[id].name[lang]}
          >
            {flat && <img src={asset('/thumbs/' + id + '.webp')} alt="" />}
            {muted.includes(id) ? <VolumeX size={17} /> : !flat && <Music2 size={17} />}
            <span>{instruments[id].name[lang]}</span>
          </button>
        ))}
        {flat && (
          <button
            className="stage-retry"
            type="button"
            onClick={() => {
              retry((i) => i + 1)
              setFlat(false)
            }}
          >
            {lang === 0 ? '2D · Bandyti 3D dar kartą' : '2D · Retry 3D'}
          </button>
        )}
      </div>
    </div>
  )
}
