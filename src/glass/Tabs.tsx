'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring, whileHeld } from './spring'
import { cn, wrap } from './util'

export type GlassTabsProps = {
  label: string
  /** `icon` goes in front of the name. The glass bends it too if it is an SVG made of paths. */
  tabs: { name: string; icon?: ReactNode; content: ReactNode }[]
  className?: string
}

/** Tabs with one piece of glass that glides over the names and bends them. */
export function GlassTabs({ label, tabs, className }: GlassTabsProps) {
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(0)
  const at = useSpring(now, { stiffness: 260, damping: 30 })
  const press = useSpring(0, { stiffness: 500, damping: 41 })

  const canvas = useGlass({
    follows: [at, press],
    ink: true,
    frame: ({ width, height }) => {
      const cell = width / tabs.length
      const stretch = Math.min(Math.abs(at.velocity) * 2, 22)
      return {
        shapes: [
          {
            x: (at.value + 0.5) * cell,
            y: height / 2,
            width: cell + 4 + stretch + press.value * 6,
            height: height + 6 - stretch * 0.2 + press.value * 5,
            bevel: 14,
            rise: 14,
          },
        ],
        material: { gap: 10 + press.value * 6 },
      }
    },
  })

  function choose(i: number) {
    if (i === now) return
    play('clink', { pitch: 0.8 + i * 0.16, force: 0.42, from: list.current?.children[i] })
    setNow(i)
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    choose(wrap(next, tabs.length))
    ;(list.current?.children[wrap(next, tabs.length)] as HTMLElement).focus()
  }

  return (
    <div className={cn('flex flex-col items-center gap-6', className)}>
      <div
        ref={list}
        data-glass
        role="tablist"
        aria-label={label}
        className="relative inline-grid auto-cols-fr grid-flow-col rounded-full bg-black/8"
        onKeyDown={onKeyDown}
        {...whileHeld(press)}
      >
        {tabs.map(({ name, icon }, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${id}-${i}`}
            aria-controls={`${id}-panel`}
            aria-selected={i === now}
            tabIndex={i === now ? 0 : -1}
            className="h-11 rounded-full px-5 text-base font-medium tracking-[-0.015em] text-muted outline-offset-4 select-none aria-selected:text-ink"
            onClick={() => choose(i)}
          >
            <span data-ink className="inline-flex items-center gap-2">
              {icon}
              {name}
            </span>
          </button>
        ))}
        {canvas}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${now}`} tabIndex={0} className="rounded-lg outline-offset-4">
        {tabs[now].content}
      </div>
    </div>
  )
}
