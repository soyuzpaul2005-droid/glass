'use client'

import { useId, useState } from 'react'
import { useGlass } from '../glass'
import { icons } from '../icons'
import { artboard, drawParts } from '../mold'
import { play } from '../sound'
import { useSprings } from '../spring'
import { cn, ink } from '../util'

export type GlassRatingProps = {
  label: string
  value: number
  onChange: (value: number) => void
  count?: number
  size?: number
  className?: string
}

const notes = [1, 1.122, 1.26, 1.498, 1.682, 2]
const star = icons.star.glass

/** Stars cast in glass. Ink fills them from below. */
export function GlassRating({ label, value, onChange, count = 5, size = 48, className }: GlassRatingProps) {
  const name = useId()
  const [over, setOver] = useState(0)
  const shown = over || value
  const stars = Array.from({ length: count }, (_, i) => i)
  const fills = useSprings(stars.map((i) => (i < shown ? 1 : 0)), { stiffness: 420, damping: 38 })
  const lifts = useSprings(stars.map((i) => (i === over - 1 ? 1 : 0)), { stiffness: 420, damping: 38 })

  const canvas = useGlass({
    follows: [...fills, ...lifts],
    bleed: 44,
    paint: (ctx) => {
      ctx.fillStyle = ctx.strokeStyle = ink
      fills.forEach((fill, i) => {
        const scale = (size / artboard) * 0.72 * fill.value
        if (scale < 0.02) return
        ctx.save()
        ctx.translate((i + 0.5) * size, size / 2 + size * 0.02)
        ctx.scale(scale, scale)
        ctx.translate(-artboard / 2, -artboard / 2)
        drawParts(ctx, star)
        ctx.restore()
      })
    },
    frame: () => ({
      shapes: lifts.map((lift, i) => {
        const wide = size * (0.96 + lift.value * 0.14)
        return { parts: star, x: (i + 0.5) * size, y: size / 2 - lift.value * 3, width: wide, height: wide, rise: 1.05 }
      }),
      material: { gap: 5, shadow: 1.3 },
    }),
  })

  return (
    <div data-glass role="radiogroup" aria-label={label} style={{ width: size * count, height: size }} className={cn('relative flex shrink-0', className)} onPointerLeave={() => setOver(0)}>
      {canvas}
      {stars.map((i) => (
        <input
          key={i}
          type="radio"
          name={name}
          aria-label={i ? `${i + 1} stars` : '1 star'}
          checked={i + 1 === value}
          style={{ width: size, height: size }}
          className="relative m-0 cursor-pointer appearance-none rounded-xl outline-offset-0"
          onPointerEnter={(event) => {
            if (event.pointerType !== 'mouse') return
            setOver(i + 1)
            play('tick', { pitch: 0.55 * notes[i % notes.length], force: 0.5, from: event.currentTarget })
          }}
          onChange={(event) => {
            onChange(i + 1)
            for (let n = 0; n <= i; n++) play('clink', { pitch: 0.62 * notes[n % notes.length], force: 0.34, delay: n * 0.055, from: event.target })
          }}
        />
      ))}
    </div>
  )
}
