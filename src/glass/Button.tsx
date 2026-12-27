'use client'

import type { ComponentProps, ElementType, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { useGlass } from './glass'
import { play } from './sound'
import { useSpring } from './spring'
import { chain, cn } from './util'

const tints = { clear: '', smoke: '#3d3d3d', black: '#050505' }

type Own = {
  className?: string
  /** The colour of the glass. */
  tone?: keyof typeof tints
  children: ReactNode
}

export type GlassButtonProps = Own &
  (({ href: string; /** What draws the link, such as the Link of Next.js. */ as?: ElementType } & Omit<ComponentProps<'a'>, keyof Own | 'href'>) | ({ href?: undefined; as?: undefined } & Omit<ComponentProps<'button'>, keyof Own>))

/** A capsule of glass that sinks when you press it. With `href` it is a link. */
export function GlassButton({ className, tone = 'clear', as: Anchor = 'a', children, ...props }: GlassButtonProps) {
  const press = useSpring(0, { stiffness: 700, damping: 49 })
  const lift = useSpring(0, { stiffness: 260, damping: 30 })

  const canvas = useGlass({
    follows: [press, lift],
    paint:
      tone === 'clear'
        ? undefined
        : (ctx, { width, height }) => {
            const [w, h] = [width - press.value * 4 - 1, height - press.value * 3 - 1]
            ctx.fillStyle = tints[tone]
            ctx.beginPath()
            ctx.roundRect((width - w) / 2, (height - h) / 2, w, h, h / 2)
            ctx.fill()
          },
    frame: ({ width, height }) => ({
      shapes: [
        {
          x: width / 2,
          y: height / 2,
          width: width - press.value * 4,
          height: height - press.value * 3,
          rise: height * (0.36 - press.value * 0.14),
        },
      ],
      material: { gap: 10 + lift.value * 7 - press.value * 10 },
    }),
  })

  const handlers = chain(props, {
    onPointerEnter: () => lift.to(1),
    onPointerLeave: () => {
      lift.to(0)
      press.to(0)
    },
    onPointerDown: () => press.to(1),
    onPointerUp: () => press.to(0),
    onPointerCancel: () => press.to(0),
    onKeyDown: (event: KeyboardEvent) => (event.key === ' ' || event.key === 'Enter') && press.to(1),
    onKeyUp: () => press.to(0),
    onBlur: () => press.to(0),
    onClick: (event: MouseEvent) => {
      // Wide glass rings lower.
      play('clink', { pitch: (180 / event.currentTarget.clientWidth) ** 0.3, force: 0.5, from: event.currentTarget })
    },
  })

  const shared = {
    'data-glass': '',
    className: cn(
      'relative inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-[-0.015em] whitespace-nowrap select-none [:where(&)]:h-12 [:where(&)]:px-6.5 [:where(&)]:text-base',
      'outline-offset-4 disabled:opacity-45',
      tone !== 'clear' && 'text-white',
      // Until the glass is drawn, so the white text can be read from the start.
      tone !== 'clear' && 'transition-[background-color] duration-0 data-drawn:delay-300',
      tone === 'smoke' && 'not-data-drawn:bg-[#3d3d3d]',
      tone === 'black' && 'not-data-drawn:bg-[#050505]',
      className,
    ),
  }
  const content = (
    <>
      {canvas}
      <span className="relative inline-flex items-center gap-2.5">{children}</span>
    </>
  )

  if (props.href !== undefined) {
    return (
      <Anchor {...props} {...(handlers as object)} {...shared}>
        {content}
      </Anchor>
    )
  }
  return (
    <button type="button" {...props} {...(handlers as object)} {...shared}>
      {content}
    </button>
  )
}
