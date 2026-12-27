'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { stop } from '../loop'
import { play } from '../sound'
import { Spring } from '../spring'
import { cn } from '../util'

export type DockItem = { label: string; icon: IconName; onSelect?: () => void }

export type GlassDockProps = { label: string; items: DockItem[]; className?: string }

const cell = 58
const pad = 14
const tray = 68

/** A bar of glass that swells up under the pointer, like something liquid. */
export function GlassDock({ label, items, className }: GlassDockProps) {
  const host = useRef<HTMLElement>(null)
  const icons = useRef<(HTMLSpanElement | null)[]>([])
  const [active, setActive] = useState(-1)
  const [swells] = useState(() => items.map(() => new Spring(0, { stiffness: 340, damping: 34 })))
  useEffect(() => () => swells.forEach(stop), [swells])

  useLayoutEffect(() => {
    const stops = swells.map((swell, i) =>
      swell.listen(() => {
        const icon = icons.current[i]
        if (icon) icon.style.transform = `translateY(${-swell.value * 15}px) scale(${1 + swell.value * 0.5})`
      }),
    )
    return () => stops.forEach((off) => off())
  }, [swells])

  const centre = (i: number, width: number) => pad + ((i + 0.5) * (width - pad * 2)) / items.length

  const canvas = useGlass({
    follows: swells,
    frame: ({ width, height }) => ({
      shapes: [
        { x: width / 2, y: height / 2, width, height: tray, bevel: 32, rise: 25 },
        ...swells.map(({ value }, i) => ({
          x: centre(i, width),
          y: height / 2 - value * 15,
          width: 10 + value * 74,
          height: 10 + value * 74,
          rise: 25 + value * 6,
        })),
      ],
      material: { gap: 16, merge: 24 },
    }),
  })

  const swellAround = (x: number) =>
    swells.forEach((swell, i) => {
      const away = Math.min(Math.abs(x - centre(i, host.current!.clientWidth)) / (cell * 1.7), 1)
      swell.to(Math.cos((away * Math.PI) / 2) ** 2)
    })
  const rest = () => {
    swells.forEach((swell) => swell.to(0))
    setActive(-1)
  }

  return (
    <nav
      ref={host}
      data-glass
      aria-label={label}
      style={{ height: tray, paddingInline: pad, maxWidth: items.length * cell + pad * 2 }}
      className={cn('relative flex w-full', className)}
      onPointerMove={(event) => event.pointerType === 'mouse' && swellAround(event.clientX - host.current!.getBoundingClientRect().left)}
      onPointerLeave={rest}
      onBlur={rest}
    >
      {canvas}
      {items.map((item, i) => (
        <button
          key={item.label}
          type="button"
          aria-label={item.label}
          className="relative grid h-full min-w-0 flex-1 place-items-center rounded-2xl outline-offset-0"
          onClick={(event) => {
            play('clink', { pitch: 0.8 + i * 0.09, force: 0.5, from: event.currentTarget })
            swells[i].kick(-9)
            item.onSelect?.()
          }}
          onPointerEnter={() => setActive(i)}
          onFocus={() => {
            setActive(i)
            swellAround(centre(i, host.current!.clientWidth))
          }}
        >
          <span ref={(element) => void (icons.current[i] = element)}>
            <Icon name={item.icon} className="size-7" />
          </span>
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute -top-14 text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap transition-opacity duration-150',
              active === i ? 'opacity-100' : 'opacity-0',
            )}
          >
            {item.label}
          </span>
        </button>
      ))}
    </nav>
  )
}
