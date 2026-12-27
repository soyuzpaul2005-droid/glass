'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useGlass } from '../glass'
import { play } from '../sound'
import { useSprings } from '../spring'
import { clamp, cn, ink, mix } from '../util'

export type GlassChartProps = {
  /** What is measured, such as "Daylight in London". */
  label: string
  unit: string
  data: readonly { name: string; value: number }[]
  /** The top of the scale. It always starts at zero. */
  max: number
  /** Marks along the side. */
  marks?: readonly number[]
  height?: number
  className?: string
}

const wall = 5
const tube = 24

/** Columns of ink in glass tubes. A full tube rings lower than an empty one, so you can hear the data. */
export function GlassChart({ label, unit, data, max, marks = [], height = 210, className }: GlassChartProps) {
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const peak = data.reduce((best, { value }, i) => (value > data[best].value ? i : best), 0)
  const [over, setOver] = useState(-1)
  const active = over < 0 ? peak : over
  const levels = useSprings(data.map(({ value }) => clamp(value / max)), { stiffness: 120, damping: 20 })
  const lifts = useSprings(data.map((_, i) => (i === over ? 1 : 0)), { stiffness: 420, damping: 38 })
  const levelOf = (share: number) => mix(height - wall, tube / 2, clamp(share))
  /** Which names fit under a narrow chart. */
  const every = data.length > 6 ? Math.ceil(data.length / 4) : 1

  const canvas = useGlass({
    follows: [...levels, ...lifts],
    bleed: 40,
    paint: (ctx, { width }) => {
      const cell = width / data.length
      ctx.fillStyle = ink
      levels.forEach((level, i) => {
        const x = (i + 0.5) * cell
        const y = levelOf(level.value)
        ctx.beginPath()
        ctx.roundRect(x - tube / 2 + wall, y, tube - wall * 2, height - wall - y, [4, 4, 7, 7])
        ctx.fill()
      })
    },
    frame: ({ width }) => {
      const cell = width / data.length
      return {
        shapes: lifts.map((lift, i) => {
          const wide = Math.min(tube + lift.value * 5, cell)
          return { x: (i + 0.5) * cell, y: height / 2, width: wide, height: height + lift.value * 5, rise: 10 + lift.value * 2 }
        }),
        material: { gap: 4 },
      }
    },
  })

  /** Water in a glass lowers its note, and so does ink. */
  const strike = (i: number, sound: 'clink' | 'ring', force: number) =>
    play(sound, { pitch: (sound === 'ring' ? 1.9 : 1.35) - (data[i].value / max) * 0.95, force, from: host.current })

  function look(i: number) {
    if (i === over) return
    setOver(i)
    strike(i, 'clink', 0.26)
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: data.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const to = clamp(next, 0, data.length - 1)
    look(to)
    host.current!.querySelectorAll<HTMLElement>('button')[to].focus()
  }

  return (
    <figure className={cn('@container w-full', className)} aria-labelledby={id}>
      <figcaption id={id} className="flex items-baseline gap-2 text-[15px]">
        <span className="font-medium tracking-[-0.015em]">{label}</span>
        <span className="text-muted">{unit}</span>
      </figcaption>
      <div className="mt-12 flex gap-3">
        {marks.length > 0 && (
          <div aria-hidden className="relative w-5 shrink-0 text-right text-[13px] text-muted tabular-nums" style={{ height }}>
            {marks.map((mark) => (
              <span key={mark} className="absolute right-0 -translate-y-1/2 leading-none" style={{ top: levelOf(mark / max) }}>
                {mark}
              </span>
            ))}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div
            ref={host}
            data-glass
            role="group"
            aria-label={`${label}. Arrow keys move between the columns.`}
            style={{ height }}
            className="relative flex"
            onKeyDown={onKeyDown}
            onPointerLeave={() => setOver(-1)}
            onBlur={() => setOver(-1)}
          >
            {canvas}
            {data.map(({ name, value }, i) => (
              <button
                key={name}
                type="button"
                aria-label={`${name}, ${value} ${unit}`}
                tabIndex={i === active ? 0 : -1}
                className="relative h-full flex-1 rounded-full outline-offset-0"
                onPointerEnter={() => look(i)}
                onFocus={(event) => event.currentTarget.matches(':focus-visible') && look(i)}
                onClick={() => {
                  strike(i, 'ring', 0.55)
                  levels[i].kick(1.4)
                }}
              />
            ))}
            <span
              aria-hidden
              style={{ left: `${((active + 0.5) / data.length) * 100}%` }}
              className="pointer-events-none absolute -top-9 -translate-x-1/2 text-[17px] whitespace-nowrap font-semibold tracking-[-0.02em] tabular-nums transition-[left] duration-200 ease-out"
            >
              {every > 1 && <span className="@md:hidden">{data[active].name} </span>}
              {data[active].value}
            </span>
          </div>
          <div aria-hidden className="mt-3 flex text-[13px]">
            {data.map(({ name }, i) => (
              <span key={name} className={cn('flex w-0 flex-1 justify-center transition-colors', i === active ? 'text-ink' : 'text-muted', i % every > 0 && '@max-md:invisible')}>
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}
