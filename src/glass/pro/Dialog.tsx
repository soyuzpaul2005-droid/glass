'use client'

import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useGlass } from '../glass'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, mix } from '../util'

export type GlassDialogProps = {
  open: boolean
  onClose: () => void
  title: string
  children?: ReactNode
  /** The buttons at the bottom. */
  actions: ReactNode
  className?: string
}

/**
 * A frosted pane that is lowered onto the page. Everything next to it in the same
 * parent rests until it closes, so give it the parent it should cover.
 */
export function GlassDialog({ open, onClose, title, children, actions, className }: GlassDialogProps) {
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(open)
  const lower = useSpring(open ? 1 : 0, { stiffness: 230, damping: 28 })

  const canvas = useGlass({
    follows: [lower],
    bleed: 100,
    frame: ({ width, height }) => {
      const near = clamp(lower.value, 0, 1.2)
      if (near < 0.02) return { shapes: [] }
      const scale = mix(0.86, 1, near)
      return {
        shapes: [{ x: width / 2, y: height / 2, width: width * scale, height: height * scale, radius: 28, bevel: 20, rise: 20 }],
        material: { gap: mix(80, 26, near), frost: mix(1, 8, clamp(near)) },
      }
    },
  })

  useLayoutEffect(() => {
    const fade = () => {
      host.current!.style.opacity = String(clamp(lower.value * 1.6))
    }
    fade()
    return lower.listen(fade)
  }, [lower])

  useEffect(() => {
    const dialog = host.current!
    const changed = wasOpen.current !== open
    wasOpen.current = open
    if (changed) play(open ? 'thud' : 'clink', { pitch: open ? 1.1 : 0.95, force: 0.45, from: dialog })
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const others = [...dialog.parentElement!.children].filter((element) => element !== dialog && element instanceof HTMLElement && !element.inert) as HTMLElement[]
    for (const other of others) other.inert = true
    if (changed) dialog.querySelector<HTMLElement>('button, a, input')?.focus({ preventScroll: true })
    return () => {
      for (const other of others) other.inert = false
      if (dialog.contains(document.activeElement)) before?.focus({ preventScroll: true })
    }
  }, [open])

  return (
    <div
      ref={host}
      data-glass
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
      inert={!open}
      className={cn('absolute top-1/2 left-1/2 w-[min(17.5rem,calc(100%-2rem))] -translate-1/2', className)}
      onKeyDown={(event: KeyboardEvent) => event.key === 'Escape' && onClose()}
    >
      {canvas}
      <div className="relative p-6">
        <h4 id={id} className="text-lg leading-tight font-medium tracking-[-0.02em]">
          {title}
        </h4>
        {children && <div className="mt-2 text-[15px] leading-normal text-[#4a4a4a]">{children}</div>}
        <div className="mt-6 flex justify-end gap-2">{actions}</div>
      </div>
    </div>
  )
}
