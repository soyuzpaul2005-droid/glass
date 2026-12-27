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
  const [start] = useState(() => read(zone))
  const [day, setDay] = useState(start.day)
  const [minute, setMinute] = useState(Math.floor(start.seconds / 60))
  const [hand] = useState(() => new Spring(start.seconds, { stiffness: 1100, damping: 34, precision: 0.002 }))

  useEffect(() => {
    let timer = 0
    const tick = () => {
      const now = read(zone)
      // One step swings. Anything else means the page slept or it is midnight, so it just jumps.
      if (now.seconds - hand.goal === 1) hand.to(now.seconds)
      else hand.jump(now.seconds)
      setDay(now.day)
      setMinute(Math.floor(now.seconds / 60))
      if (over.current) play('tick', { pitch: now.seconds % 2 ? 0.5 : 0.56, force: 0.6, from: host.current })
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
      ctx.fillText(String(day), 56, 0.5)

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
      aria-label={`${label}, ${two(Math.floor(minute / 60))}:${two(minute % 60)}`}
      style={{ width: size, height: size }}
      className={cn('relative shrink-0', className)}
      onPointerEnter={() => void (over.current = true)}
      onPointerLeave={() => void (over.current = false)}
    >
      {canvas}
    </div>
  )
}
