'use client'

import { useGlass } from './glass'
import { useSpring } from './spring'
import { clamp, cn, ink, mix } from './util'

export type GlassProgressProps = { label: string; value: number; max?: number; className?: string }

const wall = 6

/** Ink rising through a glass tube. It leans forward when it speeds up. */
export function GlassProgress({ label, value, max = 100, className }: GlassProgressProps) {
  const at = useSpring(clamp(value / max), { stiffness: 80, damping: 16, precision: 0.0005 })

  const canvas = useGlass({
    follows: [at],
    bleed: 44,
    paint: (ctx, { width, height }) => {
      const end = mix(wall, width - wall, clamp(at.value))
      if (end - wall < 1) return
      const lean = clamp(at.velocity * 26, -9, 9)
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(wall, wall, width - wall * 2, height - wall * 2, height / 2 - wall)
      ctx.clip()
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(end - lean, 0)
      ctx.quadraticCurveTo(end + 3, height / 2, end + lean, height)
      ctx.lineTo(0, height)
      ctx.fill()
      ctx.restore()
    },
    frame: ({ width, height }) => ({ shapes: [{ x: width / 2, y: height / 2, width, height, rise: height * 0.4 }], material: { gap: 3 } }),
  })

  return (
    <div data-glass role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} className={cn('relative [:where(&)]:h-8 [:where(&)]:w-full', className)}>
      {canvas}
    </div>
  )
}
