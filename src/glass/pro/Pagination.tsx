'use client'

import { useRef } from 'react'
import { useGlass } from '../glass'
import { Mark } from '../Mark'
import { play } from '../sound'
import { useSpring } from '../spring'
import { cn } from '../util'

export type GlassPaginationProps = {
  label?: string
  /** How many pages there are. The first page is 1. */
  count: number
  page: number
  onChange: (page: number) => void
  className?: string
}

const cell = 38

/** Always five slots once there are more pages than that. A 0 is a gap. */
function slotsFor(count: number, page: number) {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1)
  if (page <= 3) return [1, 2, 3, 0, count]
  if (page >= count - 2) return [1, 0, count - 2, count - 1, count]
  return [1, 0, page, 0, count]
}

/** A drop that jumps from page to page, with a second one catching up behind it. */
export function GlassPagination({ label = 'Pages', count, page, onChange, className }: GlassPaginationProps) {
  const host = useRef<HTMLElement>(null)
  const slots = slotsFor(count, page)
  const slot = slots.indexOf(page)
  const lead = useSpring(slot, { stiffness: 420, damping: 38 })
  const trail = useSpring(slot, { stiffness: 150, damping: 23 })

  const canvas = useGlass({
    follows: [lead, trail],
    ink: true,
    bleed: 48,
    frame: ({ height }) => {
      const drop = (at: number, size: number) => ({ x: (at + 1.5) * cell, y: height / 2, width: size, height: size, bevel: 12, rise: 12 })
      return { shapes: [drop(lead.value, 38), drop(trail.value, 32)], material: { gap: 10, merge: 14 } }
    },
  })

  function go(to: number) {
    if (to < 1 || to > count || to === page) return
    play('clink', { pitch: to > page ? 1.14 : 0.92, force: 0.42, from: host.current })
    onChange(to)
  }

  const step = (by: number, name: string) => (
    <button
      type="button"
      aria-label={name}
      disabled={page + by < 1 || page + by > count}
      style={{ width: cell }}
      className="relative grid h-full place-items-center rounded-full outline-offset-0 transition-opacity disabled:opacity-25"
      onClick={() => go(page + by)}
    >
      <Mark name={by < 0 ? 'left' : 'right'} />
    </button>
  )

  return (
    <nav ref={host} data-glass aria-label={label} className={cn('relative flex h-11 shrink-0', className)}>
      {step(-1, 'Previous page')}
      {slots.map((to, i) =>
        to ? (
          <button
            key={i}
            type="button"
            aria-label={`Page ${to}`}
            aria-current={to === page ? 'page' : undefined}
            style={{ width: cell }}
            className="grid h-full place-items-center rounded-full text-[15px] font-medium tabular-nums outline-offset-0 select-none"
            onClick={() => go(to)}
          >
            <span data-ink>{to}</span>
          </button>
        ) : (
          <span key={i} aria-hidden style={{ width: cell }} className="grid h-full place-items-center text-muted">
            <span data-ink>…</span>
          </span>
        ),
      )}
      {canvas}
      {step(1, 'Next page')}
    </nav>
  )
}
