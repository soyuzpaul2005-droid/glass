'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { useGlass } from '../glass'
import { Mark } from '../Mark'
import { play } from '../sound'
import { useSprings } from '../spring'
import { clamp, cn, ink } from '../util'

export type DateRange = { from: Date; to: Date }

export type GlassCalendarProps = {
  label: string
  value: DateRange
  onChange: (value: DateRange) => void
  className?: string
}

const row = 42
const drop = 36
const weeks = [0, 1, 2, 3, 4, 5]
const day = (date: Date, by = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + by)
const title = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
const full = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const initials = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** Pick two days. Everything between them becomes one piece of glass, even over several weeks. */
export function GlassCalendar({ label, value, onChange, className }: GlassCalendarProps) {
  const grid = useRef<HTMLDivElement>(null)
  const [month, setMonth] = useState(() => new Date(value.from.getFullYear(), value.from.getMonth(), 1))
  const [anchor, setAnchor] = useState<Date | null>(null)
  const [focus, setFocus] = useState(value.from)
  const [today] = useState(() => day(new Date()))

  // Weeks start on Monday.
  const first = day(month, -((month.getDay() + 6) % 7))
  const days = weeks.flatMap((week) => initials.map((_, i) => day(first, week * 7 + i)))
  const inMonth = (date: Date) => date.getMonth() === month.getMonth()
  const picked = (date: Date) => inMonth(date) && date >= value.from && date <= value.to

  const spans = weeks.map((week) => {
    const columns = days.slice(week * 7, week * 7 + 7).flatMap((date, i) => (picked(date) ? [i] : []))
    return columns.length ? { left: columns[0], right: columns.at(-1)! + 1, here: 1 } : null
  })
  const kept = useRef(spans.map(() => ({ left: 0, right: 1 })))
  spans.forEach((span, i) => span && (kept.current[i] = span))
  const feel = { stiffness: 380, damping: 36 }
  const lefts = useSprings(kept.current.map(({ left }) => left), feel)
  const rights = useSprings(kept.current.map(({ right }) => right), feel)
  const heres = useSprings(spans.map((span) => (span ? 1 : 0)), feel)

  const canvas = useGlass({
    follows: [...lefts, ...rights, ...heres],
    ink: true,
    paint: (ctx, { width }) => {
      const i = days.findIndex((date) => +date === +today)
      if (i < 0 || !inMonth(today)) return
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.arc((((i % 7) + 0.5) * width) / 7, Math.floor(i / 7) * row + row / 2 + 12, 1.8, 0, Math.PI * 2)
      ctx.fill()
    },
    frame: ({ width }) => {
      const cell = width / 7
      return {
        shapes: weeks.flatMap((week) => {
          const here = clamp(heres[week].value, 0, 1.1)
          if (here < 0.05) return []
          const left = lefts[week].value * cell + 3
          const right = rights[week].value * cell - 3
          const height = drop * here
          return [{ x: (left + right) / 2, y: (week + 0.5) * row, width: Math.max(right - left, height), height, bevel: 12, rise: 12 * here }]
        }),
        material: { gap: 10, merge: 14 },
      }
    },
  })

  function pick(date: Date) {
    setFocus(date)
    play('clink', { pitch: 0.8 + (date.getDate() / 31) * 0.5, force: 0.4, from: grid.current })
    if (anchor) {
      onChange(date < anchor ? { from: date, to: anchor } : { from: anchor, to: date })
      setAnchor(null)
    } else {
      onChange({ from: date, to: date })
      setAnchor(date)
    }
  }

  function preview(date: Date) {
    if (!anchor) return
    const next = date < anchor ? { from: date, to: anchor } : { from: anchor, to: date }
    if (+next.from === +value.from && +next.to === +value.to) return
    play('tick', { pitch: 0.7 + (date.getDate() / 31) * 0.5, force: 0.35, from: grid.current })
    onChange(next)
  }

  function turn(by: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1))
    play('tap', { pitch: by > 0 ? 1.1 : 0.95, force: 0.4, from: grid.current })
  }

  function onKeyDown(event: KeyboardEvent) {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!by) return
    event.preventDefault()
    const next = day(focus, by)
    setFocus(next)
    preview(next)
    if (!inMonth(next)) setMonth(new Date(next.getFullYear(), next.getMonth(), 1))
    // The next month has to be on the page before its button can take the focus.
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus())
  }

  const focusable = days.find((date) => +date === +focus && inMonth(date)) ?? month

  return (
    <div role="group" aria-label={label} className={cn('w-full select-none', className)}>
      <div className="flex items-center justify-between pr-1 pl-3.5">
        <p aria-live="polite" className="text-lg font-medium tracking-[-0.025em]">
          {title.format(month)}
        </p>
        <div className="flex">
          {[-1, 1].map((by) => (
            <button key={by} type="button" aria-label={by < 0 ? 'Previous month' : 'Next month'} className="grid size-10 place-items-center rounded-full transition-colors hover:bg-black/6" onClick={() => turn(by)}>
              <Mark name={by < 0 ? 'left' : 'right'} />
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-7 text-center text-[13px] text-muted">
        {initials.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div ref={grid} data-glass className="relative mt-1.5 grid grid-cols-7" onKeyDown={onKeyDown}>
        {days.map((date) =>
          inMonth(date) ? (
            <button
              key={+date}
              type="button"
              aria-label={full.format(date)}
              aria-pressed={picked(date)}
              aria-current={+date === +today ? 'date' : undefined}
              tabIndex={+date === +focusable ? 0 : -1}
              style={{ height: row }}
              className="grid place-items-center rounded-full text-[15px] font-medium tabular-nums outline-offset-[-2px]"
              onPointerEnter={() => preview(date)}
              onClick={() => pick(date)}
            >
              <span data-ink>{date.getDate()}</span>
            </button>
          ) : (
            <span key={+date} style={{ height: row }} />
          ),
        )}
        {canvas}
      </div>
    </div>
  )
}
