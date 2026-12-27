'use client'

import { useRef, useState, type ComponentProps, type FocusEvent, type MouseEvent, type PointerEvent } from 'react'
import { useDismiss } from './dismiss'
import { useGlass } from './glass'
import { Icon } from './Icon'
import type { IconName } from './icons'
import { play } from './sound'
import { useSpring } from './spring'
import { chain, cn, mix } from './util'

export type GlassTooltipProps = Omit<ComponentProps<'button'>, 'children'> & {
  label: string
  icon: IconName
  /** Show the name until someone points at the button. */
  defaultOpen?: boolean
}

const high = 36

/** An icon button. Point at it and its name pulls away from the glass like a drop. */
export function GlassTooltip({ label, icon, defaultOpen = false, className, ...props }: GlassTooltipProps) {
  const text = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(defaultOpen)
  const show = useSpring(open ? 1 : 0, { stiffness: 210, damping: 27 })
  const press = useSpring(0, { stiffness: 600, damping: 45 })

  const canvas = useGlass({
    follows: [show, press],
    bleed: 100,
    frame: ({ width, height }) => {
      const out = Math.max(show.value, 0)
      return {
        shapes: [
          { x: width / 2, y: height / 2, width: width - press.value * 4, height: height - press.value * 4, rise: 17 - press.value * 5 },
          { x: width / 2, y: mix(height / 2, -14 - high / 2, out), width: mix(18, text.current?.offsetWidth ?? 80, out), height: mix(18, high, Math.min(out, 1.05)), rise: 13 },
        ],
        material: { gap: 10 - press.value * 6, merge: 20 },
      }
    },
  })

  useDismiss(text, open, (byKey) => byKey && setOpen(false))

  function reveal() {
    if (open) return
    setOpen(true)
    play('tick', { pitch: 0.7, force: 0.5, from: text.current })
  }

  const handlers = chain(props, {
    onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && reveal(),
    onPointerLeave: () => {
      setOpen(false)
      press.to(0)
    },
    onPointerDown: () => press.to(1),
    onPointerUp: () => press.to(0),
    onPointerCancel: () => press.to(0),
    onFocus: (event: FocusEvent) => event.currentTarget.matches(':focus-visible') && reveal(),
    onBlur: () => setOpen(false),
    onClick: (event: MouseEvent) => play('clink', { pitch: 1.18, force: 0.45, from: event.currentTarget }),
  })

  return (
    <button type="button" aria-label={label} {...props} {...handlers} data-glass className={cn('relative grid size-12 shrink-0 place-items-center rounded-full outline-offset-4 select-none', className)}>
      {canvas}
      <Icon name={icon} className="relative size-[22px]" />
      <span
        ref={text}
        aria-hidden
        style={{ height: high, top: -14 - high }}
        className={cn(
          'pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center px-4 text-sm font-medium tracking-[-0.01em] whitespace-nowrap transition-opacity duration-150',
          open ? 'opacity-100 delay-100' : 'opacity-0',
        )}
      >
        {label}
      </span>
    </button>
  )
}
