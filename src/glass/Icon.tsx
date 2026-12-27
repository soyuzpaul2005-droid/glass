import type { ComponentProps } from 'react'
import { useGlass } from './glass'
import { icons, type IconName } from './icons'
import { artboard, drawParts, type Part } from './mold'
import { useSpring } from './spring'
import { cn } from './util'

const draw = (parts: readonly Part[], tone: string) =>
  parts.map(({ d, line, grow }) => (
    <path
      key={d}
      d={d}
      fill={line ? 'none' : tone}
      fillRule="evenodd"
      stroke={line || grow ? tone : 'none'}
      strokeWidth={line ?? (grow ?? 0) * 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ))

export type IconProps = ComponentProps<'svg'> & { name: IconName }

/** The same drawings, printed flat. For small sizes, and for use inside other glass. */
export function Icon({ name, className, ...props }: IconProps) {
  const { glass, ink } = icons[name]
  return (
    <svg viewBox={`0 0 ${artboard} ${artboard}`} aria-hidden className={cn('shrink-0 [:where(&)]:size-6', className)} {...props}>
      {draw(glass, 'var(--icon-soft, #a6a6a6)')}
      {draw(ink, 'currentColor')}
    </svg>
  )
}

export type GlassIconProps = {
  name: IconName
  size?: number
  /** Leave it out when there is text next to the icon that says the same. */
  label?: string
  /** Lifts the glass off the paper and lets the light follow the mouse. */
  active?: boolean
  className?: string
}

/** An icon cast in glass, with its ink printed on the paper below. */
export function GlassIcon({ name, size = 64, label, active = false, className }: GlassIconProps) {
  const { glass, ink } = icons[name]
  const lift = useSpring(active ? 1 : 0, { stiffness: 320, damping: 18 })

  const canvas = useGlass({
    follows: [lift],
    bleed: Math.round(14 + size * 0.24),
    paint: (ctx) => {
      ctx.scale(size / artboard, size / artboard)
      ctx.fillStyle = ctx.strokeStyle = '#0a0a0a'
      drawParts(ctx, ink)
    },
    frame: () => ({
      shapes: [{ parts: glass, x: size / 2, y: size / 2 - lift.value * size * 0.04, width: size, height: size, rise: 1.05 }],
      material: { gap: size * (0.08 + lift.value * 0.08), shadow: 1.45 },
      lean: lift.value,
    }),
  })

  return (
    <span
      data-glass
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ width: size, height: size }}
      className={cn('relative inline-block shrink-0', className)}
    >
      {canvas}
    </span>
  )
}
