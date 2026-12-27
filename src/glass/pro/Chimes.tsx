'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useGlass } from '../glass'
import { stop } from '../loop'
import { play } from '../sound'
import { Spring } from '../spring'
import { clamp, cn, ink } from '../util'

export type GlassChimesProps = { label: string; className?: string }

// Shorter bars ring higher: halve the length and the note goes up two octaves.
const notes = [0.75, 0.891, 1, 1.122, 1.26, 1.498, 1.682]
const lengths = notes.map((note) => 214 / Math.sqrt(note / notes[0]))
const gap = 46
const bar = 24
const height = 276
const hang = 34

/** Seven glass bars on strings. Brush across them to swing them, click one to ring it. */
export function GlassChimes({ label, className }: GlassChimesProps) {
  const host = useRef<HTMLDivElement>(null)
  const last = useRef<{ x: number; time: number } | null>(null)
  const [swings] = useState(() => notes.map(() => new Spring(0, { stiffness: 58, damping: 1.7, precision: 0.05 })))
  useEffect(() => () => swings.forEach(stop), [swings])
  const centre = (i: number, width: number) => ((i + 0.5) * width) / notes.length

  const canvas = useGlass({
    follows: swings,
    bleed: 60,
    paint: (ctx, { width }) => {
      ctx.fillStyle = ink
      ctx.fillRect(6, 0, width - 12, 2)
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.36)'
      ctx.lineWidth = 1
      swings.forEach((swing, i) => {
        ctx.beginPath()
        ctx.moveTo(centre(i, width), 2)
        ctx.lineTo(centre(i, width) + swing.value, hang + 10)
        ctx.stroke()
      })
    },
    frame: ({ width }) => ({
      shapes: swings.map((swing, i) => ({ x: centre(i, width) + swing.value, y: hang + lengths[i] / 2, width: bar, height: lengths[i], rise: 11 })),
      material: { gap: 13 },
    }),
  })

  function strike(i: number, speed: number, asked = false) {
    swings[i].kick(clamp(speed, -1, 1) * 110)
    play('ring', { pitch: notes[i], force: clamp(0.25 + Math.abs(speed) * 0.45), from: host.current, asked })
  }

  function onPointerMove(event: PointerEvent) {
    const box = host.current!.getBoundingClientRect()
    const now = { x: event.clientX - box.left, time: event.timeStamp }
    const before = last.current
    last.current = now
    if (!before) return
    const speed = (now.x - before.x) / Math.max(now.time - before.time, 4) / 1.6
    const y = event.clientY - box.top
    notes.forEach((_, i) => {
      const x = centre(i, box.width) + swings[i].value
      const crossed = (before.x - x) * (now.x - x) <= 0 && before.x !== now.x
      if (crossed && y > hang && y < hang + lengths[i]) strike(i, speed)
    })
  }

  return (
    <div
      ref={host}
      data-glass
      role="group"
      aria-label={label}
      style={{ maxWidth: notes.length * gap, height }}
      className={cn('relative w-full touch-pan-y select-none', className)}
      onPointerMove={onPointerMove}
      onPointerLeave={() => (last.current = null)}
    >
      {canvas}
      {notes.map((note, i) => (
        <button
          key={note}
          type="button"
          aria-label={`Bar ${i + 1}`}
          className="absolute rounded-full outline-offset-3"
          style={{ left: `calc(${((i + 0.5) / notes.length) * 100}% - ${bar / 2}px)`, top: hang, width: bar, height: lengths[i] }}
          onClick={() => strike(i, i < notes.length / 2 ? 0.55 : -0.55, true)}
        />
      ))}
    </div>
  )
}
