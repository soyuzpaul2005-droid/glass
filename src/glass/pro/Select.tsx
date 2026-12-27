'use client'

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useDismiss } from '../dismiss'
import { useGlass } from '../glass'
import { Mark } from '../Mark'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, wrap } from '../util'

export type GlassSelectProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  /** Sends the choice along when it is part of a form. */
  name?: string
  className?: string
}

const row = 46

/** The list unrolls around the glass, which stays where it was and becomes the pointer. */
export function GlassSelect<T extends string>({ label, options, value, onChange, name, className }: GlassSelectProps<T>) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const chosen = Math.max(options.indexOf(value), 0)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(chosen)
  const unroll = useSpring(open ? 1 : 0, { stiffness: 320, damping: 33 })
  const anchor = useSpring(chosen, { stiffness: 320, damping: 33 })
  const at = useSpring(open ? active : chosen, { stiffness: 460, damping: 39 })
  const hidden = () => -anchor.value * row * (1 - unroll.value)

  useLayoutEffect(() => {
    const place = () => {
      panel.current!.style.top = `${-anchor.value * row * unroll.value}px`
      panel.current!.style.height = `${row * (1 + (options.length - 1) * clamp(unroll.value, 0, 1.2))}px`
      list.current!.style.transform = `translateY(${hidden()}px)`
    }
    place()
    const stops = [unroll.listen(place), anchor.listen(place)]
    return () => stops.forEach((off) => off())
  })

  const canvas = useGlass({
    follows: [unroll, anchor, at],
    ink: true,
    frame: ({ width }) => ({
      shapes: [{ x: width / 2, y: (at.value + 0.5) * row + hidden(), width: width + 4, height: row + 4, bevel: 15, rise: 14 }],
      material: { gap: 9 + unroll.value * 4 },
    }),
  })

  function show(next: boolean) {
    if (next === open) return
    setActive(chosen)
    setOpen(next)
    play('clink', { pitch: next ? 0.9 : 1.08, force: 0.4, from: panel.current })
  }

  function look(i: number) {
    if (i === active) return
    setActive(i)
    play('tick', { pitch: 1.1 - (i / options.length) * 0.4, force: 0.35, from: panel.current })
  }

  function choose(i: number) {
    setActive(i)
    setOpen(false)
    play('clink', { pitch: 1.12, force: 0.45, from: panel.current })
    if (options[i] !== value) onChange(options[i])
  }

  useDismiss(panel, open, () => setOpen(false))

  function onKeyDown(event: KeyboardEvent) {
    const letter = event.key.length === 1 && event.key !== ' ' ? event.key.toLowerCase() : ''
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        show(true)
      }
      return
    }
    const next = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 }[event.key]
    if (next !== undefined) look(wrap(next, options.length))
    else if (event.key === 'Enter' || event.key === ' ' || event.key === 'Tab') choose(active)
    else if (event.key === 'Escape') show(false)
    else if (letter) {
      const found = options.findIndex((_, i) => options[wrap(active + 1 + i, options.length)].toLowerCase().startsWith(letter))
      if (found >= 0) look(wrap(active + 1 + found, options.length))
    } else return
    if (event.key !== 'Tab') event.preventDefault()
  }

  return (
    <div style={{ height: row }} className={cn('relative w-full', open && 'z-20', className)}>
      <div
        ref={panel}
        data-glass
        style={{ height: row }}
        className={cn('absolute inset-x-0 top-0 rounded-[23px] bg-[#dcdcdc] transition-shadow duration-300', open && 'shadow-[0_20px_48px_rgb(0_0_0/0.14)]')}
        // Pressing an option would take the focus away and close the list before the click arrives.
        onMouseDown={(event) => event.preventDefault()}
      >
        <div className="absolute inset-0 overflow-hidden rounded-[23px]">
          <div ref={list} id={id} role="listbox" aria-label={label}>
            {options.map((option, i) => (
              <div
                key={option}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === chosen}
                style={{ height: row }}
                className="flex cursor-pointer items-center px-5 text-base font-medium tracking-[-0.015em] select-none"
                onPointerMove={() => open && look(i)}
                onClick={() => open && choose(i)}
              >
                <span data-ink>{option}</span>
              </div>
            ))}
          </div>
        </div>
        {canvas}
        <span style={{ height: row }} className={cn('pointer-events-none absolute top-0 right-4 grid place-items-center transition-opacity duration-150', open && 'opacity-0')}>
          <Mark name="open" />
        </span>
      </div>
      <button
        type="button"
        role="combobox"
        aria-label={`${label}: ${value}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className={cn('absolute inset-0 rounded-full outline-offset-4', open && 'pointer-events-none')}
        onClick={(event) => {
          // Safari doesn't focus a button that is clicked, and the arrow keys need it.
          event.currentTarget.focus()
          show(true)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  )
}
