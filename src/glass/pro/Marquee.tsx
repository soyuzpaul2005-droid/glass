'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useGlass } from '../glass'
import { move, prefersStill, stop } from '../loop'
import { whenSeen } from '../seen'
import { play } from '../sound'
import { Spring, useSpring } from '../spring'
import { pixelRatio } from '../surface'
import { clamp, cn, ink, setType, wrap } from '../util'

export type GlassMarqueeProps = {
  text: string
  /** How far it moves each second, in pixels. */
  pace?: number
  /** How many ribs the glass has. */
  ribs?: number
  className?: string
}

/** Moving text behind ribbed glass. Pointing at it slows it down, and a click stops it. */
export function GlassMarquee({ text, pace = 110, ribs = 13, className }: GlassMarqueeProps) {
  const host = useRef<HTMLButtonElement>(null)
  const [still, setStill] = useState(false)
  const [over, setOver] = useState(false)
  const [at] = useState(() => new Spring(0))
  const speed = useSpring(still ? 0 : over ? 0.3 : 1, { stiffness: 110, damping: 21 })

  useEffect(() => {
    if (prefersStill()) return
    const belt = {
      step(seconds: number) {
        if (speed.value > 0.002) at.jump(at.value + seconds * pace * speed.value)
        return true
      },
    }
    const stopWatching = whenSeen(host.current!, (seen) => (seen ? move(belt) : stop(belt)))
    return () => {
      stopWatching()
      stop(belt)
    }
  }, [at, speed, pace])

  // The text is drawn once, and then only slides.
  const strip = useRef<{ key: string; canvas: HTMLCanvasElement; width: number } | null>(null)
  function stripFor(height: number) {
    const ratio = pixelRatio()
    const canvas = strip.current?.canvas ?? document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const size = Math.round(height * 0.6)
    const style = () => {
      setType(ctx, 500, size)
      ctx.letterSpacing = '-0.055em'
    }
    style()
    // The font may still be on its way the first time.
    const key = [text, height, ratio, document.fonts.check(ctx.font)].join()
    if (strip.current?.key === key) return strip.current
    const width = ctx.measureText(text).width + size * 0.55
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    ctx.scale(ratio, ratio)
    style()
    ctx.fillStyle = ink
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 0, height * 0.52)
    return (strip.current = { key, canvas, width })
  }

  const rib = (width: number) => {
    const wide = clamp(width * 0.027, 16, 38)
    return { wide, first: width / 2 - (ribs * wide) / 2 }
  }

  const canvas = useGlass({
    follows: [at],
    bleed: 40,
    paint: (ctx, { width, height }) => {
      const { canvas: letters, width: length } = stripFor(height)
      ctx.beginPath()
      ctx.rect(0, 0, width, height)
      ctx.clip()
      for (let x = -wrap(at.value, length); x < width; x += length) ctx.drawImage(letters, x, 0, length, height)
    },
    frame: ({ width, height }) => {
      const { wide, first } = rib(width)
      return {
        shapes: Array.from({ length: ribs }, (_, i) => ({ x: first + (i + 0.5) * wide, y: height / 2, width: wide, height: height * 0.92, rise: wide * 0.42 })),
        material: { gap: wide * 0.42 },
      }
    },
  })

  // Run along the ribs and they click, like a stick along a fence.
  const last = useRef(-1)
  function onPointerMove(event: PointerEvent) {
    const box = host.current!.getBoundingClientRect()
    const { wide, first } = rib(box.width)
    const now = Math.floor((event.clientX - box.left - first) / wide)
    if (now === last.current) return
    last.current = now
    if (now >= 0 && now < ribs) play('tick', { pitch: 0.6 + (now / ribs) * 0.7, force: 0.45, from: host.current })
  }

  return (
    <button
      ref={host}
      type="button"
      data-glass
      aria-pressed={still}
      aria-label={`${text} The text moves. Press to stop it.`}
      className={cn('relative block outline-offset-[-4px] [:where(&)]:h-52 [:where(&)]:w-full', className)}
      onPointerEnter={(event) => setOver(event.pointerType === 'mouse')}
      onPointerLeave={() => setOver(false)}
      onPointerMove={onPointerMove}
      onClick={() => {
        play(still ? 'clink' : 'thud', { pitch: still ? 0.9 : 1.3, force: 0.4, from: host.current })
        setStill(!still)
      }}
    >
      {canvas}
    </button>
  )
}
