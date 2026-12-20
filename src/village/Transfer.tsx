import { useState, useRef } from 'react'
import { Download, FolderOpen, Check, X } from 'lucide-react'
import { useGame } from '../ui'
import { starCount, type Player, type Roster } from './players'
import { limit, installCopy, pack, unpack, type Backup } from './transfer'

export default function Transfer({ roster, added }: { roster: Roster; added: (player: Player) => void }) {
  const { t, s, set } = useGame()
  const file = useRef<HTMLInputElement>(null)
  const [backup, preview] = useState<Backup>()
  const [settings, include] = useState(false)
  const [error, warn] = useState('')
  const player = roster.players.find((v) => v.id === roster.active)!
  function download() {
    try {
      const data = JSON.stringify(pack(player, s))
      const blob = new Blob([data], { type: 'application/json' })
      if (blob.size > limit) throw Error()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'Orchestra-' + new Date().toISOString().slice(0, 10) + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      warn('')
    } catch {
      warn(t('Nepavyko sukurti kopijos.', 'Could not save this profile.'))
    }
  }
  async function load(data: File) {
    preview(undefined)
    include(false)
    warn('')
    try {
      if (data.size > limit) throw Error()
      preview(unpack(await data.text()))
    } catch {
      warn(
        t(
          'Netinkamas failas arba versija. Pasirink žaidimo JSON kopiją.',
          'Invalid file or version. Choose an exported JSON profile.',
        ),
      )
    }
  }
  const base = backup?.player.name || t('Muzikantas', 'Musician')
  let name = base
  for (let n = 2; roster.players.some((p) => p.name.toLowerCase() === name.toLowerCase()); n++)
    name = base.slice(0, 14) + ' ' + n
  function confirm() {
    if (!backup) return
    try {
      const next = installCopy(backup, roster, name)
      if (settings) set(backup.settings)
      added(next)
    } catch {
      warn(t('Nepakanka vietos arba naršyklė neleidžia išsaugoti.', 'Storage full or unavailable.'))
    }
  }
  return (
    <section className="transfer">
      <strong>{t('Perkelti profilį', 'Transfer profile')}</strong>
      {!backup ? (
        <>
          <small>
            {t(
              'Failas su vardu, kūriniais ir pažanga lieka tavo įrenginyje.',
              'The file contains your nickname, pieces and progress. It stays on your device.',
            )}
          </small>
          <div className="row-center">
            <button className="btn" onClick={download}>
              <Download />
              {t('Kopija', 'Export')}
            </button>
            <button className="btn" onClick={() => file.current?.click()}>
              <FolderOpen />
              {t('Įkelti', 'Import')}
            </button>
          </div>
          <input
            ref={file}
            hidden
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const chosen = e.target.files?.[0]
              if (chosen) void load(chosen)
              e.target.value = ''
            }}
          />
        </>
      ) : (
        <>
          <b>
            {name} · ★ {starCount(backup.player)} · {t('Kūriniai', 'Pieces')} {backup.composer.saved.length}
            <br />
            {t('Rekordai', 'Records')} {Object.keys(backup.records).length} ·{' '}
            {t('Rasos takas', 'Dewdrop trail')} · {t('Lygis', 'Level')} {backup.trail.level}
          </b>
          <small>
            {t(
              'Sukursime naują profilį. Visi kiti profiliai liks.',
              'We will add a new profile and keep all existing profiles.',
            )}
          </small>
          <label>
            <input type="checkbox" checked={settings} onChange={() => include(!settings)} />
            {t(
              'Pakeisti šio įrenginio nustatymus failo nustatymais',
              'Replace device settings with those in the file',
            )}
          </label>
          <div className="row-center">
            <button className="btn" onClick={() => preview(undefined)}>
              <X />
              {t('Atšaukti', 'Cancel')}
            </button>
            <button className="btn primary" onClick={confirm}>
              <Check />
              {t('Pridėti', 'Add')}
            </button>
          </div>
        </>
      )}
      {error && <small role="alert">{error}</small>}
    </section>
  )
}
