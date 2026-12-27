'use client'

import { useRef } from 'react'
import { useGlass } from './glass'
import { useClock } from './spring'
import { cn } from './util'

export type GlassSpinnerProps = { label?: string; size?: number; className?: string }

const drops = [0, 1, 2]

/** Three drops chasing each other. They join when they touch and pull apart again. */
export function GlassSpinner({ label = 'Loading', size = 92, className }: GlassSpinnerProps) {
  const host = useRef<HTMLSpanElement>(null)
  const clock = useClock(host)

  const canvas = useGlass({
    follows: [clock],
    bleed: 44,
    frame: () => ({
      shapes: drops.map((i) => {
        const time = clock.value * 2.3
        const angle = time + (i / drops.length) * Math.PI * 2 + Math.sin(time * 0.9 + i * 2.1) * 0.85
        const wide = size * (0.36 + 0.05 * Math.sin(time * 1.3 + i * 2.1))
        return { x: size / 2 + Math.cos(angle) * size * 0.3, y: size / 2 + Math.sin(angle) * size * 0.3, width: wide, height: wide, rise: wide * 0.38 }
      }),
      material: { gap: 8, merge: size * 0.2 },
    }),
  })

  return (
    <span ref={host} data-glass role="status" aria-label={label} style={{ width: size, height: size }} className={cn('relative inline-block shrink-0', className)}>
      {canvas}
    </span>
  )
}
