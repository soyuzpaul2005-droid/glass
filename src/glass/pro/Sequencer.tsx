'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { GlassButton } from '../Button'
import { useGlass } from '../glass'
import { move, stop } from '../loop'
import { whenSeen } from '../seen'
import { play } from '../sound'
import { Spring } from '../spring'
import { clamp, cn, ink } from '../util'

/** One row per note, one character per step. An x is a drop of glass. */
export type Pattern = string[]

export type GlassSequencerProps = {
  label: string
  value: Pattern
  onChange: (value: Pattern) => void
  /** Seconds each step lasts. */
  pace?: number
  className?: string
}

const cell = 54
const notes = [2, 1.682, 1.498, 1.26, 1]

/** A music box. Drops of glass are notes, and the line plays them as it passes under. */
export function GlassSequencer({ label, value, onChange, pace = 0.26, className }: GlassSequencerProps) {
  const steps = value[0].length
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef(value)
  const [playing, setPlaying] = useState(false)
  const [focus, setFocus] = useState(0)
  const [drops] = useState(() => value.flatMap((line) => [...line].map((mark) => new Spring(mark === 'x' ? 1 : 0, { stiffness: 420, damping: 38 }))))
  const [head] = useState(() => new Spring(-1))

  useEffect(() => {
    latest.current = value
    value.forEach((line, y) => [...line].forEach((mark, x) => drops[y * steps + x].to(mark === 'x' ? 1 : 0)))
  }, [value, drops, steps])
  useEffect(() => () => [...drops, head].forEach(stop), [drops, head])

  useEffect(() => {
    if (!playing) {
      head.jump(-1)
      return
    }
    const began = performance.now()
    const ahead = 0.06
    let sounded = -1
    // Notes are handed to the audio clock slightly early, so they land exactly on time.
    const player = {
      step() {
        const at = (performance.now() - began) / 1000 / pace
        head.jump(at % steps)
        const next = Math.floor(at + ahead / pace)
        if (next > sounded) {
          sounded = next
          const x = next % steps
          latest.current.forEach((line, y) => {
            if (line[x] !== 'x') return
            play('ring', { pitch: notes[y % notes.length], force: 0.4, delay: Math.max((next - at) * pace, 0), from: host.current, asked: true })
            drops[y * steps + x].kick(5)
          })
        }
        return true
      },
    }
    move(player)
    // Music nobody can see should stop.
    const quiet = () => document.hidden && setPlaying(false)
    const stopWatching = whenSeen(host.current!, (seen) => !seen && setPlaying(false))
    document.addEventListener('visibilitychange', quiet)
    return () => {
      stop(player)
      stopWatching()
      document.removeEventListener('visibilitychange', quiet)
    }
  }, [playing, pace, steps, drops, head])

  const canvas = useGlass({
    follows: [...drops, head],
    paint: (ctx, { width, height }) => {
      const cell = width / steps
      drops.forEach((_, i) => {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.26)'
        ctx.beginPath()
        ctx.arc(((i % steps) + 0.5) * cell, (Math.floor(i / steps) + 0.5) * cell, 2.5, 0, Math.PI * 2)
        ctx.fill()
      })
      if (head.value < 0) return
      ctx.fillStyle = ink
      ctx.fillRect((head.value + 0.5) * cell - 1, 0, 2, height)
    },
    frame: ({ width }) => {
      const cell = width / steps
      const drop = cell * 0.78
      return {
        shapes: drops.flatMap(({ value: size }, i) =>
          size < 0.05 ? [] : [{ x: ((i % steps) + 0.5) * cell, y: (Math.floor(i / steps) + 0.5) * cell, width: drop * size, height: drop * size, rise: drop * 0.42 * clamp(size) }],
        ),
        material: { gap: 10 },
      }
    },
  })

  function toggle(index: number) {
    const y = Math.floor(index / steps)
    const x = index % steps
    const adding = value[y][x] !== 'x'
    if (adding && !playing) play('ring', { pitch: notes[y % notes.length], force: 0.4, from: host.current })
    else if (!adding) play('tap', { force: 0.3, from: host.current })
    onChange(value.map((line, i) => (i === y ? line.slice(0, x) + (adding ? 'x' : '.') + line.slice(x + 1) : line)))
  }

  function onKeyDown(event: KeyboardEvent) {
    const x = focus % steps
    const y = Math.floor(focus / steps)
    const next = {
      ArrowRight: [Math.min(x + 1, steps - 1), y], ArrowLeft: [Math.max(x - 1, 0), y],
      ArrowDown: [x, Math.min(y + 1, value.length - 1)], ArrowUp: [x, Math.max(y - 1, 0)],
    }[event.key]
    if (!next) return
    event.preventDefault()
    const index = next[1] * steps + next[0]
    setFocus(index)
    host.current!.querySelectorAll('button')[index].focus()
  }

  return (
    <div className={cn('flex w-full flex-col items-center gap-8', className)}>
      <div
        ref={host}
        data-glass
        role="group"
        aria-label={`${label}. Arrow keys move between the notes.`}
        style={{ gridTemplateColumns: `repeat(${steps}, minmax(0, 1fr))`, maxWidth: steps * cell, aspectRatio: `${steps} / ${value.length}` }}
        className="relative grid w-full"
        onKeyDown={onKeyDown}
      >
        {canvas}
        {drops.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Note ${value.length - Math.floor(i / steps)}, step ${(i % steps) + 1}`}
            aria-pressed={value[Math.floor(i / steps)][i % steps] === 'x'}
            tabIndex={i === focus ? 0 : -1}
            className="relative m-1 touch-manipulation rounded-full outline-offset-0"
            onClick={() => {
              setFocus(i)
              toggle(i)
            }}
          />
        ))}
      </div>
      <GlassButton onClick={() => setPlaying(!playing)}>{playing ? 'Stop' : 'Play'}</GlassButton>
    </div>
  )
}
