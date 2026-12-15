import { asset } from './assets.ts'
import { useEffect, useState } from 'react'
import {
  Check,
  Ear,
  Keyboard,
  Music,
  Sparkles,
  Trophy,
  Volume2,
  Mic,
  Award,
  Star,
  Headphones,
} from 'lucide-react'
import { defaultSettings } from './save'
import { levels, medals, Modal, Slider, Tabs, useGame } from './ui'
import { instruments } from './instruments'
import { chartVersion } from './rhythm'
import { songs } from './music'

function Bindings() {
  const { s, t, set } = useGame()
  const [level, choose] = useState(0)
  const [editing, bind] = useState<number>()
  useEffect(() => {
    if (editing == null) return
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        bind(undefined)
        return
      }
      if (e.altKey || e.ctrlKey || e.metaKey || !e.code.match(/^(Key[A-Z]|Digit[0-9])$/)) return
      e.preventDefault()
      const name = e.code.slice(-1)
      const keys = s.keys.map((a) => [...a])
      const row = keys[level]
      const other = row.indexOf(name)
      if (other >= 0) row[other] = row[editing!]
      row[editing!] = name
      set({ keys })
      bind(undefined)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [editing, level, s.keys])
  return (
    <>
      <Tabs
        label={t('Sunkumas', 'Difficulty')}
        options={levels.map((n) => n[s.lang])}
        index={level}
        select={(v) => {
          bind(undefined)
          choose(v)
        }}
      />
      <div className="row-center">
        {s.keys[level].map((k, i) => (
          <button
            className="keycap"
            aria-pressed={i === editing}
            key={i}
            onClick={() => bind(editing === i ? undefined : i)}
          >
            {i === editing ? '…' : k}
          </button>
        ))}
        <button
          className="textbtn"
          onClick={() => {
            set({ keys: defaultSettings.keys })
            bind(undefined)
          }}
        >
          {t('Atkurti', 'Reset')}
        </button>
      </div>
      <p>
        {editing == null
          ? t('Pasirink keičiamą klavišą.', 'Select a key to change it.')
          : t('Spausk A–Z arba 0–9. Esc atšaukia.', 'Press A–Z or 0–9. Esc cancels.')}
      </p>
    </>
  )
}
export function Settings() {
  const { s, t, set } = useGame()
  const [tab, go] = useState(0)
  const names = [t('Muzika', 'Music'), t('Balsas', 'Voice'), t('Garso efektai', 'Sound effects')]
  const toggles = [t('Mažiau judesio', 'Reduced motion'), t('Vaizdo efektai', 'Visual effects')]
  return (
    <Modal title={t('Nustatymai', 'Settings')}>
      <div className="options">
        <Tabs
          options={[t('Bendri', 'General'), t('Klavišai ir ritmas', 'Keys & timing')]}
          index={tab}
          select={go}
          label={t('Skiltis', 'Section')}
        />
        {tab === 0 ? (
          <>
            <div className="setting">
              {t('Kalba', 'Language')}
              <Tabs
                options={['Lietuvių', 'English']}
                index={s.lang}
                select={(lang) => set({ lang: lang === 1 ? 1 : 0 })}
                label={t('Kalba', 'Language')}
              />
            </div>
            {(['volume', 'voice', 'effectsVolume'] as const).map((field, i) => {
              const Symbol = [Music, Mic, Volume2][i]
              return (
                <div key={field} className="volume-row">
                  <Symbol size={20} />
                  {names[i]}
                  <Slider
                    label={names[i]}
                    value={s[field]}
                    onChange={(v) => set({ [field]: v, mute: false })}
                  />
                  <small>{Math.round(s[field] * 100)}%</small>
                </div>
              )
            })}
            <div className="setting">
              {t('Grafika', 'Graphics')}
              <Tabs
                label={t('Grafika', 'Graphics')}
                options={[t('Žema', 'Low'), t('Vidutinė', 'Medium'), t('Aukšta', 'High')]}
                index={s.quality}
                select={(quality) => set({ quality })}
              />
            </div>
            {(['reduced', 'effects'] as const).map((field, i) => (
              <label className="setting" key={field}>
                {toggles[i]}
                <input
                  type="checkbox"
                  checked={s[field]}
                  onChange={(e) => set({ [field]: e.target.checked })}
                />
              </label>
            ))}
          </>
        ) : (
          <>
            <h3>
              <Keyboard /> {t('Ritmo klavišai', 'Rhythm keys')}
            </h3>
            <Bindings />
            <div className="setting">
              {t('Natų vėlinimas', 'Note delay')}
              <b>{s.delay} ms</b>
            </div>
            <Slider
              label={t('Natų vėlinimas', 'Note delay')}
              min={-250}
              max={250}
              step={5}
              value={s.delay}
              onChange={(delay) => set({ delay })}
            />
            <p>
              {t(
                'Jei garsą girdi po to, kai nata pasiekia liniją, padidink vėlinimą. Išbandyk treniruotėje.',
                'If the sound comes after a note reaches the line, increase the delay. Test it in practice mode.',
              )}
            </p>
            <button className="textbtn" onClick={() => set({ delay: 0 })}>
              {t('Atkurti 0 ms', 'Reset to 0 ms')}
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}

export function Achievements() {
  const {
    s: { lang: l },
    t,
    p,
  } = useGame()
  const results = Object.entries(p.scores)
  const prizes = [
    [Music, t('Pirmas koncertas', 'First concert'), p.concerts.length, 1],
    [Headphones, t('Instrumentų tyrinėtojas', 'Instrument explorer'), p.heard.length, 27],
    [Ear, t('Auksinė klausa', 'Golden ear'), p.quiz, 5],
    [Star, t('Ritmo meistras', 'Rhythm master'), Math.max(0, ...results.map(([, r]) => r.combo)), 25],
    [Award, t('Aukso medalis', 'Gold medal'), results.filter(([, r]) => r.medal === 3).length, 1],
    [Sparkles, t('Pasaulinis turas', 'World tour'), p.concerts.length, songs.length],
  ] as const
  return (
    <Modal title={t('Pasiekimai', 'Achievements')}>
      <div className="achievements">
        {prizes.map(([Symbol, title, n, goal]) => (
          <div key={title} className={n >= goal ? 'won' : ''}>
            <Symbol />
            {title}
            <b>{n >= goal ? <Check /> : n + ' / ' + goal}</b>
          </div>
        ))}
      </div>
      <div className="medal-list">
        <h3>
          <Trophy size={20} /> {t('Ritmo rekordai', 'Rhythm records')}
        </h3>
        {!results.length && (
          <p>
            {t(
              'Užbaik ritmo kūrinį ir čia pamatysi savo rekordą.',
              'Finish a rhythm song to see your personal best here.',
            )}
          </p>
        )}
        {results.map(([key, r]) => {
          const [song, id, diff, version] = key.split(':')
          return (
            <div className="setting" key={key}>
              <div>
                {songs.find((x) => x.id === song)?.title[l]}
                <p>
                  {instruments[+id]?.name[l]} · {levels[+diff]?.[l]}
                  {Number(version) !== chartVersion && t(' · Ankstesnė versija', ' · Earlier version')}
                </p>
              </div>
              <div>
                {r.score} · {r.accuracy.toFixed(1)}%<p>{medals[r.medal][l]}</p>
              </div>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}

export function Help() {
  const { t, open } = useGame()
  return (
    <Modal title={t('Pagalba', 'Help')}>
      <div className="help">
        <h3>{t('Magiškasis orkestras', 'Magical Orchestra')}</h3>
        <p>
          {t(
            'Pasirink kūrinį ir eik į sceną. Kol koncertas neprasidėjo, spustelėk muzikantą, kad išgirstum jo istoriją. Grojant spustelėk jį, kad nutildytum partiją, išgirstum solo arba atvertum pristatymą.',
            'Choose a song and go to the stage. Before the concert, click a musician to meet them. During the performance, click to mute, solo or open the introduction.',
          )}
        </p>
        <p>
          {t(
            'Garso pulte reguliuok instrumentų šeimas. Kamerą suk vilkdamas pele, artink ratuku.',
            'Adjust instrument families in the mixer. Drag to orbit and scroll to zoom.',
          )}
        </p>
        <h3>{t('Ritmo nuotykis', 'Rhythm Adventure')}</h3>
        <p>
          {t(
            'Pradėk nuo A, S ir D. Kai nata pasieks liniją, spausk jos klavišą. Sujungtas natas grok kartu, ilgas laikyk iki galo. Tarpas arba Esc pristabdo žaidimą.',
            'Start with A, S and D. Press a note’s key as it reaches the line. Play linked notes together and hold long ones to the end. Space or Esc pauses the game.',
          )}
        </p>
        <p>
          {t(
            'Natos juda vis greičiau, o muzikos tempas nesikeičia. Praleidus natą, tavo instrumentas tyli iki kito pataikymo. Orkestras groja toliau.',
            'Notes move faster as you play. The orchestra keeps its tempo. If you miss a note, your instrument stays silent until the next hit.',
          )}
        </p>
        <p>
          {t(
            'Tikslus paspaudimas vertas 100 taškų, geras – 70. Surink 10, 25 ar 50 iš eilės ir taškai daugės 2, 3 ar 4 kartus. Medaliai už tikslumą: 60 % bronza, 80 % sidabras, 95 % auksas.',
            'A perfect hit earns 100 points and a good one earns 70. Streaks of 10, 25 and 50 earn ×2, ×3 and ×4. Reach 60% accuracy for bronze, 80% for silver or 95% for gold.',
          )}
        </p>
        <h3>{t('Šokių studija', 'Dance Studio')}</h3>
        <p>
          {t(
            'Spektaklyje spausk „Mokytis judesio“, kad iš arčiau pamatytum, kaip šoka pagrindinė balerina. Skiltyje „Judesiai“ gali sulėtinti šokį, pasukti pelytę šonu ir slankikliu sustabdyti judesį bet kurioje vietoje. Spėlionėje atpažink devynis baleto judesius.',
            'During the performance, choose “Learn this move” for a close-up of the lead dancer. In Moves, slow down, switch to a side view or drag the slider to pause at any point. Test yourself on all nine ballet moves in the quiz.',
          )}
        </p>
        <h3>{t('Kalėdinė karaokė', 'Christmas Karaoke')}</h3>
        <p>
          {t(
            'Pasirink dainą ir žodžių kalbą. Dainuok, kai skiemenys nusidažo auksu. Jei melodiją jau moki, išjunk ją ir palik tik pritarimą. Mikrofono nereikia.',
            'Choose a song and a lyrics language. Sing as the syllables turn gold. When you know the tune, switch the melody off to sing with the backing alone. No microphone needed.',
          )}
        </p>
        <button className="btn" onClick={() => open('quiz')}>
          <Ear />
          {t('Klausos iššūkis', 'Listening challenge')}
        </button>
        <small>
          {t(
            'Lietuvišką balsą sukūrė „Reginutė“, anglišką – „Kokoro“. Abu balsai sintezuoti dirbtiniu intelektu.',
            'AI-generated voices by Reginutė in Lithuanian and Kokoro in English.',
          )}{' '}
          <a href={asset('/music/CREDITS.txt')} target="_blank" rel="noreferrer">
            {t('Muzika', 'Music credits')}
          </a>{' '}
          ·{' '}
          <a href={asset('/recordings/CREDITS.txt')} target="_blank" rel="noreferrer">
            {t('Atlikėjai', 'Recordings')}
          </a>{' '}
          ·{' '}
          <a href={asset('/voices/CREDITS.txt')} target="_blank" rel="noreferrer">
            {t('Balsai', 'Voice credits')}
          </a>{' '}
          ·{' '}
          <a href={asset('/NOTICES.txt')} target="_blank" rel="noreferrer">
            {t('Licencijos', 'Licenses')}
          </a>
        </small>
      </div>
    </Modal>
  )
}
