'use client'

import type { ComponentProps } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring } from './spring'
import { chain, cn, ink, mix } from './util'

const thumb = 44

export type GlassSliderProps = Omit<ComponentProps<'input'>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'> & {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
}

/** A drop of glass on a line. It swells while you hold it. */
export function GlassSlider({ label, value, onChange, min = 0, max = 100, step = 1, className, ...props }: GlassSliderProps) {
  const at = useSpring((value - min) / (max - min), { stiffness: 900, damping: 55, precision: 0.0005 })
  const hold = useSpring(0, { stiffness: 420, damping: 38 })
  const centre = (width: number) => mix(thumb / 2, width - thumb / 2, at.value)

  const canvas = useGlass({
    follows: [at, hold],
    paint: (ctx, { width, height }) => {
      const x = centre(width)
      const y = height / 2 - 2
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
      ctx.beginPath()
      ctx.roundRect(0, y, width, 4, 2)
      ctx.fill()
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.roundRect(0, y, x, 4, 2)
      ctx.fill()
    },
    frame: ({ width, height }) => {
      const stretch = Math.min(Math.abs(at.velocity) * 5, 14)
      return {
        shapes: [
          {
            x: centre(width),
            y: height / 2,
            width: thumb + hold.value * 10 + stretch,
            height: 29 + hold.value * 8 - stretch * 0.3,
            rise: 12 + hold.value * 4,
          },
        ],
        material: { gap: 7 + hold.value * 8 },
      }
    },
  })

  const handlers = chain(props, {
    onPointerDown: () => hold.to(1),
    onPointerUp: () => hold.to(0),
    onPointerCancel: () => hold.to(0),
    onBlur: () => hold.to(0),
  })

  return (
    <span data-glass className={cn('relative block [:where(&)]:h-10 [:where(&)]:w-full', className)}>
      {canvas}
      <input
        {...props}
        {...handlers}
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const next = event.target.valueAsNumber
          play('tick', { pitch: mix(0.75, 1.3, (next - min) / (max - min)), force: 0.3, from: event.target })
          onChange(next)
        }}
        className={cn(
          'absolute inset-0 m-0 size-full cursor-grab appearance-none rounded-full bg-transparent outline-offset-2 active:cursor-grabbing',
          '[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-[44px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent',
          '[&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-[44px] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent',
        )}
      />
    </span>
  )
}
