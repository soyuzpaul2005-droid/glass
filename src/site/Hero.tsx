import { useEffect, useRef, useState } from 'react'
import { GlassButton } from '../glass/Button'
import { GlassSurface, useGlass } from '../glass/glass'
import { move, prefersStill, stop } from '../glass/loop'
import { whenSeen } from '../glass/seen'
import { Spring } from '../glass/spring'
import { clamp } from '../glass/util'
import { iconNames } from '../glass/icons'
import { free, prices, pro } from './catalog'
import { Say, say } from './numbers'

const float = { stiffness: 60, damping: 13, precision: 0.0002 }

/** A lens that wanders over the headline, and follows the mouse when there is one. */
function Lens() {
  const host = useRef<HTMLDivElement>(null)
  const [x] = useState(() => new Spring(0.7, float))
  const [y] = useState(() => new Spring(0.62, float))

  const canvas = useGlass({
    follows: [x, y],
    bleed: 100,
    frame: ({ width }) => ({ shapes: [{ x: width / 2, y: width / 2, width, height: width, rise: width * 0.33 }], material: { gap: width * 0.15 } }),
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

    let time = 0
    const wander = {
      step(seconds: number) {
        time += seconds
        x.to(0.5 + 0.36 * Math.cos(time * 0.32 + 0.98))
        y.to(0.5 + 0.2 * Math.sin(time * 0.64 + 0.65))
        return true
      },
    }
    const roam = () => !prefersStill() && move(wander)
    const stopWatching = whenSeen(section, (seen) => (seen ? roam() : stop(wander)))

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || prefersStill()) return
      stop(wander)
      const box = area.getBoundingClientRect()
      // It stays with the headline, so it never covers the button below.
      x.to(clamp((event.clientX - box.left) / box.width, 0.04, 0.96))
      y.to(clamp((event.clientY - box.top) / box.height, 0.2, 0.8))
    }
    section.addEventListener('pointermove', follow, { passive: true })
    section.addEventListener('pointerleave', roam)
    return () => {
      ;[x, y, wander].forEach(stop)
      stops.forEach((off) => off())
      sized.disconnect()
      stopWatching()
      section.removeEventListener('pointermove', follow)
      section.removeEventListener('pointerleave', roam)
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
      <GlassSurface className="mx-4 flex min-h-[min(94svh,980px)] flex-col items-center justify-center overflow-hidden px-4 py-24 text-center sm:mx-8 xl:mx-auto xl:max-w-[1200px]">
        <div className="relative">
          <h1 data-ink className="text-[clamp(3.1rem,10.4vw,8.75rem)] leading-[0.92] font-medium tracking-[-0.065em]">
            Components
            <br />
            made of glass
          </h1>
          <Lens />
        </div>
        <p data-ink className="mt-9 max-w-[52ch] text-lg text-balance text-muted sm:text-xl">
          {Say(free.length + pro.length)} React components and {say(iconNames.length)} icons that bend what’s behind them and ring when you touch them. {Say(free.length)} are free. Pro starts at ${prices.one}.
        </p>
        <GlassButton href="#launch" className="mt-10">
          Try the glass
        </GlassButton>
      </GlassSurface>
    </section>
  )
}
