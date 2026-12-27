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
      <GlassPane label="Magnifier" width={size} height={size} rise={size * 0.75} cut={2.2} material={{ gap: size * 0.72, shadow: 0 }} start={start} follow>
        {/* Plain borders: a browser stalls the first time it meets a masked gradient. */}
        <span aria-hidden className="absolute inset-0 rounded-full border-10 border-[#0c0c0c] shadow-[0_22px_44px_-10px_rgb(0_0_0/0.4)]" />
        <span aria-hidden className="absolute inset-[3px] rounded-full border border-white/20" />
        <span aria-hidden className="absolute inset-[9px] rounded-full border border-white/35" />
      </GlassPane>
    </GlassSurface>
  )
}
