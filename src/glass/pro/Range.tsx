'use client'

import { useGlass } from '../glass'
import { play } from '../sound'
import { useSpring } from '../spring'
import { cn, ink, mix } from '../util'

export type GlassRangeProps = {
  label: string
  value: [low: number, high: number]
  onChange: (value: [low: number, high: number]) => void
  min?: number
  max?: number
  step?: number
  className?: string
}

const drop = 38

/** Two drops on one line. Bring them close and they run together. */
export function GlassRange({ label, value, onChange, min = 0, max = 100, step = 1, className }: GlassRangeProps) {
  const share = (n: number) => (n - min) / (max - min)
  const low = useSpring(share(value[0]), { stiffness: 700, damping: 49, precision: 0.0005 })
  const high = useSpring(share(value[1]), { stiffness: 700, damping: 49, precision: 0.0005 })
  const centre = (at: number, width: number) => mix(drop / 2, width - drop / 2, at)

  const canvas = useGlass({
    follows: [low, high],
    paint: (ctx, { width, height }) => {
      const bar = (from: number, to: number, tone: string) => {
        ctx.fillStyle = tone
        ctx.beginPath()
        ctx.roundRect(from, height / 2 - 2, Math.max(to - from, 0), 4, 2)
        ctx.fill()
      }
      bar(0, width, 'rgba(0, 0, 0, 0.18)')
      bar(centre(low.value, width), centre(high.value, width), ink)
    },
    frame: ({ width, height }) => ({
      shapes: [low, high].map((at) => {
        const stretch = Math.min(Math.abs(at.velocity) * 5, 14)
        return { x: centre(at.value, width), y: height / 2, width: drop + stretch, height: drop - stretch * 0.4, rise: 16 }
      }),
      material: { gap: 9, merge: 22 },
    }),
  })

  const input = (which: 0 | 1, name: string) => (
    <input
      type="range"
      aria-label={`${label}, ${name}`}
      min={min}
      max={max}
      step={step}
      value={value[which]}
      onChange={(event) => {
        const next = event.target.valueAsNumber
        const pair: [number, number] = which === 0 ? [Math.min(next, value[1]), value[1]] : [value[0], Math.max(next, value[0])]
        if (pair[which] === value[which]) return
        play('tick', { pitch: mix(0.75, 1.3, share(pair[which])), force: 0.32, from: event.target })
        onChange(pair)
      }}
      // At the far right both drops can pile up. The lower one then has to be on top, or neither could move.
      style={{ zIndex: which === 0 && share(value[0]) > 0.5 ? 2 : 1 }}
      className={cn(
        'pointer-events-none absolute inset-0 m-0 size-full appearance-none rounded-full bg-transparent outline-offset-2',
        '[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-[38px] [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent',
        '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-[38px] [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent',
      )}
    />
  )

  return (
    <div data-glass role="group" aria-label={label} className={cn('relative [:where(&)]:h-10 [:where(&)]:w-full', className)}>
      {canvas}
      {input(0, 'from')}
      {input(1, 'to')}
    </div>
  )
}
