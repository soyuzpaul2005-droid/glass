'use client'

import { useState } from 'react'
import { useGlass } from '../glass'
import { fillWith, usePictures } from '../picture'
import { play } from '../sound'
import { useSpring, whileHeld } from '../spring'
import type { Paint } from '../surface'
import { cn } from '../util'

export type GlassCompareProps = {
  label: string
  /** The address of a picture, or a function that draws one. */
  before: string | Paint
  after: string | Paint
  className?: string
}

/** Two pictures and a glass rod. What lies behind the rod bends. */
export function GlassCompare({ label, before, after, className }: GlassCompareProps) {
  const [value, setValue] = useState(50)
  const at = useSpring(value / 100, { stiffness: 520, damping: 42, precision: 0.0004 })
  const hold = useSpring(0, { stiffness: 420, damping: 38 })
  const pictureOf = usePictures([before, after].filter((source) => typeof source === 'string'))
  const show = (source: string | Paint, ...[ctx, size]: Parameters<Paint>) => {
    if (typeof source !== 'string') return source(ctx, size)
    const image = pictureOf(source)
    if (image) fillWith(ctx, image, 0, 0, size.width, size.height)
  }

  const canvas = useGlass({
    follows: [at, hold],
    bleed: 40,
    paint: (ctx, size) => {
      const x = at.value * size.width
      ctx.beginPath()
      ctx.roundRect(0, 0, size.width, size.height, 20)
      ctx.clip()
      ctx.save()
      show(before, ctx, size)
      ctx.restore()
      ctx.beginPath()
      ctx.rect(x, 0, size.width - x, size.height)
      ctx.clip()
      show(after, ctx, size)
    },
    frame: ({ width, height }) => {
      const x = at.value * width
      const grip = 50 + hold.value * 8
      return {
        shapes: [
          { x, y: height / 2, width: 18, height: height + 12, rise: 9 },
          { x, y: height / 2, width: grip, height: grip, rise: 19 + hold.value * 3 },
        ],
        material: { gap: 12 + hold.value * 5, merge: 26 },
      }
    },
  })

  return (
    <div data-glass className={cn('relative w-full', className)} {...whileHeld(hold)}>
      {canvas}
      <input
        type="range"
        aria-label={label}
        value={value}
        className="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none rounded-[20px] bg-transparent outline-offset-6 [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
        onChange={(event) => {
          play('tick', { pitch: 0.7 + event.target.valueAsNumber / 220, force: 0.28, from: event.target })
          setValue(event.target.valueAsNumber)
        }}
      />
    </div>
  )
}
