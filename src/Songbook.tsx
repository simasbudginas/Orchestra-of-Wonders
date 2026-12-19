import { useEffect, useState } from 'react'
import { preloadArt } from './village/readiness'
import { Check } from 'lucide-react'
import { carols, languages, type Carol, type LyricLanguage } from './carols'
import { asset } from './assets'
import { time, useGame } from './ui'

const thumbnail = (song: Carol) => asset('/quick/songs/' + song.art + '.webp')

// Keep the stage artwork stable while singing, including after a failed
// network request. The already visible cover can stand in for its full scene.
export function useSongScene(song: Carol) {
  const [ready, setReady] = useState<{ song: Carol; url: string }>()
  useEffect(() => {
    let current = true
    const path = '/worlds/' + song.art + '.webp'
    void preloadArt(path)
      .then(
        (image) => image.src,
        () => thumbnail(song),
      )
      .then((url) => {
        if (current) setReady({ song, url })
      })
    return () => {
      current = false
    }
  }, [song])
  return ready?.song === song ? ready.url : undefined
}

type Props = {
  song: Carol
  choose: (index: number) => void
}

export function LyricPicker({
  song,
  lang,
  choose,
}: {
  song: Carol
  lang: LyricLanguage
  choose: (lang: LyricLanguage) => void
}) {
  const { t } = useGame()
  return (
    <div className="tabs lyric-picker" role="group" aria-label={t('Žodžių kalba', 'Lyrics language')}>
      {song.versions.map((v) => (
        <button
          key={v.code}
          aria-pressed={lang === v.lang}
          onClick={() => choose(v.lang)}
          title={
            (v.lang === song.original
              ? t('Originalo kalba', 'Original language')
              : t('Dainos versija', 'Lyric version')) +
            ' · ' +
            v.credit
          }
          lang={v.code}
        >
          {v.code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

// Use canonical titles and show the initial language of each song.
export default function Songbook({ song, choose }: Props) {
  const { t } = useGame()
  return (
    <div className="sing-songs" role="group" aria-label={t('Dainos', 'Songs')}>
      {carols.map((item, index) => (
        <button
          key={item.id}
          aria-pressed={item === song}
          aria-label={item.name}
          lang={languages[item.original]}
          onClick={() => {
            if (item !== song) choose(index)
          }}
        >
          <img src={thumbnail(item)} alt="" />
          <span>{item.name}</span>
          <small>
            {languages[item.original].toUpperCase()} · {time(item.duration)}
          </small>
          {item === song && <Check size={17} aria-hidden />}
        </button>
      ))}
    </div>
  )
}
