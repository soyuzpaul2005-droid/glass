'use client'

import type { ReactNode } from 'react'
import { GlassSurface } from '../glass'
import { GlassPane } from '../Pane'
import type { Paint } from '../surface'

export type GlassMagnifierProps = {
  /** The text to read. Any HTML text works. */
  children: ReactNode
  size?: number
  start?: [number, number]
  paint?: Paint
  className?: string
}

/** A reading lens over fine print. It follows the mouse, or a finger that drags it. */
export function GlassMagnifier({ children, size = 240, start = [0.5, 0.5], paint, className }: GlassMagnifierProps) {
  return (
    <GlassSurface detail={2} paint={paint} className={className}>
      <div data-ink>{children}</div>
      <GlassPane label="Magnifier" width={size} height={size} rise={size * 0.75} cut={2.2} material={{ gap: size * 0.72, shadow: 0 }} rim={size * 0.065} start={start} follow />
    </GlassSurface>
  )
}
