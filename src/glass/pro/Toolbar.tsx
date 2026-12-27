'use client'

import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useGlass } from '../glass'
import { play } from '../sound'
import { useSprings } from '../spring'
import { cn, wrap } from '../util'

export type Tool = { id: string; label: string; glyph: ReactNode }

export type GlassToolbarProps = {
  label: string
  tools: readonly Tool[]
  /** The ids that are switched on. */
  value: readonly string[]
  onChange: (value: string[]) => void
  className?: string
}

const cell = 48

/** Toggles that swell when they are on. Two in a row run together. */
export function GlassToolbar({ label, tools, value, onChange, className }: GlassToolbarProps) {
  const host = useRef<HTMLDivElement>(null)
  const swells = useSprings(tools.map(({ id }) => (value.includes(id) ? 1 : 0)), { stiffness: 420, damping: 38 })

  const canvas = useGlass({
    follows: swells,
    bleed: 48,
    frame: ({ height }) => ({
      shapes: swells.map((swell, i) => {
        const size = 37 + swell.value * 8
        return { x: (i + 0.5) * cell, y: height / 2, width: size, height: size, radius: 14 + swell.value * 2, rise: 9 + swell.value * 6 }
      }),
      material: { gap: 9, merge: 13 },
    }),
  })

  function toggle(id: string, i: number) {
    const on = !value.includes(id)
    play(on ? 'clink' : 'tap', { pitch: 0.86 + i * 0.12, force: 0.42, from: host.current })
    onChange(on ? [...value, id] : value.filter((other) => other !== id))
  }

  function onKeyDown(event: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!by) return
    event.preventDefault()
    const buttons = [...host.current!.querySelectorAll('button')]
    buttons[wrap(buttons.indexOf(document.activeElement as HTMLButtonElement) + by, buttons.length)].focus()
  }

  return (
    <div ref={host} data-glass role="toolbar" aria-label={label} style={{ height: cell }} className={cn('relative flex shrink-0', className)} onKeyDown={onKeyDown}>
      {canvas}
      {tools.map(({ id, label: name, glyph }, i) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          aria-pressed={value.includes(id)}
          tabIndex={i ? -1 : 0}
          style={{ width: cell }}
          className="relative grid h-full place-items-center rounded-2xl text-lg text-muted outline-offset-0 transition-colors select-none aria-pressed:text-ink"
          onClick={() => toggle(id, i)}
        >
          {glyph}
        </button>
      ))}
    </div>
  )
}
