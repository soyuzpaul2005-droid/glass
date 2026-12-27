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

/** A thick lens over fine print. */
export function GlassMagnifier({ children, size = 230, start = [0.5, 0.5], paint, className }: GlassMagnifierProps) {
  return (
    <GlassSurface detail={1.6} paint={paint} className={className}>
      <div data-ink>{children}</div>
      <GlassPane label="Magnifier" width={size} height={size} rise={size * 0.34} material={{ gap: size * 0.46 }} start={start} />
    </GlassSurface>
  )
}
