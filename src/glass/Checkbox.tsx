'use client'

import { useState, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring } from './spring'
import { chain, clamp, cn, ink } from './util'

const size = 30

export type GlassCheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'size'> & { children: ReactNode }

/** Ticking it drops a bead of glass on the box, which magnifies the tick. */
export function GlassCheckbox({ children, checked, defaultChecked = false, className, ...props }: GlassCheckboxProps) {
  const [own, setOwn] = useState(defaultChecked)
  const on = checked ?? own
  const land = useSpring(on ? 1 : 0, { stiffness: 380, damping: 36 })

  const canvas = useGlass({
    follows: [land],
    bleed: 40,
    paint: (ctx) => {
      const middle = size / 2
      const shown = clamp(land.value)
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(3, 3, size - 6, size - 6, 8)
      ctx.stroke()
      if (shown < 0.02) return
      ctx.strokeStyle = ink
      ctx.lineWidth = 2.5
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.setLineDash([18 * shown, 40])
      ctx.beginPath()
      ctx.moveTo(middle - 5.2, middle + 0.4)
      ctx.lineTo(middle - 1.5, middle + 4)
      ctx.lineTo(middle + 5.4, middle - 4)
      ctx.stroke()
    },
    frame: () => {
      const width = (size + 6) * Math.max(land.value, 0)
      return { shapes: width < 3 ? [] : [{ x: size / 2, y: size / 2, width, height: width, radius: width * 0.36, rise: 12 * land.value }], material: { gap: 7 } }
    },
  })

  const handlers = chain(props, {
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setOwn(event.target.checked)
      if (event.target.checked) play('clink', { pitch: 1.3, force: 0.42, from: event.target })
      else play('tap', { force: 0.4, from: event.target })
    },
  })

  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-3 text-base font-medium tracking-[-0.015em] select-none', className)}>
      <span data-glass className="relative block shrink-0" style={{ width: size, height: size }}>
        {canvas}
        <input {...props} {...handlers} type="checkbox" checked={on} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-[10px] outline-offset-4" />
      </span>
      {children}
    </label>
  )
}
