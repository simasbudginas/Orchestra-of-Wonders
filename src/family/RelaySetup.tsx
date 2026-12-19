import {
  ArrowLeftRight,
  ArrowRight,
  Ear,
  Infinity,
  Repeat2,
  Rewind,
  Hand,
  type LucideIcon,
} from 'lucide-react'
import { asset } from '../assets'
import { instruments } from '../instruments'
import { useGame } from '../ui'
import { drums, kits, rules, type Drum, type Rule, type Size } from './relay'

const titles: Record<Rule, [string, string]> = {
  echo: ['Atkartok', 'Echo'],
  swap: ['Sukeisk', 'Swap'],
  reverse: ['Atgal', 'Backwards'],
}
const instructions: Record<Rule, [string, string]> = {
  echo: ['Pažymėk garsus. Pauzes palik tuščias.', 'Tap the sounds you heard. Leave rests empty.'],
  swap: ['Vietoj raudono grok mėlynu ir atvirkščiai.', 'Play blue instead of red and red instead of blue.'],
  reverse: ['Pradėk nuo galo. Apversk ir pauzes.', 'Start from the end. Reverse the rests too.'],
}
const icons: Record<Rule, LucideIcon> = { echo: Repeat2, swap: ArrowLeftRight, reverse: Rewind }
export function timbre(kit: number, drum: Drum) {
  return instruments[kit === 0 ? (drum === 38 ? 18 : 19) : kits[kit][drum].id]
}

export function Voice({ kit, drum }: { kit: number; drum: Drum }) {
  return (
    <img
      className="rb-voice"
      alt=""
      draggable={false}
      src={asset('/thumbs/' + timbre(kit, drum).id + '.webp')}
    />
  )
}

type SetupProps = {
  solo: boolean
  kit: number
  select: (n: number) => void
  size: Size
  choose: (n: Size) => void
  rule: Rule
  change: (v: Rule) => void
  limit: number
  setLimit: (n: number) => void
  start: () => void
  clap: () => void
  blocked: boolean
}
export { titles, instructions }
export default function RelaySetup({
  solo,
  kit,
  select,
  size,
  choose,
  rule,
  change,
  limit,
  setLimit,
  start,
  clap,
  blocked,
}: SetupProps) {
  const { t, s } = useGame()
  return (
    <section className="fm-panel rb-game rb-setup">
      <h2 className="fm-title">{t('Kuo grosi?', 'What will you play?')}</h2>
      <div className="rb-voices" role="group" aria-label={t('Instrumentai', 'Instruments')}>
        {kits.map((pair, i) => (
          <button key={i} disabled={blocked} aria-pressed={i === kit} onClick={() => select(i)}>
            <span>
              {drums.map((d) => (
                <Voice key={d} kit={i} drum={d} />
              ))}
            </span>
            <b>{pair.title[s.lang]}</b>
          </button>
        ))}
      </div>
      <div className="rb-preview" aria-live="polite">
        {timbre(kit, 38).name[s.lang]} + {timbre(kit, 36).name[s.lang]}
      </div>
      <div className="rb-rules" role="group" aria-label={t('Kaip atsakyti?', 'How to answer')}>
        {rules.map((r) => {
          const Icon = icons[r]
          return (
            <button key={r} disabled={blocked} aria-pressed={rule === r} onClick={() => change(r)}>
              <Icon />
              {titles[r][s.lang]}
            </button>
          )
        })}
      </div>
      <p>{instructions[rule][s.lang]}</p>
      <div className="rb-choice">
        <div role="group" className="rb-limits" aria-label={t('Langelių skaičius', 'Beats and subdivisions')}>
          <span>{t('Langeliai', 'Pads')}</span>
          {([4, 8] as const).map((n) => (
            <button key={n} disabled={blocked} aria-pressed={size === n} onClick={() => choose(n)}>
              {n}
            </button>
          ))}
        </div>
        <div role="group" className="rb-limits" aria-label={t('Ratų skaičius', 'Number of rounds')}>
          <span>{t('Ratai', 'Rounds')}</span>
          {[1, 3, 5, 10, 0].map((n) => (
            <button
              key={n}
              disabled={blocked}
              aria-label={n ? String(n) : t('Be pabaigos', 'Endless')}
              aria-pressed={limit === n}
              onClick={() => setLimit(n)}
            >
              {n || <Infinity />}
            </button>
          ))}
        </div>
      </div>
      <div className="fm-flow rb-begin">
        <button className="btn" disabled={blocked} onClick={clap}>
          <Hand />
          {t('Plojimų aidas', 'Clap echo')}
        </button>
        <button className="btn primary" disabled={blocked} onClick={start}>
          {solo ? (
            <>
              <Ear />
              {t('Klausytis', 'Listen')}
            </>
          ) : (
            <>
              {t('Kurti ritmą', 'Make a beat')}
              <ArrowRight />
            </>
          )}
        </button>
      </div>
    </section>
  )
}
