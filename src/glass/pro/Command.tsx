'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { GlassInput } from '../Input'
import { play } from '../sound'
import { useSpring } from '../spring'
import { cn, wrap } from '../util'

export type Command = { name: string; icon: IconName; hint?: string; run: () => void }

export type GlassCommandProps = {
  label: string
  placeholder?: string
  commands: readonly Command[]
  /** How many are shown at once. */
  size?: number
  className?: string
}

const row = 46
const pad = 14

/** A card of glass. Type, move, press Enter. A bar of glass marks the command that will run. */
export function GlassCommand({ label, placeholder = 'Type a command', commands, size = 6, className }: GlassCommandProps) {
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = commands.filter(({ name }) => words.every((word) => name.toLowerCase().includes(word))).slice(0, size)
  const now = Math.min(active, Math.max(found.length - 1, 0))
  const at = useSpring(now, { stiffness: 460, damping: 39 })
  const here = useSpring(found.length ? 1 : 0, { stiffness: 380, damping: 36 })

  const canvas = useGlass({
    follows: [at, here],
    ink: true,
    frame: ({ width }) => {
      const stretch = Math.min(Math.abs(at.velocity) * 0.5, 10)
      const height = (row + stretch) * here.value
      return { shapes: height < 4 ? [] : [{ x: width / 2, y: (at.value + 0.5) * row, width: width - stretch, height, radius: 18, bevel: 12, rise: 12 }], material: { gap: 10 } }
    },
  })

  const card = useGlass({
    frame: ({ width, height }) => ({ shapes: [{ x: width / 2, y: height / 2, width, height, radius: 26 + pad, bevel: 20, rise: 17 }], material: { gap: 16 } }),
  })

  function look(i: number) {
    if (i === now) return
    setActive(i)
    play('tick', { pitch: 1.15 - (i / size) * 0.4, force: 0.4, from: host.current })
  }

  function run(command: Command | undefined) {
    if (!command) return
    play('clink', { pitch: 1.1, force: 0.45, from: host.current })
    command.run()
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowDown: now + 1, ArrowUp: now - 1 }[event.key]
    if (next !== undefined && found.length) look(wrap(next, found.length))
    else if (event.key === 'Enter') run(found[now])
    else if (event.key === 'Escape' && query) setQuery('')
    else return
    event.preventDefault()
  }

  return (
    <div data-glass style={{ padding: pad }} className={cn('relative w-full', className)}>
      {card}
      <GlassInput
        label={label}
        icon="search"
        placeholder={placeholder}
        value={query}
        role="combobox"
        aria-expanded
        aria-controls={id}
        aria-activedescendant={found.length ? `${id}-${now}` : undefined}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
      />
      <div ref={host} data-glass style={{ height: row * size }} className="relative mt-3">
        <div id={id} role="listbox" aria-label={label} onMouseDown={(event) => event.preventDefault()}>
          {found.map((command, i) => (
            <div
              key={command.name}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === now}
              data-ink
              style={{ height: row }}
              className="flex cursor-pointer items-center gap-3.5 px-5 text-[15px] font-medium tracking-[-0.01em] select-none"
              onPointerMove={() => look(i)}
              onClick={() => run(command)}
            >
              <Icon name={command.icon} className="size-5" />
              {command.name}
              {command.hint && <span className="ml-auto font-normal text-muted">{command.hint}</span>}
            </div>
          ))}
        </div>
        <p role="status" className="px-5 pt-3 text-[15px] text-muted empty:hidden">
          {!found.length && `Nothing matches “${query}”.`}
        </p>
        {canvas}
      </div>
    </div>
  )
}
