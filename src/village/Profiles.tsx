import { useState } from 'react'
import { ArrowLeft, Check, Pencil, UserRoundPlus } from 'lucide-react'
import { Modal, useGame } from '../ui'
import { starCount, type Player } from './players'
import Avatar from './Avatar'
import './profiles.css'

type Props = {
  players: Player[]
  active: string
  choose: (id: string) => void
  edit: (name: string, avatar: number, id?: string) => void
}
export default function Profiles({ players, active, choose, edit }: Props) {
  const { t } = useGame()
  const [selected, select] = useState<string>()
  const [name, rename] = useState('')
  const [avatar, setAvatar] = useState(0)
  const labels = [
    t('Lapinas', 'Fox'),
    t('Kiškis', 'Rabbit'),
    t('Meškutis', 'Bear'),
    t('Pelytė', 'Mouse'),
    t('Pelėda', 'Owl'),
  ]
  const conflict = players.some(
    (p) => p.id !== selected && p.name.toLowerCase() === name.trim().toLowerCase(),
  )
  function begin(p?: Player) {
    select(p?.id || '')
    rename(p?.name || '')
    setAvatar(p?.avatar ?? players.length % 5)
  }
  return (
    <Modal
      title={
        selected === undefined
          ? t('Muzikantai', 'Musicians')
          : selected
            ? t('Mano profilis', 'My profile')
            : t('Naujas muzikantas', 'New musician')
      }
    >
      {selected === undefined ? (
        <div className="musicians">
          <p>
            {t(
              'Pasirink, kas gros. Kiekvienas turi savo kūrinius, namus ir žvaigždutes.',
              'Choose who will play. Each musician has their own music, home and stars.',
            )}
          </p>
          {players.map((p) => (
            <div className="musician-row" key={p.id}>
              <button onClick={() => choose(p.id)} aria-pressed={p.id === active}>
                <span>
                  <Avatar avatar={p.avatar} />
                </span>
                <strong>{p.name}</strong>
                {active === p.id && <Check size={18} />}
                <b>★ {starCount(p)}</b>
              </button>
              <button
                aria-label={t('Keisti profilį', 'Edit profile') + ' · ' + p.name}
                onClick={() => begin(p)}
              >
                <Pencil size={19} />
              </button>
            </div>
          ))}
          <button className="btn primary" onClick={() => begin()}>
            <UserRoundPlus />
            {t('Pridėti muzikantą', 'Add musician')}
          </button>
          <small>
            {t('Profiliai išsaugomi tik šioje naršyklėje.', 'Profiles are stored in this browser only.')}
          </small>
        </div>
      ) : (
        <form
          className="musicians"
          onSubmit={(event) => {
            event.preventDefault()
            if (!conflict && name.trim()) edit(name.trim(), avatar, selected || undefined)
          }}
        >
          <label>
            {t('Slapyvardis', 'Nickname')}
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => rename(e.target.value)}
              maxLength={18}
              autoComplete="off"
              placeholder={t('Įrašyk vardą', 'Type a name')}
            />
          </label>
          {conflict && <span role="alert">{t('Šis vardas jau užimtas.', 'That name is taken.')}</span>}
          <div className="musician-portraits">
            {labels.map((label, i) => (
              <button
                type="button"
                key={label}
                aria-label={label}
                aria-pressed={avatar === i}
                onClick={() => setAvatar(i)}
              >
                <Avatar avatar={i} />
              </button>
            ))}
          </div>
          <div className="row-center">
            <button className="btn" type="button" onClick={() => select(undefined)}>
              <ArrowLeft />
              {t('Atgal', 'Back')}
            </button>
            <button className="btn primary" disabled={!name.trim() || conflict}>
              <Check />
              {t('Išsaugoti', 'Save')}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
