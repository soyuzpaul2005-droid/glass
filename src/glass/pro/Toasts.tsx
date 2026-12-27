'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { Mark } from '../Mark'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, mix } from '../util'

export type Toast = {
  id: number
  text: string
  icon?: IconName
  /** Keep it until someone closes it. */
  stays?: boolean
}

export type GlassToastsProps = {
  /** Oldest first. */
  toasts: readonly Toast[]
  onDismiss: (id: number) => void
  /** How long each one is shown. */
  seconds?: number
  className?: string
}

const high = 46

function Item({ toast, place, seconds, onDismiss }: { toast: Toast; place: number; seconds: number; onDismiss: () => void }) {
  const host = useRef<HTMLLIElement>(null)
  const dismiss = useRef(onDismiss)
  const [leaving, setLeaving] = useState(false)
  const [held, setHeld] = useState(false)
  const here = useSpring(0, { stiffness: 260, damping: leaving ? 28 : 19, precision: 0.004 })
  const slot = useSpring(place, { stiffness: 260, damping: 30 })
  useEffect(() => void (dismiss.current = onDismiss))
  useEffect(() => here.to(leaving ? 0 : 1), [here, leaving])
  useEffect(() => here.listen(() => here.goal === 0 && here.value < 0.03 && dismiss.current()), [here])

  useLayoutEffect(() => {
    const move = () => {
      host.current!.style.transform = `translate(-50%, ${-slot.value * (high + 10) + (1 - here.value) * 26}px)`
    }
    move()
    const stops = [slot.listen(move), here.listen(move)]
    return () => stops.forEach((off) => off())
  }, [slot, here])

  useEffect(() => {
    if (toast.stays || held || leaving) return
    const timer = setTimeout(() => setLeaving(true), seconds * 1000)
    return () => clearTimeout(timer)
  }, [toast.stays, held, leaving, seconds])

  // It lands as a drop and spreads to the length of its text.
  const canvas = useGlass({
    follows: [here, slot],
    bleed: 50,
    frame: ({ width, height }) => {
      const size = clamp(here.value, 0, 1.15)
      const drop = height * clamp(size * 2)
      return { shapes: size < 0.04 ? [] : [{ x: width / 2, y: height / 2, width: mix(drop, width, size), height: drop, rise: 17 * clamp(size * 2) }], material: { gap: mix(4, 13, size) } }
    },
  })

  return (
    <li
      ref={host}
      data-glass
      inert={leaving}
      style={{ height: high }}
      className="absolute bottom-0 left-1/2 flex items-center text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {canvas}
      <span className={cn('relative flex items-center gap-2.5 pr-2 pl-4 transition-opacity duration-150', leaving ? 'opacity-0' : 'delay-100 starting:opacity-0')}>
        {toast.icon && <Icon name={toast.icon} className="size-5" />}
        {toast.text}
        <button type="button" aria-label="Dismiss" className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:text-ink" onClick={() => setLeaving(true)}>
          <Mark name="cross" />
        </button>
      </span>
    </li>
  )
}

/** Short messages that land like drops, stack up, and dry away. */
export function GlassToasts({ toasts, onDismiss, seconds = 4, className }: GlassToastsProps) {
  const count = useRef(toasts.length)
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (toasts.length > count.current) play('clink', { pitch: 1.05, force: 0.5, from: host.current })
    count.current = toasts.length
  }, [toasts.length])

  return (
    <div ref={host} role="status" className={cn('relative', className)}>
      <ul>
        {toasts.map((toast, i) => (
          <Item key={toast.id} toast={toast} place={toasts.length - 1 - i} seconds={seconds} onDismiss={() => onDismiss(toast.id)} />
        ))}
      </ul>
    </div>
  )
}
