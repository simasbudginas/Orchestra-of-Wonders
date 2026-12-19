import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
} from 'react'
import type { Award, Player } from './village/players'
import { X } from 'lucide-react'
import { defaultSettings, empty, type Settings, type Progress } from './save'
export type Panel =
  | 'settings'
  | 'help'
  | 'trophies'
  | 'catalog'
  | 'quiz'
  | 'musicians'
  | 'voice'
  | 'guitar'
  | number
export type GameState = {
  musician: string
  player: Player
  conduct: (id: string, family?: boolean) => void
  reward: (place: Award, key: string, stars?: number, ids?: string[]) => void
  s: Settings
  set: (values: Partial<Settings>) => void
  p: Progress
  update: (values: Partial<Progress>) => void
  open: (panel: Panel) => void
  close: () => void
  t: (lt: string, en: string) => string
}
export const Game = createContext<GameState>({ s: defaultSettings, p: empty } as GameState)
export const useGame = () => useContext(Game)
export const time = (duration: number) =>
  Math.floor(duration / 60) + ':' + String(Math.floor(duration % 60)).padStart(2, '0')
export const levels = [
  ['Lengvas', 'Easy'],
  ['Vidutinis', 'Medium'],
  ['Sunkus', 'Hard'],
]
export const modes = [
  ['Magiškasis orkestras', 'Magical Orchestra'],
  ['Ritmo nuotykis', 'Rhythm Adventure'],
  ['Kalėdinė karaokė', 'Christmas Karaoke'],
  ['Šokių studija', 'Dance Studio'],
  ['Natų akademija', 'Note Academy'],
]
export const medals = [
  ['Be medalio', 'No medal'],
  ['Bronza', 'Bronze'],
  ['Sidabras', 'Silver'],
  ['Auksas', 'Gold'],
]
export function IconButton({
  title,
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { title: string }) {
  return (
    <button className={'round ' + className} title={title} aria-label={title} {...props}>
      {children}
    </button>
  )
}
export function Modal({
  title,
  children,
  wide = false,
  onClose,
}: {
  title: string
  children: ReactNode
  wide?: boolean
  onClose?: () => void
}) {
  const { t, close } = useGame()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const dismiss = onClose || close
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={'window ' + (wide ? 'wide' : '')}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <IconButton title={t('Uždaryti', 'Close')} onClick={dismiss}>
            <X />
          </IconButton>
        </header>
        <div className="window-body">{children}</div>
      </div>
    </dialog>
  )
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  disabled = false,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
}) {
  return (
    <input
      aria-label={label}
      type="range"
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      value={value}
      style={{
        background:
          'linear-gradient(to right,#ffd361 ' + (100 * (value - min)) / (max - min) + '%,#ffffff38 0)',
      }}
      onChange={(e) => onChange(+e.target.value)}
    />
  )
}
export function Tabs({
  options,
  index,
  select,
  label,
}: {
  options: string[]
  index: number
  select: (i: 0 | 1 | 2) => void
  label: string
}) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {options.map((name, i) => (
        <button key={i} aria-pressed={i === index} onClick={() => select(i as 0 | 1 | 2)}>
          {name}
        </button>
      ))}
    </div>
  )
}
