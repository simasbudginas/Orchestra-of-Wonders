import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useGame } from '../ui'
import { noteName, noteColor, letter, scale } from './notes'
import './piano.css'
type Props = {
  low: number
  high: number
  onNote: (pitch: number) => void
  disabled?: boolean
  highlight?: number
  hint?: number
  labels?: boolean
  colors?: boolean
  flats?: boolean
}
export default function Piano({
  low,
  high,
  onNote,
  disabled,
  highlight,
  hint,
  labels = true,
  colors = true,
  flats = false,
}: Props) {
  const { s, t } = useGame()
  const keys = Array.from({ length: high - low + 1 }, (_, i) => low + i)
  const whites = keys.filter((p) => scale.includes(60 + (p % 12)))
  const count = whites.length
  const codes = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Z', 'X', 'C', 'V']
  const upper = ['W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', 'B', 'N', 'M']
  const shortcuts = new Map<string, number>()
  const [held, setHeld] = useState<number>()
  const release = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(release.current), [])
  const press = useRef(onNote)
  press.current = onNote
  const buttons = keys.map((p) => {
    const black = !whites.includes(p)
    const pos = whites.indexOf(black ? p - 1 : p)
    const code = (black ? upper : codes)[pos]
    if (code) shortcuts.set(code, p)
    const active = p === (held ?? highlight)
    const target = p === hint
    const name = noteName(p, flats, s.lang)
    return (
      <button
        key={p}
        data-pitch={p}
        aria-label={name + ' · ' + letter(p, flats)}
        aria-keyshortcuts={code}
        disabled={disabled}
        className={
          'ak-key ' +
          (black ? 'accidental ' : 'natural ') +
          (active ? 'sounding ' : '') +
          (target ? 'guided' : '')
        }
        style={
          {
            left: ((pos + (black ? 0.685 : 0)) * 100) / count + '%',
            width: ((black ? 0.63 : 1) * 100) / count + '%',
            '--ink': colors || target ? noteColor(p, flats) : '#ffda7c',
          } as CSSProperties
        }
        onPointerDown={(event) => {
          if (event.button === 0) press.current(p)
        }}
        onClick={(event) => {
          if (!event.detail) press.current(p)
        }}
      >
        {target && <b aria-hidden>▼</b>}
        {labels && <span>{name}</span>}
        {colors && <i />}
        {code && <kbd>{code}</kbd>}
      </button>
    )
  })
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.defaultPrevented ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
        return
      const pitch = shortcuts.get(event.key.toUpperCase())
      if (pitch !== undefined) {
        event.preventDefault()
        window.clearTimeout(release.current)
        setHeld(pitch)
        release.current = window.setTimeout(() => setHeld(undefined), 180)
        press.current(pitch)
      }
    }
    if (!disabled) window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [disabled, low, high])
  return (
    <div
      className={'ak-piano' + (count > 9 ? ' wide' : '')}
      role="group"
      aria-label={t('Fortepijonas', 'Piano')}
    >
      <div>{buttons}</div>
    </div>
  )
}
