import { Check } from 'lucide-react'
import { carols } from './carols'
import { asset } from './assets'
import type { Lang } from './save'
import { time, useGame } from './ui'

type Props = {
  song: (typeof carols)[number]
  lang: Lang
  choose: (index: number) => void
}

// Use the same song order, artwork and localised titles for both stages.
export default function Songbook({ song, lang, choose }: Props) {
  const { t } = useGame()
  return (
    <div className="sing-songs" role="group" aria-label={t('Dainos', 'Songs')}>
      {carols.map((item, index) => (
        <button
          key={item.id}
          aria-pressed={item === song}
          aria-label={item.title[lang]}
          lang={lang ? 'en' : 'lt'}
          onClick={() => {
            if (item !== song) choose(index)
          }}
        >
          <img src={asset('/worlds/' + item.id + '.webp')} alt="" />
          <span>{item.title[lang]}</span>
          <small>{time(item.duration)}</small>
          {item === song && <Check size={17} aria-hidden />}
        </button>
      ))}
    </div>
  )
}
