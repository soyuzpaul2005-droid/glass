'use client'

import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { useGlass } from '../glass'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, ink, setType } from '../util'

export type GlassDialProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
}

const size = 208
const knob = 138
const ticks = 61
const sweep = Math.PI * 1.5
const first = Math.PI * 0.75

/** A heavy glass knob. The number and the pointer are printed underneath it. */
export function GlassDial({ label, value, onChange, min = 0, max = 100, step = 1, className }: GlassDialProps) {
  const host = useRef<HTMLDivElement>(null)
  const drag = useRef<{ angle: number; raw: number } | null>(null)
  const at = useSpring((value - min) / (max - min), { stiffness: 420, damping: 38 })
  const hold = useSpring(0, { stiffness: 420, damping: 38 })

  const canvas = useGlass({
    follows: [at, hold],
    paint: (ctx) => {
      const middle = size / 2
      ctx.lineCap = 'round'
      for (let i = 0; i < ticks; i++) {
        const share = i / (ticks - 1)
        const angle = first + share * sweep
        const long = i % 10 === 0
        ctx.strokeStyle = share <= at.value + 0.001 ? ink : 'rgba(0, 0, 0, 0.26)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(middle + Math.cos(angle) * (long ? 82 : 87), middle + Math.sin(angle) * (long ? 82 : 87))
        ctx.lineTo(middle + Math.cos(angle) * 96, middle + Math.sin(angle) * 96)
        ctx.stroke()
      }
      const angle = first + at.value * sweep
      ctx.strokeStyle = ink
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(middle + Math.cos(angle) * 40, middle + Math.sin(angle) * 40)
      ctx.lineTo(middle + Math.cos(angle) * 53, middle + Math.sin(angle) * 53)
      ctx.stroke()

      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      setType(ctx, 500, 36)
      ctx.fillText(String(Math.round(min + clamp(at.value) * (max - min))), middle, middle + 2)
    },
    frame: () => ({
      shapes: [{ x: size / 2, y: size / 2, width: knob, height: knob, bevel: 42, rise: 32 - hold.value * 6 }],
      material: { gap: 16 - hold.value * 6 },
    }),
  })

  const angleOf = (event: PointerEvent) => {
    const box = host.current!.getBoundingClientRect()
    return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2)
  }
  const send = (raw: number) => {
    const next = clamp(min + Math.round((raw - min) / step) * step, min, max)
    if (next === value) return
    play('tick', { pitch: 0.7 + ((next - min) / (max - min)) * 0.5, force: 0.35, from: host.current })
    onChange(next)
  }

  function onPointerDown(event: PointerEvent) {
    host.current!.setPointerCapture(event.pointerId)
    drag.current = { angle: angleOf(event), raw: value }
    hold.to(1)
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag.current) return
    const angle = angleOf(event)
    const turned = Math.atan2(Math.sin(angle - drag.current.angle), Math.cos(angle - drag.current.angle))
    drag.current = { angle, raw: clamp(drag.current.raw + (turned / sweep) * (max - min), min, max) }
    send(drag.current.raw)
  }

  function release() {
    drag.current = null
    hold.to(0)
  }

  function onKeyDown(event: KeyboardEvent) {
    const big = (max - min) / 10
    const next = {
      ArrowUp: value + step, ArrowRight: value + step, ArrowDown: value - step, ArrowLeft: value - step,
      PageUp: value + big, PageDown: value - big, Home: min, End: max,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    send(next)
  }

  return (
    <div
      ref={host}
      data-glass
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      style={{ width: size, height: size }}
      className={cn('relative shrink-0 cursor-grab touch-none rounded-full outline-offset-4 select-none active:cursor-grabbing', className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
    >
      {canvas}
    </div>
  )
}
