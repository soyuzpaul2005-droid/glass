'use client'

import type { ComponentProps } from 'react'
import { useGlass } from '../glass/glass'
import { cn } from '../glass/util'

const radius = 32

/** A large sheet of clear or black glass to put content on. */
export function Sheet({ dark = false, className, children, ...props }: ComponentProps<'div'> & { dark?: boolean }) {
  const canvas = useGlass({
    paint: dark
      ? (ctx, { width, height }) => {
          ctx.fillStyle = '#080808'
          ctx.beginPath()
          ctx.roundRect(0.5, 0.5, width - 1, height - 1, radius)
          ctx.fill()
        }
      : undefined,
    frame: ({ width, height }) => ({ shapes: [{ x: width / 2, y: height / 2, width, height, radius, bevel: 20, rise: 15 }], material: { gap: 16 } }),
  })
  return (
    <div data-glass className={cn('relative', dark && 'rounded-[32px] text-white transition-[background-color] duration-0 not-data-drawn:bg-[#080808] data-drawn:delay-300', className)} {...props}>
      {canvas}
      {children}
    </div>
  )
}
