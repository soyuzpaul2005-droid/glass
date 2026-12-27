import { useLayoutEffect, useRef, useState } from 'react'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { Mark } from '../Mark'
import { play } from '../sound'
import { useSpring } from '../spring'
import { cn, ink } from '../util'

export type SidebarItem = {
  id: string
  name: string
  icon: IconName
  /** How many new things are waiting there. */
  count?: number
  /** Makes it a link. */
  href?: string
}

export type GlassSidebarProps = {
  label: string
  items: readonly SidebarItem[]
  /** The id of the page you are on. */
  value: string
  onChange: (id: string) => void
  defaultOpen?: boolean
  className?: string
}

const row = 44
const pad = 12
const wide = 216
const rail = row + pad * 2

/** An app's sidebar in one slab of glass. Ink inside it marks the page, and it folds up into a rail. */
export function GlassSidebar({ label, items, value, onChange, defaultOpen = true, className }: GlassSidebarProps) {
  const host = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(defaultOpen)
  const now = Math.max(items.findIndex(({ id }) => id === value), 0)
  const at = useSpring(now, { stiffness: 380, damping: 27 })
  const width = useSpring(open ? wide : rail, { stiffness: 260, damping: 24, precision: 0.1 })

  useLayoutEffect(() => {
    const size = () => {
      host.current!.style.width = `${width.value}px`
    }
    size()
    return width.listen(size)
  }, [width])

  const canvas = useGlass({
    follows: [at, width],
    paint: (ctx, size) => {
      const stretch = Math.min(Math.abs(at.velocity) * 0.8, 10)
      const height = row - 6 + stretch
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.roundRect(pad, pad + (at.value + 0.5) * row - height / 2, size.width - pad * 2, height, 17)
      ctx.fill()
    },
    frame: (size) => ({ shapes: [{ x: size.width / 2, y: size.height / 2, width: size.width, height: size.height, radius: 29, bevel: 11, rise: 13 }], material: { gap: 5 } }),
  })

  function choose(id: string, i: number) {
    if (id === value) return
    play('clink', { pitch: 1.2 - i * 0.09, force: 0.42, from: host.current })
    onChange(id)
  }

  function fold() {
    play(open ? 'thud' : 'clink', { pitch: open ? 1.5 : 0.9, force: 0.35, from: host.current })
    setOpen(!open)
  }

  const words = cn('min-w-0 flex-1 truncate transition-opacity duration-150', open ? 'opacity-100 delay-75' : 'opacity-0')
  const line = 'flex h-11 w-full items-center gap-3 overflow-hidden rounded-[18px] px-3 text-left text-[15px] font-medium tracking-[-0.01em] outline-offset-[-3px] select-none'

  return (
    <nav ref={host} data-glass aria-label={label} style={{ padding: pad }} className={cn('relative shrink-0', className)}>
      {canvas}
      <ul className="relative">
        {items.map(({ id, name, icon, count, href }, i) => {
          const on = i === now
          const look = cn(line, 'transition-colors duration-200', on ? 'text-white outline-white [--icon-soft:#8c8c8c]' : 'hover:bg-black/5')
          const content = (
            <>
              <Icon name={icon} className="size-5" />
              <span className={words}>{name}</span>
              {count ? (
                <span className={cn('text-[13px] tabular-nums transition-opacity duration-150', on ? 'text-white/75' : 'text-muted', !open && 'opacity-0')}>
                  {count} <span className="sr-only">new</span>
                </span>
              ) : null}
            </>
          )
          const shared = { 'aria-current': on ? ('page' as const) : undefined, className: look, onClick: () => choose(id, i) }
          return <li key={id}>{href ? <a href={href} {...shared}>{content}</a> : <button type="button" {...shared}>{content}</button>}</li>
        })}
      </ul>
      <button type="button" aria-label={open ? 'Fold up' : 'Unfold'} className={cn(line, 'relative text-muted transition-colors hover:text-ink')} onClick={fold}>
        <span className="grid size-5 shrink-0 place-items-center">
          <Mark name="left" className={cn('transition-transform duration-300', !open && 'rotate-180')} />
        </span>
        <span aria-hidden className={words}>
          Fold up
        </span>
      </button>
    </nav>
  )
}
