'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useDismiss } from '../dismiss'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, mix, wrap } from '../util'

export type MenuItem = { label: string; icon?: IconName; onSelect?: () => void }

export type GlassMenuProps = {
  label: string
  items: MenuItem[]
  /** Starts open, and stays that way until someone uses it. */
  defaultOpen?: boolean
  className?: string
}

const width = 208
const row = 44
const pad = 10
const closed = 54

/** A round button that pours out into a menu and pulls itself back together. */
export function GlassMenu({ label, items, defaultOpen = false, className }: GlassMenuProps) {
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(defaultOpen)
  const touched = useRef(false)
  const handBack = useRef(false)
  const pour = useSpring(open ? 1 : 0, { stiffness: 290, damping: 31 })
  const height = items.length * row + pad * 2

  const canvas = useGlass({
    follows: [pour],
    paint: (ctx, size) => {
      const shown = 1 - clamp(pour.value * 2.5)
      ctx.fillStyle = `rgba(10, 10, 10, ${shown})`
      for (const x of [-9, 0, 9]) {
        ctx.beginPath()
        ctx.arc(size.width / 2 + x, size.height / 2, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }
    },
    frame: (size) => ({
      shapes: [
        {
          x: size.width / 2,
          y: size.height / 2,
          width: mix(closed, size.width, pour.value),
          height: mix(closed, size.height, pour.value ** 2 * 0.4 + pour.value * 0.6),
          radius: mix(closed / 2, 28, clamp(pour.value)),
          bevel: mix(closed / 2, 22, clamp(pour.value)),
          rise: mix(20, 23, pour.value),
        },
      ],
      material: { gap: mix(12, 20, pour.value) },
    }),
  })

  function toggle(next: boolean) {
    if (next === open) return
    touched.current = true
    setOpen(next)
    play('clink', { pitch: next ? 0.86 : 1.1, force: 0.45, from: host.current })
  }

  const itemButtons = () => [...(list.current?.querySelectorAll('button') ?? [])]
  useEffect(() => {
    // A menu that starts open must not take the focus from the page.
    if (open && touched.current) itemButtons()[0]?.focus({ preventScroll: true })
    // The button can only take the focus back once the menu has closed.
    if (!open && handBack.current) trigger.current!.focus({ preventScroll: true })
    handBack.current = false
  }, [open])
  useDismiss(host, open, () => touched.current && setOpen(false))

  function close() {
    handBack.current = true
    toggle(false)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!open) return
    const buttons = itemButtons()
    const now = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: buttons.length - 1 }[event.key]
    if (next !== undefined) {
      event.preventDefault()
      buttons[wrap(next, buttons.length)].focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={host} data-glass style={{ width, height }} className={cn('relative grid shrink-0 place-items-center', className)} onKeyDown={onKeyDown}>
      {canvas}
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        inert={open}
        style={{ width: closed, height: closed }}
        className="relative col-start-1 row-start-1 rounded-full outline-offset-4"
        onClick={() => toggle(true)}
      />
      <div
        ref={list}
        id={id}
        role="menu"
        aria-label={label}
        inert={!open}
        style={{ padding: pad }}
        className={cn('relative col-start-1 row-start-1 size-full transition-[opacity,scale] duration-200', open ? 'opacity-100 delay-75' : 'scale-90 opacity-0')}
      >
        {items.map((item, i) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            tabIndex={i ? -1 : 0}
            style={{ height: row }}
            className="flex w-full items-center gap-3 rounded-[18px] px-3.5 text-left text-[15px] font-medium tracking-[-0.015em] outline-none hover:bg-black/5 focus-visible:bg-black/7"
            onClick={() => {
              play('tap', { pitch: 1.2 + i * 0.12, force: 0.45, from: host.current })
              item.onSelect?.()
              close()
            }}
          >
            {item.icon && <Icon name={item.icon} className="size-5" />}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
