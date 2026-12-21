import { lazy, Suspense, useState } from 'react'
import { ArrowLeft, Check, FolderOpen, Pencil, Play, Plus, Star } from 'lucide-react'
import { asset } from '../assets'
import { Language } from '../Menu'
import { Modal, useGame } from '../ui'
import { profileName, starCount, type Player, type Roster } from './players'
import Guide from './Guide'
import { journey, route } from './path'
import Avatar from './Avatar'
import './profiles.css'

const Transfer = lazy(() => import('./Transfer'))
type Props = {
  roster: Roster
  added: (player: Player) => void
  startup: boolean
  fresh: boolean
  players: Player[]
  choose: (id: string) => void
  edit: (name: string, avatar: number, id?: string) => void
}

export default function Profiles({ players, startup, fresh, choose, edit, roster, added }: Props) {
  const { t, s, close } = useGame()
  const { active } = roster
  const [selected, select] = useState<string | undefined>(fresh ? active : undefined)
  const [name, rename] = useState('')
  const [avatar, setAvatar] = useState(fresh ? 3 : 0)
  const [importing, showImport] = useState(false)
  const labels = [
    t('Lapinas', 'Fox'),
    t('Kiškis', 'Rabbit'),
    t('Meškutis', 'Bear'),
    t('Pelytė', 'Mouse'),
    t('Pelėda', 'Owl'),
  ]
  const { nickname, suggestion, conflict } = profileName(players, name, labels[avatar], selected)
  function begin(p?: Player) {
    select(p?.id || '')
    rename(p?.name || '')
    const unused = labels.findIndex((_, i) => !players.some((p) => p.avatar === i))
    setAvatar(p?.avatar ?? (unused < 0 ? players.length % labels.length : unused))
  }
  function back() {
    if (selected !== undefined && !fresh) select(undefined)
    else close()
  }
  const editing = selected && !fresh
  const title =
    selected === undefined || fresh
      ? startup
        ? t('Kas šiandien žaidžia?', 'Who’s playing today?')
        : t('Kas žaidžia?', 'Who’s playing?')
      : editing
        ? t('Keisti profilį', 'Edit profile')
        : t('Naujas žaidėjas', 'New player')
  const transfer = (
    <Suspense fallback={<p role="status">{t('Ruošiame…', 'Getting ready…')}</p>}>
      <Transfer roster={fresh ? { active: '', players: [] } : roster} added={added} importOnly={startup} />
    </Suspense>
  )
  const content =
    selected === undefined ? (
      <div className="musicians">
        <div className="profile-cast">
          {players.map((p) => (
            <div className="profile-seat" key={p.id}>
              <button
                className="profile-pick"
                data-player={p.id}
                onClick={() => choose(p.id)}
                aria-pressed={!startup ? p.id === active : undefined}
              >
                <span className="portrait-frame">
                  <Avatar avatar={p.avatar} />
                  <b>
                    <Star fill="currentColor" size={15} /> {starCount(p)}
                  </b>
                </span>
                <strong>{p.name}</strong>
                <small>
                  {t('Mano kelias', 'My journey')} · {journey(p).count}/{route.length}
                </small>
              </button>
              {!startup && (
                <button
                  className="profile-pencil"
                  aria-label={t('Keisti profilį', 'Edit profile') + ' · ' + p.name}
                  onClick={() => begin(roster.players.find((v) => v.id === p.id))}
                >
                  <Pencil size={17} />
                </button>
              )}
            </div>
          ))}
          <button className="profile-pick profile-add" onClick={() => begin()}>
            <span className="portrait-frame">
              <Plus strokeWidth={2} aria-hidden />
            </span>
            <strong>{t('Pridėti žaidėją', 'Add player')}</strong>
          </button>
        </div>
        <p className="profile-tip">
          {t(
            'Kiekvienas turi savo namus, kūrinius ir žvaigždutes.',
            'Everyone has their own home, music and stars.',
          )}
        </p>
        {!startup && transfer}
      </div>
    ) : (
      <form
        className="musicians"
        onSubmit={(event) => {
          event.preventDefault()
          if (!conflict) edit(nickname, avatar, selected || undefined)
        }}
      >
        <div className="row-center">
          <p>{t('Pasirink draugą', 'Pick a friend')}</p>
          <Guide voice="profile" blocked={importing} />
        </div>
        <div className="musician-portraits">
          {labels.map((label, i) => (
            <button
              type="button"
              key={label}
              className="portrait-frame"
              aria-label={label}
              aria-pressed={avatar === i}
              onClick={() => setAvatar(i)}
            >
              <Avatar avatar={i} />
              {avatar === i && (
                <span className="portrait-chosen">
                  <Check size={18} />
                </span>
              )}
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
        {editing && (
          <small>
            {t('Keiti vardą ir portretą. Pažanga liks.', 'Your name and portrait change. Progress stays.')}
          </small>
        )}
        <div className="row-center">
          {!fresh && (
            <button className="btn" type="button" onClick={back}>
              <ArrowLeft />
              {t('Atgal', 'Back')}
            </button>
          )}
          <button className="btn primary" type="submit" disabled={conflict}>
            {editing ? <Check /> : <Play fill="currentColor" size={20} />}
            {editing ? t('Išsaugoti', 'Save') : t('Žaisti', 'Play')}
          </button>
        </div>
      </form>
    )
  if (!startup)
    return (
      <Modal title={title} onClose={back}>
        {content}
      </Modal>
    )
  return (
    <main className="profile-welcome">
      <header>
        <img
          src={asset(s.lang ? '/quick/english.webp' : '/quick/logo.webp')}
          alt={t('Stebuklų orkestras', 'Orchestra of Wonders')}
        />
        <Language />
      </header>
      <section>
        <h1>{title}</h1>
        {content}
      </section>
      <footer>
        <span>{t('Profiliai saugomi šioje naršyklėje.', 'Profiles are saved in this browser.')}</span>
        <button onClick={() => showImport(true)}>
          <FolderOpen size={18} />
          {t('Įkelti profilį', 'Import profile')}
        </button>
      </footer>
      {importing && (
        <Modal title={t('Įkelti profilį', 'Import profile')} onClose={() => showImport(false)}>
          {transfer}
        </Modal>
      )}
    </main>
  )
}
