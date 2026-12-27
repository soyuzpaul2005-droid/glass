'use client'

import { useState, type ChangeEvent, type ComponentProps } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring, whileHeld } from './spring'
import { chain, clamp, cn, mix } from './util'

const track = 34
const thumb = 44

export type GlassSwitchProps = Omit<ComponentProps<'input'>, 'type' | 'size'> & { label: string }

/** A bead of glass that rolls along a track and bends it. */
export function GlassSwitch({ label, checked, defaultChecked = false, className, ...props }: GlassSwitchProps) {
  const [own, setOwn] = useState(defaultChecked)
  const on = checked ?? own
  const slide = useSpring(on ? 1 : 0, { stiffness: 300, damping: 32 })
  const press = useSpring(0, { stiffness: 500, damping: 41 })

  const canvas = useGlass({
    follows: [slide, press],
    paint: (ctx, { width, height }) => {
      ctx.fillStyle = `rgba(10, 10, 10, ${mix(0.16, 1, clamp(slide.value))})`
      ctx.beginPath()
      ctx.roundRect(0, (height - track) / 2, width, track, track / 2)
      ctx.fill()
    },
    frame: ({ width, height }) => {
      const stretch = Math.min(Math.abs(slide.velocity) * 1.8, 13)
      const grow = press.value * 6
      return {
        shapes: [
          {
            x: mix(track / 2, width - track / 2, slide.value),
            y: height / 2,
            width: thumb + stretch + grow,
            height: thumb - stretch * 0.4 + grow,
            rise: 17,
          },
        ],
        material: { gap: 7 + press.value * 5 },
      }
    },
  })

  const handlers = chain(props, {
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setOwn(event.target.checked)
      play('clink', { pitch: event.target.checked ? 1.12 : 0.84, force: 0.45, from: event.target })
    },
    ...whileHeld(press),
  })

  return (
    <span data-glass className={cn('relative inline-block h-11 w-[78px] shrink-0', className)}>
      {canvas}
      <input
        {...props}
        {...handlers}
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={on}
        className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full outline-offset-4"
      />
    </span>
  )
}
