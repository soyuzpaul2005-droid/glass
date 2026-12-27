'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { useGlass } from '../glass'
import { Mark } from '../Mark'
import type { Shape } from '../renderer'
import { play } from '../sound'
import { useSpring, useSprings } from '../spring'
import { cn } from '../util'

export type GlassAccordionProps = {
  items: { title: string; content: ReactNode }[]
  /** Which one starts open. Leave it out to start with all of them closed. */
  defaultOpen?: number
  className?: string
}

const split = 9
const corner = 20

/** One slab of glass that breaks where you open it. */
export function GlassAccordion({ items, defaultOpen = -1, className }: GlassAccordionProps) {
  const id = useId()
  const rows = useRef<(HTMLDivElement | null)[]>([])
  const [open, setOpen] = useState(defaultOpen)
  const settle = useSpring(0)
  // One gap between every two neighbours. It opens when either of them does.
  const gaps = useSprings(items.slice(1).map((_, i) => (open === i || open === i + 1 ? 1 : 0)), { stiffness: 300, damping: 32 })

  const canvas = useGlass({
    follows: [...gaps, settle],
    frame: ({ width }) => {
      const shapes: Shape[] = []
      let top = 0
      items.forEach((_, i) => {
        const row = rows.current[i]
        if (!row) return
        const gap = gaps[i]?.value ?? 1
        // Rows that are still in one piece are drawn as one piece.
        if (gap < 0.01) return
        // A row that is breaking off reaches into the next one, to hide its round corners.
        const reach = corner * Math.max(1 - gap, 0)
        const half = i < items.length - 1 ? (gap * split) / 2 : 0
        const bottom = row.offsetTop + row.offsetHeight
        const height = bottom - half + reach - top
        shapes.push({ x: width / 2, y: top + height / 2, width, height, radius: corner, bevel: 15, rise: 14 })
        top = bottom + half - reach
      })
      return { shapes, material: { gap: 13, merge: 5 } }
    },
  })

  function toggle(i: number) {
    const next = i === open ? -1 : i
    play(next < 0 ? 'thud' : 'clink', { pitch: next < 0 ? 1.7 : 0.9 + i * 0.12, force: 0.4, from: rows.current[i] })
    setOpen(next)
  }

  return (
    <div data-glass className={cn('relative w-full', className)}>
      {canvas}
      {items.map(({ title, content }, i) => (
        <div key={title} ref={(element) => void (rows.current[i] = element)} className="relative">
          <h4>
            <button
              type="button"
              id={`${id}-${i}`}
              aria-expanded={i === open}
              aria-controls={`${id}-${i}-panel`}
              className="flex h-13 w-full items-center justify-between gap-4 rounded-[20px] px-5 text-left text-[15px] font-medium tracking-[-0.015em] outline-offset-0"
              onClick={() => toggle(i)}
            >
              {title}
              <Mark name="plus" className={cn('transition-transform duration-300', i === open && 'rotate-45')} />
            </button>
          </h4>
          <div
            id={`${id}-${i}-panel`}
            role="region"
            aria-labelledby={`${id}-${i}`}
            inert={i !== open}
            className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-out', i === open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0')}
          >
            <div className="overflow-hidden">
              <div className="px-5 pb-5 text-[15px] leading-normal text-muted">{content}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
