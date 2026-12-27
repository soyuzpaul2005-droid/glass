'use client'

import { useEffect, useRef } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring } from './spring'
import { clamp, cn, setType } from './util'

export type GlassStepperProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  className?: string
}

const width = 160
const height = 50

/** Counts up and down. The side you press swells and the number rolls by. */
export function GlassStepper({ label, value, onChange, min = 0, max = 99, className }: GlassStepperProps) {
  const less = useSpring(0, { stiffness: 480, damping: 40 })
  const more = useSpring(0, { stiffness: 480, damping: 40 })
  const roll = useSpring(value, { stiffness: 320, damping: 33 })
  const host = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const repeated = useRef(false)
  const latest = useRef(value)
  useEffect(() => void (latest.current = value), [value])
  useEffect(() => () => clearTimeout(timer.current), [])

  const canvas = useGlass({
    follows: [less, more, roll],
    paint: (ctx) => {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 5, width, height - 10)
      ctx.clip()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      setType(ctx, 500, 22)
      const near = Math.round(roll.value)
      for (let i = near - 1; i <= near + 1; i++) {
        if (i < min || i > max) continue
        const away = i - roll.value
        ctx.fillStyle = `rgba(10, 10, 10, ${Math.max(1 - Math.abs(away) * 1.5, 0)})`
        ctx.fillText(String(i), width / 2, height / 2 + 1 + away * 30)
      }
      ctx.restore()
    },
    frame: () => {
      const drop = (x: number, swell: number) => ({ x, y: height / 2, width: 18 + swell * 46, height: 18 + swell * 46, bevel: 14, rise: 14 + swell * 4 })
      return {
        shapes: [{ x: width / 2, y: height / 2, width, height, bevel: 14, rise: 14 }, drop(height / 2, less.value), drop(width - height / 2, more.value)],
        material: { gap: 10, merge: 16 },
      }
    },
  })

  function change(by: number) {
    const next = clamp(latest.current + by, min, max)
    if (next === latest.current) {
      // Nowhere left to go, so it only knocks.
      play('thud', { pitch: 1.6, force: 0.3, from: host.current })
      return
    }
    ;(by > 0 ? more : less).kick(9)
    play('clink', { pitch: by > 0 ? 1.06 : 0.9, force: 0.4, from: host.current })
    latest.current = next
    onChange(next)
  }

  /** Repeats while you hold it, a little faster each time. */
  function repeat(by: number, wait = 420) {
    timer.current = window.setTimeout(() => {
      repeated.current = true
      change(by)
      repeat(by, Math.max(wait * 0.72, 70))
    }, wait)
  }
  const release = () => clearTimeout(timer.current)

  const side = (by: number, name: string, sign: string) => (
    <button
      type="button"
      aria-label={`${name} ${label.toLowerCase()}`}
      className="relative grid h-full touch-manipulation place-items-center rounded-full text-[22px] leading-none font-normal outline-offset-2 select-none"
      style={{ width: height }}
      onPointerDown={(event) => {
        repeated.current = false
        if (event.button === 0) repeat(by)
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onClick={() => !repeated.current && change(by)}
      onKeyDown={() => (repeated.current = false)}
    >
      {sign}
    </button>
  )

  return (
    <div ref={host} data-glass role="group" aria-label={label} style={{ width, height }} className={cn('relative flex shrink-0 justify-between', className)}>
      {canvas}
      {side(-1, 'Decrease', '−')}
      <output className="sr-only">{value}</output>
      {side(1, 'Increase', '+')}
    </div>
  )
}
