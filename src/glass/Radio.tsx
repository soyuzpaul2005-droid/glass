'use client'

import { useId } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring } from './spring'
import { cn, ink } from './util'

export type GlassRadioProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  className?: string
}

const row = 42
const column = 30

/** One bead of glass for the whole list. It rolls to whatever you pick. */
export function GlassRadio<T extends string>({ label, options, value, onChange, className }: GlassRadioProps<T>) {
  const name = useId()
  const at = useSpring(options.indexOf(value), { stiffness: 300, damping: 32 })
  const middle = () => (at.value + 0.5) * row

  const canvas = useGlass({
    follows: [at],
    bleed: 44,
    paint: (ctx) => {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)'
      ctx.lineWidth = 1.5
      options.forEach((_, i) => {
        ctx.beginPath()
        ctx.arc(column / 2, (i + 0.5) * row, 11, 0, Math.PI * 2)
        ctx.stroke()
      })
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.arc(column / 2, middle(), 5, 0, Math.PI * 2)
      ctx.fill()
    },
    frame: () => {
      const stretch = Math.min(Math.abs(at.velocity) * 1.6, 18)
      return { shapes: [{ x: column / 2, y: middle(), width: 35 - stretch * 0.35, height: 35 + stretch, rise: 13 }], material: { gap: 8 } }
    },
  })

  return (
    <div data-glass role="radiogroup" aria-label={label} className={cn('relative', className)}>
      {canvas}
      {options.map((option, i) => (
        <label
          key={option}
          style={{ height: row, paddingLeft: column + 14 }}
          className="relative flex cursor-pointer items-center rounded-full pr-4 text-base font-medium tracking-[-0.015em] outline-offset-2 select-none has-focus-visible:outline-2"
        >
          <input
            type="radio"
            name={name}
            checked={option === value}
            className="absolute inset-0 cursor-pointer appearance-none outline-none"
            onChange={(event) => {
              play('clink', { pitch: 1.24 - i * 0.12, force: 0.42, from: event.target })
              onChange(option)
            }}
          />
          {option}
        </label>
      ))}
    </div>
  )
}
