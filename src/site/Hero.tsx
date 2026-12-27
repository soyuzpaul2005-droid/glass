'use client'

import { useEffect, useRef, useState } from 'react'
import { GlassSurface, useGlass } from '../glass/glass'
import { move, prefersStill, stop } from '../glass/loop'
import { whenSeen } from '../glass/seen'
import { Spring } from '../glass/spring'
import { clamp, mix } from '../glass/util'
import { iconNames } from '../glass/icons'
import { free, prices, pro } from './catalog'
import { Pill } from './Pill'

// Damped just enough that it never swings past where it is going.
const float = { stiffness: 210, damping: 29, precision: 0.0002 }

/** A lens that wanders over the headline, and follows the mouse when there is one. */
function Lens() {
  const host = useRef<HTMLDivElement>(null)
  const [x] = useState(() => new Spring(0.7, float))
  const [y] = useState(() => new Spring(0.62, float))

  const canvas = useGlass({
    follows: [x, y],
    bleed: 100,
    frame: ({ width }) => ({ shapes: [{ x: width / 2, y: width / 2, width, height: width, rise: width * 0.33 }], material: { gap: width * 0.15 }, lean: 1 }),
  })

  useEffect(() => {
    const lens = host.current!
    const area = lens.parentElement!
    const section = area.closest('section')!
    const place = () => {
      lens.style.transform = `translate3d(${x.value * area.clientWidth - lens.offsetWidth / 2}px, ${y.value * area.clientHeight - lens.offsetHeight / 2}px, 0)`
    }
    const stops = [x.listen(place), y.listen(place)]
    const sized = new ResizeObserver(() => x.jump(x.value))
    sized.observe(area)

    // One path all the time: it eases between wandering and following, so it never jerks from one to the other.
    let time = 0
    let follow = 0
    let over = false
    const mouse = { x: 0.5, y: 0.5 }
    const aim = { x: 0.5, y: 0.5 }
    const drift = {
      step(seconds: number) {
        time += seconds
        follow += ((over ? 1 : 0) - follow) * (1 - Math.exp(-seconds / 0.14))
        const near = 1 - Math.exp(-seconds / 0.025)
        aim.x += (mouse.x - aim.x) * near
        aim.y += (mouse.y - aim.y) * near
        x.to(mix(0.5 + 0.36 * Math.cos(time * 0.55 + 0.98), aim.x, follow))
        y.to(mix(0.5 + 0.2 * Math.sin(time * 1.1 + 0.65), aim.y, follow))
        return true
      },
    }
    const stopWatching = whenSeen(section, (seen) => (seen && !prefersStill() ? move(drift) : stop(drift)))

    const track = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const box = area.getBoundingClientRect()
      // It stays with the headline, so it never covers the buttons below.
      mouse.x = clamp((event.clientX - box.left) / box.width, 0.04, 0.96)
      mouse.y = clamp((event.clientY - box.top) / box.height, 0.2, 0.8)
      if (!over && follow < 0.05) Object.assign(aim, { x: x.value, y: y.value })
      over = true
    }
    const leave = () => void (over = false)
    section.addEventListener('pointermove', track, { passive: true })
    section.addEventListener('pointerleave', leave)
    return () => {
      ;[x, y, drift].forEach(stop)
      stops.forEach((off) => off())
      sized.disconnect()
      stopWatching()
      section.removeEventListener('pointermove', track)
      section.removeEventListener('pointerleave', leave)
    }
  }, [x, y])

  return (
    <div ref={host} data-glass className="pointer-events-none absolute top-0 left-0 z-10 aspect-square w-[clamp(118px,16.5vw,216px)]">
      {canvas}
    </div>
  )
}

export function Hero() {
  return (
    <section id="top" aria-label="Introduction">
      <GlassSurface className="mx-4 flex min-h-[calc(100svh-var(--header))] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center sm:mx-8 xl:mx-auto xl:max-w-[1200px]">
        <div className="relative">
          <h1 data-ink className="text-[clamp(3.1rem,10.4vw,8.75rem)] leading-[0.92] font-medium tracking-[-0.065em]">
            Components
            <br />
            made of glass
          </h1>
          <Lens />
        </div>
        <p data-ink className="mt-9 max-w-[52ch] text-lg text-balance text-muted sm:text-xl">
          {free.length + pro.length} React components and {iconNames.length} icons that refract whatever is behind them. {free.length} components are free, Pro starts at ${prices.one}.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Pill size="large" tone="black" href="#free">
            Browse components
          </Pill>
          <Pill size="large" tone="clear" href="/icons">
            View icons
          </Pill>
        </div>
      </GlassSurface>
    </section>
  )
}
