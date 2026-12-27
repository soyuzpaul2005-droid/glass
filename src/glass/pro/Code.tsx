'use client'

import { useEffect, useRef, type ChangeEvent } from 'react'
import { useGlass } from '../glass'
import { play } from '../sound'
import { useSpring, useSprings } from '../spring'
import { clamp, cn, mix } from '../util'

export type GlassCodeProps = {
  label: string
  value: string
  onChange: (value: string) => void
  /** Called once when the last digit is in. */
  onComplete?: (value: string) => void
  length?: number
  name?: string
  className?: string
}

const high = 72

/** Codes are often copied with a space or a dash in the middle. */
const digitsOf = (text: string) => text.replace(/\D/g, '')

/** A one-time code. Every digit gets its own lens, and a full code melts into one bar. */
export function GlassCode({ label, value, onChange, onComplete, length = 6, name, className }: GlassCodeProps) {
  const field = useRef<HTMLInputElement>(null)
  const slots = Array.from({ length }, (_, i) => i)
  const full = value.length === length
  const swells = useSprings(slots.map((i) => (i < value.length ? 1 : 0)), { stiffness: 420, damping: 38 })
  const melt = useSpring(full ? 1 : 0, { stiffness: 170, damping: 24 })
  const focus = useSpring(0, { stiffness: 320, damping: 33 })
  const caret = useSpring(Math.min(value.length, length - 1), { stiffness: 520, damping: 42 })

  const canvas = useGlass({
    follows: [...swells, melt, focus, caret],
    ink: true,
    frame: ({ width, height }) => {
      const cell = width / length
      const joined = clamp(melt.value, 0, 1.2)
      // The digit needs a flat middle, so narrow cells get a finer edge and lie closer to it.
      const edge = clamp((cell - 39) / 2, 4, 13)
      return {
        shapes: swells.map(({ value: swell }, i) => {
          // The one you are typing into stands a little higher.
          const here = focus.value * clamp(1 - Math.abs(caret.value - i)) * (1 - clamp(joined))
          const wide = cell - mix(12, -2, joined) + (swell - 1) * 3 + here * 6
          return {
            x: (i + 0.5) * cell,
            y: height / 2,
            width: wide,
            height: height - 4 + (swell - 1) * 3 + here * 6,
            radius: 20,
            bevel: edge,
            rise: edge * (0.77 + swell * 0.38 + here * 0.23),
          }
        }),
        material: { gap: edge * (0.85 + joined * 0.38), merge: mix(0.01, 22, clamp(joined)) },
      }
    },
  })

  const complete = useRef(onComplete)
  useEffect(() => void (complete.current = onComplete))

  const count = useRef(value.length)
  useEffect(() => {
    const before = count.current
    count.current = value.length
    if (value.length === before) return
    const from = field.current
    if (value.length < before) return play('tap', { pitch: 0.9 + value.length * 0.06, force: 0.35, from })
    // A pasted code rings out digit by digit.
    for (let i = before; i < value.length; i++) play('clink', { pitch: 0.78 + i * 0.09, force: 0.42, delay: (i - before) * 0.05, from })
    if (value.length < length) return
    for (const [i, pitch] of [0.75, 0.945, 1.12, 1.5].entries()) play('ring', { pitch, force: 0.38, delay: 0.16 + i * 0.045, from })
    complete.current?.(value)
  }, [value, length])

  /** Digits are always added and removed at the end. */
  const toEnd = () => field.current?.setSelectionRange(value.length, value.length)

  return (
    <div data-glass style={{ height: high, maxWidth: length * 66 }} className={cn('relative w-full', className)}>
      <div aria-hidden className="grid h-full" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}>
        {slots.map((i) => (
          <span key={i} className="grid place-items-center text-[30px] leading-none font-medium tracking-[-0.03em] tabular-nums">
            <span data-ink>{value[i]}</span>
          </span>
        ))}
      </div>
      {canvas}
      <input
        ref={field}
        aria-label={label}
        name={name}
        value={value}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        spellCheck={false}
        className="absolute inset-0 size-full cursor-text rounded-[20px] bg-transparent text-transparent caret-transparent outline-offset-6 selection:bg-transparent"
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(digitsOf(event.target.value).slice(0, length))}
        onPaste={(event) => {
          event.preventDefault()
          const pasted = digitsOf(event.clipboardData.getData('text'))
          // A whole code replaces what is there. A few digits go after it.
          onChange((pasted.length < length ? value + pasted : pasted).slice(0, length))
        }}
        onSelect={toEnd}
        onFocus={() => focus.to(1)}
        onBlur={() => focus.to(0)}
      />
    </div>
  )
}
