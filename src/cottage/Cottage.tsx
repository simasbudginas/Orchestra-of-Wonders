import { lazy, useEffect, useState } from 'react'
import { read, save } from '../save'
import { ReadyScene } from '../village/readiness'
import { restoreHouse } from './house'
import LivingRoom from './LivingRoom'
import './cottage.css'

const Dollhouse = lazy(() => import('./Dollhouse'))

type Player = { id: string; name: string; avatar: number; stars: number }
type Props = {
  home: () => void
  blocked: boolean
  player: Player
  profiles: () => void
  compose: (id?: string) => void
  listen: () => void
  discovery?: string
  dollhouse?: boolean
}

export default function Cottage({
  home,
  blocked,
  player,
  profiles,
  compose,
  listen,
  discovery,
  dollhouse,
}: Props) {
  const storage = 'room.' + player.id
  const [house, update] = useState(() => restoreHouse(read(storage, {}), player.stars))
  const [highlight, focusTune] = useState(discovery)
  const { active, rooms } = house
  useEffect(() => {
    save(storage, house)
  }, [storage, house])

  // The decoration activity keeps its original layouts. Its room selector
  // is independent of the last concert room and cannot paint over the stage.
  return (
    <ReadyScene place="cottage" picture={dollhouse ? '/village/room.webp' : '/rooms/' + active + '.webp'}>
      {dollhouse ? (
        <Dollhouse
          {...{ home, blocked, player, profiles, rooms }}
          changeLayout={(index, layout) =>
            update((prior) => ({
              ...prior,
              rooms: prior.rooms.map((room, i) => (i === index ? { ...room, layout } : room)),
            }))
          }
        />
      ) : (
        <LivingRoom
          key={active}
          {...{ house, update, home, blocked, compose, listen, highlight }}
          switchRoom={(next) => update((prior) => ({ ...prior, active: next }))}
          clearHighlight={() => focusTune(undefined)}
        />
      )}
    </ReadyScene>
  )
}
