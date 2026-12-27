'use client'

import { useEffect, useRef, useState } from 'react'
import { useGlass } from '../glass'
import { play } from '../sound'
import { Spring } from '../spring'
import { stop } from '../loop'
import { cn, ink, setType } from '../util'

export type GlassClockProps = {
  label?: string
  /** A time zone such as "Europe/London". The visitor's own when left out. */
  zone?: string
  size?: number
  className?: string
}

/** The time of day in seconds, and the day of the month, wherever the clock is. */
function read(zone?: string) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: zone, day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(new Date())
  const of = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)!.value)
  return { seconds: of('hour') * 3600 + of('minute') * 60 + of('second'), day: of('day') }
}

const two = (n: number) => String(n).padStart(2, '0')

/** A clock under a crystal, with a small lens over the date. Point at it to hear it tick. */
export function GlassClock({ label = 'Clock', zone, size = 216, className }: GlassClockProps) {
  const over = useRef(false)
  const host = useRef<HTMLDivElement>(null)
  // Not known until it runs in the browser, as a server has its own time and zone.
  const [now, setNow] = useState<{ day: number; minute: number }>()
  const [hand] = useState(() => new Spring(0, { stiffness: 1100, damping: 61, precision: 0.002 }))

  useEffect(() => {
    let timer = 0
    const tick = () => {
      const { day, seconds } = read(zone)
      // One step swings. Anything else means the page slept or it is midnight, so it just jumps.
      if (seconds - hand.goal === 1) hand.to(seconds)
      else hand.jump(seconds)
      const minute = Math.floor(seconds / 60)
      setNow((before) => (before?.day === day && before.minute === minute ? before : { day, minute }))
      if (over.current) play('tick', { pitch: seconds % 2 ? 0.5 : 0.56, force: 0.6, from: host.current })
      timer = window.setTimeout(tick, 1005 - (Date.now() % 1000))
    }
    tick()
    return () => {
      clearTimeout(timer)
      stop(hand)
    }
  }, [zone, hand])

  const unit = size / 216
  const canvas = useGlass({
    follows: [hand],
    bleed: 60,
    paint: (ctx) => {
      ctx.translate(size / 2, size / 2)
      ctx.scale(unit, unit)
      ctx.lineCap = 'round'
      const line = (turn: number, from: number, to: number, width: number, tone: string = ink) => {
        const [x, y] = [Math.sin(turn * Math.PI * 2), -Math.cos(turn * Math.PI * 2)]
        ctx.strokeStyle = tone
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.moveTo(x * from, y * from)
        ctx.lineTo(x * to, y * to)
        ctx.stroke()
      }
      for (let i = 0; i < 60; i++) line(i / 60, i % 5 ? 82 : 76, 87, i % 5 ? 1.2 : 3, i % 5 ? 'rgba(0, 0, 0, 0.5)' : ink)

      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.letterSpacing = '-0.03em'
      setType(ctx, 500, 21)
      for (const [text, x, y] of [['12', 0, -58], ['6', 0, 59], ['9', -60, 1]] as const) ctx.fillText(text, x, y)
      setType(ctx, 500, 13)
      ctx.letterSpacing = '0em'
      if (now) ctx.fillText(String(now.day), 56, 0.5)

      const time = hand.value
      line(time / 43200, -10, 42, 6)
      line(time / 3600, -10, 68, 4.5)
      line(time / 60, -20, 78, 1.4)
      ctx.beginPath()
      ctx.arc(0, 0, 5, 0, Math.PI * 2)
      ctx.fill()
    },
    frame: () => ({
      shapes: [
        { x: size / 2, y: size / 2, width: size, height: size, bevel: 40 * unit, rise: 30 * unit },
        { x: size / 2 + 56 * unit, y: size / 2, width: 38 * unit, height: 32 * unit, rise: 6.5 * unit },
      ],
      material: { gap: 14 },
    }),
  })

  return (
    <div
      ref={host}
      data-glass
      role="img"
      aria-label={now ? `${label}, ${two(Math.floor(now.minute / 60))}:${two(now.minute % 60)}` : label}
      style={{ width: size, height: size }}
      className={cn('relative shrink-0', className)}
      onPointerEnter={() => void (over.current = true)}
      onPointerLeave={() => void (over.current = false)}
    >
      {canvas}
    </div>
  )
}
