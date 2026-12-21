import { useState } from 'react'
import { Check, Music2, Palette, PawPrint, Plus, UserRoundMinus, Volume2 } from 'lucide-react'
import { Modal, useGame } from '../ui'
import { families } from '../instruments'
import { asset } from '../assets'
import { addFriend, animals, choices, maxBand, swatches, type Member } from './band'
import Artist from './Artist'

type Props = {
  initial: number
  members: Member[]
  update: (members: Member[]) => void
  preview: (id: number) => void
  close: () => void
}
export default function BandPicker({ initial, members, update, preview, close }: Props) {
  const { s, t, set } = useGame()
  const [index, pick] = useState(initial)
  const [section, browse] = useState(0)
  const friend = members[index]
  const [family, select] = useState(choices[friend.instrument].family)
  const label = (member: Member) => member.name.trim() || animals[member.animal][s.lang]
  const instrument = choices[friend.instrument].name[s.lang]
  function change(values: Partial<Member>) {
    update(members.map((item, i) => (index === i ? { ...item, ...values } : item)))
  }
  function focus(next: number) {
    pick(next)
    select(choices[members[next].instrument].family)
  }
  function add() {
    const next = addFriend(members)
    pick(members.length)
    select(choices[next.instrument].family)
    update([...members, next])
    browse(0)
  }
  return (
    <Modal
      title={t('Kas gros?', 'Who will play?') + '  ·  ' + members.length + '/' + maxBand}
      wide
      onClose={close}
    >
      <div className="band-picker">
        {(s.mute || !s.volume) && (
          <button className="btn" onClick={() => set({ mute: false, volume: s.volume || 0.6 })}>
            <Volume2 />
            {t('Įjungti garsą', 'Unmute')}
          </button>
        )}
        <div className="band-line" role="group" aria-label={t('Mano muzikantai', 'My musicians')}>
          {members.map((m, i) => (
            <button
              key={i}
              data-seat={i}
              aria-pressed={i === index}
              title={label(m)}
              aria-label={label(m)}
              onClick={() => focus(i)}
            >
              <Artist {...m} action="idle" portrait reduced />
            </button>
          ))}
          {members.length < maxBand && (
            <button
              className="invite"
              onClick={add}
              aria-label={t('Pakviesk muzikantą', 'Invite a musician')}
            >
              <Plus />
            </button>
          )}
        </div>
        <section className="band-body">
          <aside>
            <button
              className="band-show"
              title={t('Paklausyk', 'Listen')}
              aria-label={t('Paklausyk', 'Listen') + ' · ' + instrument}
              onClick={() => preview(friend.instrument)}
            >
              <Artist {...friend} action="play" reduced={s.reduced} />
              <Volume2 />
            </button>
            <div className="band-identity">
              <input
                maxLength={20}
                autoComplete="off"
                placeholder={animals[friend.animal][s.lang]}
                value={friend.name}
                onChange={(e) => change({ name: e.target.value })}
                aria-label={t('Muzikanto vardas', 'Musician’s name')}
              />
              <button onClick={() => browse(1)}>
                <Music2 size={16} /> {instrument}
              </button>
            </div>
          </aside>
          <div className="band-pages">
            <div className="band-switch">
              {[PawPrint, Music2, Palette].map((Icon, i) => (
                <button key={i} data-section={i} aria-pressed={section === i} onClick={() => browse(i)}>
                  <Icon />
                  {[t('Draugas', 'Friend'), t('Instrumentas', 'Instrument'), t('Apranga', 'Outfit')][i]}
                </button>
              ))}
            </div>
            {section === 0 && (
              <div className="band-animals">
                {animals.map((name, i) => (
                  <button
                    key={i}
                    data-animal={i}
                    aria-pressed={friend.animal === i}
                    onClick={() => change({ animal: i })}
                  >
                    <Artist {...friend} animal={i} action="idle" portrait reduced />
                    <span>{name[s.lang]}</span>
                  </button>
                ))}
              </div>
            )}
            {section === 1 && (
              <div className="band-instruments">
                <nav>
                  {families.map((name, i) => (
                    <button key={i} aria-pressed={i === family} onClick={() => select(i)}>
                      {name[s.lang]}
                    </button>
                  ))}
                </nav>
                <div>
                  {choices
                    .filter((c) => c.family === family)
                    .map(({ id, name }) => (
                      <button
                        key={id}
                        data-sound={id}
                        aria-pressed={friend.instrument === id}
                        onClick={() => {
                          change({ instrument: id })
                          preview(id)
                        }}
                      >
                        {id === 27 ? (
                          <span aria-hidden>🎸</span>
                        ) : (
                          <img src={asset('/thumbs/' + id + '.webp')} alt="" />
                        )}
                        {name[s.lang]}
                      </button>
                    ))}
                </div>
              </div>
            )}
            {section === 2 && (
              <div className="band-look">
                <div>
                  {[true, false].map((dress) => (
                    <button
                      key={String(dress)}
                      aria-pressed={dress === friend.dress}
                      onClick={() => change({ dress })}
                    >
                      <Artist {...friend} dress={dress} action="idle" reduced />
                      {dress ? t('Suknelė', 'Dress') : t('Švarkelis', 'Jacket')}
                    </button>
                  ))}
                </div>
                <div className="thread-colors">
                  {swatches.map((color, i) => (
                    <button
                      key={color}
                      style={{ background: color }}
                      aria-label={t('Spalva ', 'Color ') + (i + 1)}
                      aria-pressed={color === friend.color}
                      onClick={() => change({ color })}
                    >
                      {color === friend.color && <Check />}
                    </button>
                  ))}
                </div>
                <label>
                  <Palette />
                  {t('Rinkis kitą spalvą', 'Pick another color')}
                  <input
                    type="color"
                    value={friend.color}
                    onChange={(e) => change({ color: e.target.value })}
                  />
                </label>
              </div>
            )}
          </div>
        </section>
        <footer>
          {members.length > 1 && (
            <button
              className="btn band-remove"
              onClick={() => {
                const rest = members.filter((_, i) => i !== index)
                update(rest)
                pick(0)
                select(choices[rest[0].instrument].family)
              }}
            >
              <UserRoundMinus />
              {t('Išleisti', 'Send home')}
            </button>
          )}
          <button className="btn primary" onClick={close}>
            <Check />
            {t('Pasirinkau', 'Done')}
          </button>
        </footer>
      </div>
    </Modal>
  )
}
