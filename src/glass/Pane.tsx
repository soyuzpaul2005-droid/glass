'use client'

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useGlass } from './glass'
import type { Material } from './renderer'
import { play } from './sound'
import { Spring, useSpring } from './spring'
import { clamp, cn } from './util'

export type GlassPaneProps = {
  label: string
  width: number
  height: number
  radius?: number
  bevel?: number
  rise?: number
  material?: Partial<Material>
  /** Where its centre starts, from 0 to 1 across and down the parent. */
  start?: [number, number]
  /** Glide after the mouse while it is over the parent, without having to be dragged. */
  follow?: boolean
  /**
   * Cut the glass out of the middle of a piece this many times as large. The rim, where glass
   * bends the hardest, is left out, so what is behind it stays readable.
   */
  cut?: number
  /** With `cut`: the width of a bevelled edge of glass around the outside. */
  rim?: number
  className?: string
  /** Lies on top of the glass, such as a frame. */
  children?: ReactNode
}

const trail = { stiffness: 170, damping: 26, precision: 0.0001 }
const glide = { stiffness: 480, damping: 40, precision: 0.0001 }

/** The bevelled edge around a cut lens. It moves with the lens, so it follows the same springs. */
function Rim({ width, x, y }: { width: number; x: Spring; y: Spring }) {
  const canvas = useGlass({
    follows: [x, y],
    bleed: 56,
    frame: (size) => ({
      shapes: [{ x: size.width / 2, y: size.height / 2, width: size.width, height: size.height, bevel: width * 1.35, rise: width * 1.1 }],
      material: { gap: 14, frost: 5 },
    }),
  })
  return <span className="absolute inset-0">{canvas}</span>
}

/** A loose piece of glass. Drag it, or move it with the arrow keys. */
export function GlassPane({ label, width, height, radius, bevel, rise, material, start = [0.5, 0.5], follow = false, cut = 1, rim = 0, className, children }: GlassPaneProps) {
  const host = useRef<HTMLButtonElement>(null)
  const grip = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const [x] = useState(() => new Spring(start[0], follow ? trail : glide))
  const [y] = useState(() => new Spring(start[1], follow ? trail : glide))
  const hold = useSpring(0, { stiffness: 300, damping: 32 })

  const canvas = useGlass({
    follows: [x, y, hold],
    bleed: cut > 1 ? 0 : 110,
    frame: (size) => ({
      shapes: [{ x: size.width / 2, y: size.height / 2, width: width * cut, height: height * cut, radius: radius && radius * cut, bevel: bevel && bevel * cut, rise }],
      material: { ...material, gap: (material?.gap ?? 20) * (1 + hold.value * 0.25) },
      lean: 1,
    }),
  })

  // Large pieces ring lower, thick ones higher, as with real glass.
  const voice = clamp(((rise ?? 40) / 40) ** 0.5 * (240 / Math.max(width, height)) ** 0.6, 0.4, 2.4)

  // Positions are kept as a share of the parent, so a resize never loses the glass.
  useLayoutEffect(() => {
    const area = host.current!.parentElement!
    // It never starts outside, however small the parent gets.
    const inside = (share: number, half: number, length: number) => (half * 2 > length ? length / 2 : clamp(share * length, half, length - half))
    const place = () => {
      const left = inside(x.value, width / 2, area.clientWidth) - width / 2
      const top = inside(y.value, height / 2, area.clientHeight) - height / 2
      host.current!.style.transform = `translate3d(${left}px, ${top}px, 0)`
    }
    const observer = new ResizeObserver(() => {
      place()
      x.jump(x.goal)
    })
    observer.observe(area)
    const stops = [x.listen(place), y.listen(place), () => observer.disconnect()]
    place()
    return () => stops.forEach((stop) => stop())
  }, [x, y, width, height])

  function moveTo(left: number, top: number) {
    const area = host.current!.parentElement!
    const keep = (centre: number, half: number, length: number) => (half * 2 > length ? 0.5 : clamp(centre, half, length - half) / length)
    x.to(keep(left, width / 2, area.clientWidth))
    y.to(keep(top, height / 2, area.clientHeight))
  }

  const chase = useRef((_: globalThis.PointerEvent) => {})
  useLayoutEffect(() => {
    chase.current = (event) => {
      if (event.pointerType !== 'mouse' || grip.current) return
      const box = host.current!.parentElement!.getBoundingClientRect()
      moveTo(event.clientX - box.left, event.clientY - box.top)
    }
  })
  useLayoutEffect(() => {
    if (!follow) return
    const area = host.current!.parentElement!
    const onMove = (event: globalThis.PointerEvent) => chase.current(event)
    area.addEventListener('pointermove', onMove, { passive: true })
    return () => area.removeEventListener('pointermove', onMove)
  }, [follow])

  function onPointerDown(event: PointerEvent) {
    const box = host.current!.getBoundingClientRect()
    host.current!.setPointerCapture(event.pointerId)
    grip.current = { x: event.clientX - box.left - width / 2, y: event.clientY - box.top - height / 2, moved: false }
    hold.to(1)
  }

  function onPointerMove(event: PointerEvent) {
    if (!grip.current) return
    grip.current.moved = true
    const area = host.current!.parentElement!.getBoundingClientRect()
    moveTo(event.clientX - area.left - grip.current.x, event.clientY - area.top - grip.current.y)
  }

  function release() {
    if (grip.current) play('thud', { pitch: voice, force: 0.4, from: host.current })
    grip.current = null
    hold.to(0)
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = event.shiftKey ? 80 : 20
    const [dx, dy] = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key] ?? [0, 0]
    if (!dx && !dy) return
    event.preventDefault()
    const area = host.current!.parentElement!
    moveTo(x.goal * area.clientWidth + dx, y.goal * area.clientHeight + dy)
  }

  return (
    <button
      ref={host}
      type="button"
      data-glass
      aria-label={`${label}. Drag it, or use the arrow keys.`}
      style={{ width, height, borderRadius: radius ?? Math.min(width, height) / 2 }}
      className={cn('absolute top-0 left-0 cursor-grab touch-none outline-offset-4 select-none active:cursor-grabbing', className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
    >
      {rim > 0 && <Rim width={rim} x={x} y={y} />}
      {cut > 1 ? (
        <span style={{ inset: rim }} className="absolute overflow-hidden rounded-[inherit]">
          {canvas}
        </span>
      ) : (
        canvas
      )}
      {children}
    </button>
  )
}
