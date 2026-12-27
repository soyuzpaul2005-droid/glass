'use client'

import { createContext, useContext, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { cn } from './util'
import { Piece, type GlassOptions } from './piece'
import { Surface, type Paint } from './surface'

const SurfaceContext = createContext<Surface | null>(null)

type GlassSurfaceProps = ComponentProps<'div'> & { paint?: Paint; detail?: number }

/**
 * Put glass components inside one of these and they bend what it shows: whatever
 * `paint` draws, and any text marked with `data-ink`.
 */
export function GlassSurface({ paint, detail, className, style, children, ...props }: GlassSurfaceProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLCanvasElement>(null)
  const [surface] = useState(() => new Surface())

  useLayoutEffect(() => surface.mount(host.current!, view.current!), [surface])
  useLayoutEffect(() => surface.update({ paint, detail }), [surface, paint, detail])

  return (
    <SurfaceContext value={surface}>
      {/* High contrast modes would recolour the text but not the glass, so everything here keeps its own colours. */}
      <div ref={host} className={cn('relative isolate', className)} style={{ forcedColorAdjust: 'none', ...style }} {...props}>
        <canvas ref={view} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full" />
        {children}
      </div>
    </SurfaceContext>
  )
}

/**
 * Lays glass over an element. Render the canvas it returns as a child of a
 * positioned element, and describe the shapes in `frame`.
 */
export function useGlass(options: GlassOptions) {
  const surface = useContext(SurfaceContext)
  const canvas = useRef<HTMLCanvasElement>(null)
  const piece = useRef<Piece | null>(null)

  useLayoutEffect(() => {
    const current = new Piece(canvas.current!, surface)
    piece.current = current
    return () => current.destroy()
  }, [surface])
  useLayoutEffect(() => piece.current?.update(options))

  // It fades in with its first drawing.
  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute max-w-none opacity-0 transition-opacity duration-300" />
}
