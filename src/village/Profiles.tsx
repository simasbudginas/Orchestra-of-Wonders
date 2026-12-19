import { useState, lazy, Suspense } from 'react'
import { ArrowLeft, Check, Pencil, UserRoundPlus } from 'lucide-react'
import { Modal, useGame } from '../ui'
import { starCount, type Player, type Roster } from './players'
import Guide from './Guide'
import { journey, route } from './path'
import Avatar from './Avatar'
import './profiles.css'

const Transfer = lazy(() => import('./Transfer'))
type Props = {
  roster: Roster
  added: (player: Player) => void
  anonymous: boolean
  players: Player[]
  active: string
  choose: (id: string) => void
  edit: (name: string, avatar: number, id?: string) => void
}
export default function Profiles({ anonymous, players, active, choose, edit, roster, added }: Props) {
  const { t } = useGame()
  const [selected, select] = useState<string | undefined>(() =>
    anonymous && players.length === 1 ? active : undefined,
  )
  const [name, rename] = useState('')
  const [avatar, setAvatar] = useState(players.find((p) => p.id === active)?.avatar ?? 0)
  const labels = [
    t('Lapinas', 'Fox'),
    t('Kiškis', 'Rabbit'),
    t('Meškutis', 'Bear'),
    t('Pelytė', 'Mouse'),
    t('Pelėda', 'Owl'),
  ]
  const taken = (value: string) =>
    players.some((p) => p.id !== selected && p.name.toLowerCase() === value.toLowerCase())
  let suggestion = labels[avatar]
  for (let n = 2; taken(suggestion); n++) suggestion = labels[avatar] + ' ' + n
  const nickname = name.trim() || suggestion
  const conflict = taken(nickname)
  function begin(p?: Player) {
    select(p?.id || '')
    rename(anonymous && p?.id === active ? '' : p?.name || '')
    setAvatar(p?.avatar ?? players.length % 5)
  }
  const transfer = (
    <Suspense fallback={null}>
      <Transfer roster={roster} added={added} />
    </Suspense>
  )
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
                <strong>
                  {p.name}
                  <small>
                    {t('Mano kelias', 'My journey')} · {journey(p).count}/{route.length}
                  </small>
                </strong>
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
          {transfer}
        </div>
      ) : (
        <>
          <form
            className="musicians"
            onSubmit={(event) => {
              event.preventDefault()
              if (!conflict) edit(nickname, avatar, selected || undefined)
            }}
          >
            <div className="row-center">
              <p>{t('Pasirink draugą', 'Pick a friend')}</p>
              <Guide voice="profile" />
            </div>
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
            <label>
              {t('Vardas (nebūtina)', 'Nickname (optional)')}
              <input
                value={name}
                onChange={(e) => rename(e.target.value)}
                maxLength={18}
                autoComplete="off"
                placeholder={suggestion}
              />
            </label>
            {conflict && <span role="alert">{t('Šis vardas jau užimtas.', 'That name is taken.')}</span>}
            <small>
              {t(
                'Žvaigždutės ir pažanga lieka šioje naršyklėje.',
                'Your stars and progress stay in this browser.',
              )}
            </small>
            <div className="row-center">
              <button className="btn" type="button" onClick={() => select(undefined)}>
                <ArrowLeft />
                {t('Atgal', 'Back')}
              </button>
              <button className="btn primary" disabled={conflict}>
                <Check />
                {t('Išsaugoti', 'Save')}
              </button>
            </div>
          </form>
          {selected === active && anonymous && transfer}
        </>
      )}
    </Modal>
  )
}
