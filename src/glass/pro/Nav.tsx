'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useDismiss } from '../dismiss'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { stop } from '../loop'
import { play } from '../sound'
import { Spring, useSpring } from '../spring'
import { clamp, cn, mix } from '../util'

export type NavLink = { name: string; hint?: string; icon?: IconName; href: string }

/** A plain link, or a name that opens a panel of links. */
export type NavItem = { name: string } & ({ href: string; links?: undefined } | { links: NavLink[]; href?: undefined })

export type GlassNavProps = {
  label: string
  items: readonly NavItem[]
  /** Sits at the right end, usually a button. */
  action?: ReactNode
  /** Which panel starts open. It stays that way until someone uses the bar. */
  defaultOpen?: number
  className?: string
}

const bar = 56
const drop = 14
const motion = { stiffness: 280, damping: 31, precision: 0.1 }

/** A site's menu bar. Panels pour out of it, and flow into each other as you move along. */
export function GlassNav({ label, items, action, defaultOpen = -1, className }: GlassNavProps) {
  const id = useId()
  const host = useRef<HTMLElement>(null)
  const triggers = useRef<(HTMLElement | null)[]>([])
  const panels = useRef<(HTMLDivElement | null)[]>([])
  const layer = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const [open, setOpen] = useState(defaultOpen)
  const pour = useSpring(open >= 0 ? 1 : 0, { stiffness: 230, damping: 28 })
  const [[x, width, height]] = useState(() => [new Spring(0, motion), new Spring(200, motion), new Spring(120, motion)])
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      ;[x, width, height].forEach(stop)
    },
    [x, width, height],
  )

  // Measure the panel that should show, and send the glass there. The first one has nowhere to come from.
  const last = useRef(-1)
  useLayoutEffect(() => {
    const aim = (jump: boolean) => {
      const tallest = Math.max(...panels.current.map((panel) => panel?.offsetHeight ?? 0))
      layer.current!.style.height = `${bar + drop + tallest}px`
      const panel = panels.current[open]
      const trigger = triggers.current[open]
      if (!panel || !trigger) return
      const half = panel.offsetWidth / 2
      const room = host.current!.offsetWidth
      const centre = half * 2 > room ? room / 2 : clamp(trigger.offsetLeft + trigger.offsetWidth / 2, half, room - half)
      const goals = [[x, centre], [width, panel.offsetWidth], [height, panel.offsetHeight]] as const
      for (const [spring, goal] of goals) jump ? spring.jump(goal) : spring.to(goal)
    }
    aim(last.current < 0)
    last.current = open
    const sized = new ResizeObserver(() => aim(true))
    sized.observe(host.current!)
    return () => sized.disconnect()
  }, [open, x, width, height])

  useLayoutEffect(() => {
    const place = () => {
      for (const panel of panels.current) if (panel) panel.style.left = `${x.value - panel.offsetWidth / 2}px`
    }
    place()
    return x.listen(place)
  }, [x])

  const canvas = useGlass({
    follows: [pour, x, width, height],
    frame: (size) => {
      const out = clamp(pour.value, 0, 1.15)
      const slab = { x: size.width / 2, y: bar / 2, width: size.width, height: bar, bevel: 20, rise: 18 }
      if (out < 0.03) return { shapes: [slab], material: { gap: 14, merge: 0.01 } }
      const tall = mix(24, height.value, out)
      return {
        shapes: [slab, { x: x.value, y: mix(bar / 2, bar + drop + height.value / 2, out), width: mix(48, width.value, out), height: tall, radius: Math.min(28, tall / 2), bevel: 20, rise: 18 }],
        // It lets go of the bar once it is out.
        material: { gap: 14, merge: mix(26, 6, clamp(pour.value)) },
      }
    },
  })

  const touched = useRef(false)
  useDismiss(host, open >= 0, (byKey) => {
    if (!touched.current) return
    // Whoever was inside the panel goes back to the name that opened it.
    if (byKey && panels.current[open]?.contains(document.activeElement)) triggers.current[open]?.focus()
    show(-1)
  })

  function show(next: number) {
    clearTimeout(timer.current)
    touched.current = true
    if (next === open) return
    setOpen(next)
    if (next >= 0) play('clink', { pitch: 0.85 + next * 0.13, force: 0.34, from: triggers.current[next] })
  }
  const pointer = useRef('')
  // Pointing with a mouse has already opened it, so a click must not close it again. A tap may.
  const press = (i: number, byKeyboard: boolean) => show(open === i && (byKeyboard || pointer.current !== 'mouse') ? -1 : i)

  const leave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    timer.current = window.setTimeout(() => setOpen(-1), 220)
  }

  const link = 'relative flex h-full items-center rounded-full px-2.5 text-[15px] min-[380px]:px-3.5 sm:px-4 font-medium tracking-[-0.01em] outline-offset-0'

  return (
    <nav
      ref={host}
      aria-label={label}
      style={{ height: bar }}
      className={cn('relative z-10 w-full', className)}
      onPointerEnter={() => clearTimeout(timer.current)}
      onPointerLeave={leave}
      // Focus that goes nowhere is a click inside the panel in Safari, which must not close it.
      onBlur={(event) => event.relatedTarget && !host.current!.contains(event.relatedTarget) && show(-1)}
    >
      <div ref={layer} data-glass className="pointer-events-none absolute inset-x-0 top-0">
        {canvas}
      </div>
      <div className="relative flex h-full items-center justify-between gap-4 pr-2 pl-2">
        <div className="flex h-full">
          {items.map((item, i) =>
            item.links ? (
              <button
                key={item.name}
                ref={(element) => void (triggers.current[i] = element)}
                type="button"
                aria-expanded={open === i}
                aria-controls={`${id}-${i}`}
                className={link}
                onPointerEnter={(event) => event.pointerType === 'mouse' && show(i)}
                onPointerDown={(event) => void (pointer.current = event.pointerType)}
                onClick={(event) => press(i, event.detail === 0)}
              >
                {item.name}
              </button>
            ) : (
              <a key={item.name} ref={(element) => void (triggers.current[i] = element)} href={item.href} className={link} onPointerEnter={(event) => event.pointerType === 'mouse' && show(-1)}>
                {item.name}
              </a>
            ),
          )}
        </div>
        {action}
      </div>
      {items.map(({ name, links }, i) =>
        links ? (
          <div
            key={name}
            ref={(element) => void (panels.current[i] = element)}
            id={`${id}-${i}`}
            inert={open !== i}
            style={{ top: bar + drop }}
            className={cn('absolute grid w-max max-w-full gap-0.5 p-2.5 transition-opacity duration-200', links.length > 3 && 'sm:grid-cols-2', open === i ? 'opacity-100 delay-75' : 'opacity-0')}
          >
            {links.map((link) => (
              <a key={link.name} href={link.href} className="flex items-center gap-3.5 rounded-[18px] py-2.5 pr-5 pl-3 transition-colors hover:bg-black/5">
                {link.icon && <Icon name={link.icon} className="size-7" />}
                <span className="grid leading-snug">
                  <span className="text-[15px] font-medium tracking-[-0.01em]">{link.name}</span>
                  {link.hint && <span className="text-[13px] text-muted">{link.hint}</span>}
                </span>
              </a>
            ))}
          </div>
        ) : null,
      )}
    </nav>
  )
}
