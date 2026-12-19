import { memo, useEffect, useRef } from 'react'
import { audio } from '../music'
import { drawMouse } from './canvas'
import { pose, type Step } from './motion'
import { danceClock, still } from './dance'

function painter(canvas: HTMLCanvasElement, jumps: boolean, icon = false) {
  const c = canvas.getContext('2d')!
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
  }
  resize()

  function glow(x: number, y: number, radius: number, color: string) {
    c.save()
    c.translate(x, y)
    c.scale(1, 0.18)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(-radius, -radius, 2 * radius, 2 * radius)
    c.restore()
  }

  function draw(step: Step, progress: number, time: number, family: boolean, waiting: boolean) {
    const w = canvas.width,
      h = canvas.height
    c.clearRect(0, 0, w, h)
    // Frame all moves in this routine at a constant scale, including the
    // top of the crown at the peak of a jump.
    const size = Math.min(w / (family ? 5.85 : 2.25), h / (jumps ? 3.3 : 2.87))
    const offset = Math.min(2.32 * size, 0.326 * w)
    function solo(side: number) {
      c.save()
      const unit = side ? size * 0.81 : size
      c.translate(w * 0.5 + side * offset, h * (icon ? 0.95 : side ? 0.83 : 0.92))
      c.scale(unit, -unit)
      const figure = pose(step, side && waiting ? 0 : progress, side > 0)
      if (!icon) {
        glow(0, 0.05, 1.24, '#ffe996b8')
        glow(0, 0.02, 0.63, '#47163fa0')
        for (const leg of figure.legs) {
          const { x, y, z } = leg.toe
          if (y < 0.12) glow(x * Math.cos(figure.turn) + z * Math.sin(figure.turn), 0.01, 0.22, '#300a38d8')
        }
      }
      drawMouse(c, figure, side === 0 ? 0 : side < 0 ? 1 : 2, 0, time)
      c.restore()
    }
    if (family) {
      solo(-1)
      solo(1)
    }
    solo(0)
  }
  return { resize, draw }
}

export const Miniature = memo(function Miniature({ step }: { step: Step }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const paint = painter(ref.current!, step === 'saute', true)
    const render = () => {
      paint.resize()
      paint.draw(step, still[step], 0, false, false)
    }
    const observer = new ResizeObserver(render)
    observer.observe(ref.current!)
    render()
    return () => observer.disconnect()
  }, [step])
  return <canvas aria-hidden ref={ref} />
})

type Cast = {
  step: Step
  sequence: Step[]
  bpm: number
  reduced: boolean
  family: boolean
  preview: boolean
  recital: boolean
  moving: boolean
  label: string
}

export function Dancers({ step, sequence, bpm, reduced, family, preview, recital, moving, label }: Cast) {
  const ref = useRef<HTMLCanvasElement>(null)
  const demo = useRef(0)
  useEffect(() => {
    demo.current = 0
  }, [step, preview])
  useEffect(() => {
    const paint = painter(ref.current!, recital ? sequence.includes('saute') : step === 'saute')
    let last = performance.now(),
      handle = 0
    function draw() {
      if (recital) {
        const seconds = audio.time()
        const cue = danceClock(seconds, bpm, sequence.length)
        const current = sequence[cue.index]
        paint.draw(
          current,
          reduced ? still[current] : cue.progress,
          reduced ? 0 : seconds,
          family,
          family && cue.index % 2 === 0,
        )
      } else {
        const phase = reduced || !preview ? still[step] : (demo.current / 5600) % 1
        paint.draw(step, phase, demo.current / 1000, family, false)
      }
    }
    function frame(stamp: number) {
      if (stamp - last >= (reduced ? 100 : 1000 / 45)) {
        if (preview && !document.hidden) demo.current += Math.min(100, stamp - last)
        last = stamp
        draw()
      }
      handle = requestAnimationFrame(frame)
    }
    const observer = new ResizeObserver(() => {
      paint.resize()
      draw()
    })
    observer.observe(ref.current!)
    draw()
    if (moving && (!reduced || recital)) handle = requestAnimationFrame(frame)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(handle)
    }
  }, [preview, recital, sequence, step, bpm, family, moving, reduced])
  return <canvas ref={ref} role="img" aria-label={label} />
}
