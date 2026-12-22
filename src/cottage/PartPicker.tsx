import { useState } from 'react'
import { Check, Crown, Drum, Music2, AudioLines, Play, RotateCcw, Volume2 } from 'lucide-react'
import { Modal, useGame } from '../ui'
import { animals, choices, type Member } from './band'
import { assignPart, availableParts, drum, rhythmLeader, rolesFor, type Principal } from './parts'
import Artist from './Artist'

const tabs = {
  theme: {
    icon: Crown,
    title: ['Melodija', 'Melody'],
    prompt: ['Kas gros pagrindinę melodiją?', 'Who will play the melody?'],
  },
  answer: {
    icon: Music2,
    title: ['Antras balsas', 'Second voice'],
    prompt: ['Kas atsakys melodijai?', 'Who will answer the tune?'],
  },
  bass: {
    icon: AudioLines,
    title: ['Bosas', 'Bass'],
    prompt: ['Kas gros boso partiją?', 'Who will play the bass line?'],
  },
  beat: {
    icon: Drum,
    title: ['Ritmas', 'Rhythm'],
    prompt: ['Kas išmuš melodijos ritmą?', 'Who will tap the rhythm of the tune?'],
  },
} as const

type Props = {
  members: Member[]
  update: (next: Member[]) => void
  preview: (next: Member[], index: number) => void
  stop: () => void
  close: () => void
  perform?: () => void
}
export default function PartPicker({ members, update, preview, stop, close, perform }: Props) {
  const { s, t } = useGame()
  const available = availableParts(members)
  const [part, pick] = useState<Principal>(available[0])
  const roles = rolesFor(members)
  const rhythm = rhythmLeader(members)
  const chosen = part === 'beat' ? rhythm : roles.indexOf(part)
  const options = members.flatMap((m, i) => (drum(m.instrument) === (part === 'beat') ? [i] : []))
  return (
    <Modal title={t('Kas ką gros?', 'Who plays each part?')} onClose={close}>
      <div className="casting">
        <nav aria-label={t('Partijos', 'Parts')}>
          {available.map((id) => {
            const { icon: Icon, title } = tabs[id]
            return (
              <button
                key={id}
                data-part={id}
                aria-pressed={id === part}
                onClick={() => {
                  stop()
                  pick(id)
                }}
              >
                <Icon />
                {title[s.lang]}
              </button>
            )
          })}
        </nav>
        <p>{tabs[part].prompt[s.lang]}</p>
        <div className="casting-seats">
          {options.map((i) => {
            const m = members[i]
            const name = m.name.trim() || animals[m.animal][s.lang]
            const role = roles[i]
            const line =
              i === rhythm
                ? tabs.beat.title[s.lang]
                : role === 'theme' || role === 'bass' || role === 'answer'
                  ? tabs[role].title[s.lang]
                  : t('Pritaria', 'Accompaniment')
            return (
              <button
                key={i}
                data-performer={i}
                aria-pressed={i === chosen}
                onClick={() => {
                  const next = assignPart(members, i, part)
                  update(next)
                  preview(next, i)
                }}
              >
                <span className="casting-portrait">
                  <Artist {...m} action="idle" portrait reduced />
                </span>
                <span className="casting-label">
                  <strong>{name}</strong>
                  <small>{choices[m.instrument].name[s.lang]}</small>
                  <b>{line}</b>
                </span>
                {i === chosen ? <Check /> : perform && <Volume2 />}
              </button>
            )
          })}
        </div>
        {options.length === 1 && (
          <small>
            {t('Daugiau draugų pakviesi per „Kas gros?“.', 'Invite more friends in “Who will play?”.')}
          </small>
        )}
        <footer>
          <button
            className="btn"
            disabled={!members.some((m) => m.part)}
            onClick={() => {
              stop()
              update(members.map(({ part, ...m }) => m))
            }}
          >
            <RotateCcw />
            {t('Automatiškai', 'Auto')}
          </button>
          {perform ? (
            <button className="btn primary" onClick={perform}>
              <Play fill="currentColor" />
              {t('Groti kartu', 'Play together')}
            </button>
          ) : (
            <button className="btn primary" onClick={close}>
              <Check />
              {t('Pasirinkau', 'Done')}
            </button>
          )}
        </footer>
      </div>
    </Modal>
  )
}
