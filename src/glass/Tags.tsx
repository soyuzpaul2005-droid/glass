'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { useGlass } from './glass'
import { Mark } from './Mark'
import { play } from './sound'
import { useSpring } from './spring'
import { clamp, cn } from './util'

export type GlassTagsProps = {
  label: string
  tags: readonly string[]
  onRemove: (tag: string) => void
  className?: string
}

function Tag({ name, onRemove }: { name: string; onRemove: () => void }) {
  const host = useRef<HTMLLIElement>(null)
  const wide = useRef(0)
  const here = useSpring(1, { stiffness: 420, damping: 38, precision: 0.01 })
  const remove = useRef(onRemove)
  useEffect(() => void (remove.current = onRemove))

  // The gap closes as the tag shrinks, then the list hears about it.
  useLayoutEffect(
    () =>
      here.listen(() => {
        const item = host.current!
        if (here.goal === 1) return
        const left = clamp(here.value)
        item.style.width = `${wide.current * left}px`
        item.style.marginRight = `${(left - 1) * 8}px`
        if (here.value < 0.02) remove.current()
      }),
    [here],
  )

  const canvas = useGlass({
    follows: [here],
    bleed: 44,
    frame: ({ width, height }) => {
      const size = clamp(here.value)
      return { shapes: size < 0.06 ? [] : [{ x: width / 2, y: height / 2, width: Math.max(width, 1), height: height * size, rise: 14 * size }], material: { gap: 8 } }
    },
  })

  function pop() {
    if (here.goal === 0) return
    wide.current = host.current!.offsetWidth
    host.current!.inert = true
    play('clink', { pitch: 1.5, force: 0.45, from: host.current })
    here.to(0)
  }

  return (
    <li ref={host} data-glass className="group relative flex h-10 items-center text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap select-none">
      {canvas}
      <span className="relative flex items-center gap-1 pr-1.5 pl-4 transition-opacity duration-100 group-[[inert]]:opacity-0">
        {name}
        <button type="button" aria-label={`Remove ${name}`} className="grid size-7 place-items-center rounded-full text-muted outline-offset-0 transition-colors hover:text-ink" onClick={pop}>
          <Mark name="cross" />
        </button>
      </span>
    </li>
  )
}

/** Labels you can take away. Each one shrinks to nothing and the rest close the gap. */
export function GlassTags({ label, tags, onRemove, className }: GlassTagsProps) {
  return (
    <ul aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {tags.map((tag) => (
        <Tag key={tag} name={tag} onRemove={() => onRemove(tag)} />
      ))}
    </ul>
  )
}
