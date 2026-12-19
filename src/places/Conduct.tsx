import { useEffect, useRef, useState } from 'react'
import { Hand, Music, RotateCcw, Smartphone, Users, Volume1, Volume2 } from 'lucide-react'
import { IconButton, useGame } from '../ui'
import { asset } from '../assets'
import { SoundButton } from '../Menu'
import { songs } from '../music/scores'
import { instruments } from '../instruments'
import { AcademySound } from '../academy/sound'
import { motionBeat, phrase } from './baton'
import './conduct.css'

type Sensor = typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> }
const voices = [25, 5, 4]
const length = 8
export default function Conduct({ id, family }: { id: string; family: boolean }) {
  const { s, t, reward } = useGame()
  const song = songs.find((item) => item.id === id) ?? songs[0]
  const [sound] = useState(() => new AcademySound())
  const [ready, load] = useState<'start' | 'busy' | 'play' | 'error'>('start')
  const [voice, choose] = useState(25)
  const [soft, hush] = useState(false)
  const [pulse, setPulse] = useState(0)
  const [tempo, speed] = useState(0)
  const [team, join] = useState(family)
  const [sensor, move] = useState<'off' | 'on' | 'unavailable'>('off')
  const [role, assign] = useState(0)
  const stamp = useRef(0)
  const handle = useRef(() => {})
  const lifetime = useRef(0)
  const complete = pulse === length
  function reset() {
    sound.stop()
    speed(0)
    setPulse(0)
    stamp.current = 0
  }
  async function prepare() {
    const token = ++lifetime.current
    load('busy')
    try {
      await Promise.all([sound.unlock(), sound.prepare([5, 4])])
      if (token === lifetime.current) load('play')
    } catch {
      if (token === lifetime.current) load('error')
    }
  }
  function tap() {
    if (ready !== 'play' || complete || document.hidden) return
    const now = performance.now()
    const elapsed = now - stamp.current
    if (stamp.current && elapsed < 240) return
    const interval = stamp.current ? Math.max(0.36, Math.min(1.35, elapsed / 1000)) : 60 / song.bpm
    stamp.current = now
    speed(Math.round(60 / interval))
    const part = phrase(song, pulse, interval)
    const transpose = voice === 5 && Math.min(...song.melody!.map((n) => n.pitch)) < 60 ? 12 : 0
    sound.stop()
    for (const n of part)
      sound.note(n.pitch + transpose, voice, n.length, n.delay, n.gain * (soft ? 0.43 : 1))
    if (team && pulse % 2 === 0) sound.note(48, 25, 0.16, 0, soft ? 0.18 : 0.36)
    setPulse(pulse + 1)
    if (pulse === length - 1) {
      reward('library', 'conduct-' + song.id, 2)
      if (team) reward('family', 'ensemble', 2)
      move('off')
    }
  }
  handle.current = tap
  useEffect(() => sound.options(s), [s, sound])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.code === 'Space' &&
        !e.repeat &&
        !(e.target instanceof HTMLButtonElement && !e.target.classList.contains('cue9'))
      ) {
        e.preventDefault()
        handle.current()
      }
    }
    function hide() {
      if (document.hidden) {
        lifetime.current++
        move('off')
        sound.stop()
        load('start')
        stamp.current = 0
      }
    }
    window.addEventListener('keydown', key)
    document.addEventListener('visibilitychange', hide)
    return () => {
      lifetime.current++
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', hide)
      sound.dispose()
    }
  }, [sound])
  async function toggleSensor() {
    if (sensor === 'on') return move('off')
    const token = lifetime.current
    try {
      const motion = window.DeviceMotionEvent as Sensor
      if (!window.isSecureContext || !motion) throw Error()
      if (motion.requestPermission && (await motion.requestPermission()) !== 'granted') throw Error()
      if (token === lifetime.current) move('on')
    } catch {
      if (token === lifetime.current) move('unavailable')
    }
  }
  useEffect(() => {
    if (sensor !== 'on') return
    const sense = motionBeat()
    const timeout = setTimeout(() => move('unavailable'), 4000)
    function sample(e: DeviceMotionEvent) {
      if (e.acceleration?.x != null) clearTimeout(timeout)
      if (sense(e.acceleration, performance.now())) handle.current()
    }
    window.addEventListener('devicemotion', sample)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('devicemotion', sample)
    }
  }, [sensor])
  const roles = [
    t(
      'Dirigentas rodo pulsą. Kartu suplokite kas antrą dūžį, o trečias žaidėjas niūniuoja melodiją.',
      'Conduct the pulse. Clap on alternate beats. A third player can hum the tune.',
    ),
    t(
      'Grok vieną dūžį po kito. Pasiklausyk, kaip keičiasi tempas.',
      'Tap one beat at a time. Listen as the tempo changes.',
    ),
    t('Plok, kai sužiba 1, 3, 5 arba 7.', 'Clap when 1, 3, 5 or 7 lights up.'),
    t('Įsiklausyk ir niūniuok kartu su instrumentu.', 'Listen and hum along with the instrument.'),
  ]
  return (
    <main
      className="conduct9"
      style={{
        backgroundImage:
          'linear-gradient(#12183755,#11163877),url(' + asset('/worlds/' + song.id + '.webp') + ')',
      }}
    >
      <section>
        <header>
          <IconButton title={t('Iš naujo', 'Restart')} onClick={reset}>
            <RotateCcw />
          </IconButton>
          <h1>{t('Diriguok', 'Conduct')}</h1>
          <SoundButton />
        </header>
        <b>
          {song.title[s.lang]} · {t('Ištrauka', 'Excerpt')}
        </b>
        <div className="baton-options">
          {voices.map((n) => (
            <button key={n} aria-pressed={voice === n} onClick={() => choose(n)}>
              <img alt="" src={asset('/thumbs/' + n + '.webp')} />
              {instruments[n].name[s.lang]}
            </button>
          ))}
        </div>
        <div className="baton-options">
          <button aria-pressed={soft} onClick={() => hush(!soft)}>
            {soft ? <Volume1 /> : <Volume2 />}
            {soft ? t('Tyliai', 'Soft') : t('Garsiai', 'Loud')}
          </button>
          <button aria-pressed={team} onClick={() => join(!team)}>
            <Users />
            {t('Ansamblis', 'Ensemble')}
          </button>
        </div>
        {team && (
          <select value={role} aria-label={t('Vaidmuo', 'Role')} onChange={(e) => assign(+e.target.value)}>
            {[
              t('Visi kartu', 'All together'),
              t('Dirigentas', 'Conductor'),
              t('Plojimai', 'Clapping'),
              t('Balsas', 'Voice'),
            ].map((r, i) => (
              <option value={i} key={i}>
                {r}
              </option>
            ))}
          </select>
        )}
        <p>
          {team
            ? roles[role]
            : t(
                'Paliesk delną 8 kartus. Ar lėčiau grojama melodija skamba ramiau?',
                'Tap the hand eight times. Does the tune feel calmer when you slow down?',
              )}
        </p>
        <div className="baton-count">
          {Array.from({ length }, (_, i) => (
            <i key={i} className={pulse === i + 1 ? 'now' : pulse > i ? 'lit' : ''}>
              {i + 1}
            </i>
          ))}
        </div>
        <button
          className="btn primary cue9"
          disabled={ready === 'busy'}
          onClick={() => {
            if (complete) reset()
            else if (ready !== 'play') void prepare()
            else tap()
          }}
        >
          {complete ? <RotateCcw /> : ready === 'play' ? <Hand size={32} /> : <Music />}
          {complete
            ? t('Dar kartą', 'Again')
            : ready === 'play'
              ? t('Plok!', 'Tap!') + (tempo ? ' · ' + tempo + ' BPM' : '')
              : ready === 'busy'
                ? t('Ruošiame…', 'Preparing…')
                : ready === 'error'
                  ? t('Bandyti dar kartą', 'Retry')
                  : t('Pradėti', 'Start')}
        </button>
        {ready === 'play' && !complete && (
          <button className="baton-motion" onClick={toggleSensor} aria-pressed={sensor === 'on'}>
            <Smartphone />
            {sensor === 'on'
              ? t('Judesys įjungtas · išjungti', 'Motion active · turn off')
              : sensor === 'unavailable'
                ? t('Judėjimo aptikti nepavyko. Liesk delną.', 'No motion detected. Tap the hand.')
                : t('Išbandyti švelnų telefono judesį', 'Try gentle phone movement')}
          </button>
        )}
        {sensor === 'on' && (
          <small>
            {t('Laikyk tvirtai. Švelniai kilstelėk ir sustok.', 'Hold firmly. Lift gently and pause.')}
          </small>
        )}
        {complete && (
          <p role="status">
            {t(
              'Bravo! Keiskitės vaidmenimis arba išbandyk kitą instrumentą.',
              'Bravo! Swap roles or try another instrument.',
            )}
          </p>
        )}
      </section>
    </main>
  )
}
