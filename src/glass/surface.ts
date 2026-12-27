import { copyInk } from './ink'
import { isFull, redraw } from './loop'
import { getRenderer, type Paper } from './renderer'
import { nearby, whenSeen } from './seen'

export type Size = { width: number; height: number }
export type Paint = (ctx: CanvasRenderingContext2D, size: Size) => void

type SurfaceOptions = {
  /** Draws what is printed on the surface. */
  paint?: Paint
  /** Extra sharpness for glass that magnifies a lot. */
  detail?: number
}

const maxPixels = 8_000_000

export function pixelRatio() {
  return Math.min(window.devicePixelRatio || 1, 3)
}

export function newPaper(): Paper {
  return { canvas: document.createElement('canvas'), width: 0, height: 0, version: 0 }
}

/** The solid colour behind an element: its own, or the nearest one further out. */
export function groundOf(element: Element | null) {
  for (let at = element; at; at = at.parentElement) {
    const { backgroundColor } = getComputedStyle(at)
    if (backgroundColor !== 'transparent' && backgroundColor !== 'rgba(0, 0, 0, 0)') return backgroundColor
  }
  return '#fff'
}

/** Gives back the memory of a sheet of paper. */
export function discard(paper: Paper | null) {
  if (!paper) return
  getRenderer()?.release(paper.canvas)
  paper.canvas.width = paper.canvas.height = 0
}

/** Whether a change to the page touched text that is printed on the surface. */
function touchesInk({ target, addedNodes, removedNodes }: MutationRecord) {
  const at = target instanceof Element ? target : target.parentElement
  if (!at || at.closest('[data-glass]')) return false
  if (at.closest('[data-ink]')) return true
  return [...addedNodes, ...removedNodes].some((node) => node instanceof Element && (node.matches('[data-ink]') || node.querySelector('[data-ink]')))
}

/** The sheet that glass lies on. It knows what is printed at every point. */
export class Surface {
  /** Null while the surface is too far from the screen to need it. */
  paper: Paper | null = null
  private near = false
  private host: HTMLElement | null = null
  private view: HTMLCanvasElement | null = null
  private options: SurfaceOptions = {}
  private listeners = new Set<() => void>()

  mount(host: HTMLElement, view: HTMLCanvasElement) {
    this.host = host
    this.view = view
    const repaint = () => this.repaint()
    const sized = new ResizeObserver(repaint)
    sized.observe(host)
    const rewritten = new MutationObserver((changes) => changes.some(touchesInk) && this.repaint())
    rewritten.observe(host, { subtree: true, childList: true, characterData: true })
    document.fonts.addEventListener('loadingdone', repaint)
    // Surfaces that come near take turns, so scrolling never stops for several at once.
    const queued = { draw: () => (isFull() ? redraw(queued) : this.repaint()) }
    const stopWatching = whenSeen(host, (near) => {
      this.near = near
      if (near) redraw(queued)
      else this.clear()
    }, nearby)
    return () => {
      stopWatching()
      sized.disconnect()
      rewritten.disconnect()
      document.fonts.removeEventListener('loadingdone', repaint)
      this.clear()
      this.near = false
      this.host = this.view = null
    }
  }

  private clear() {
    discard(this.paper)
    this.paper = null
    if (this.view) this.view.width = this.view.height = 0
  }

  update(options: SurfaceOptions) {
    this.options = options
    this.repaint()
  }

  corner() {
    const box = this.host?.getBoundingClientRect()
    return { left: box?.left ?? 0, top: box?.top ?? 0 }
  }

  listen(listener: () => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  private repaint() {
    const { host, view, options } = this
    if (!host || !view || !this.near) return
    const box = host.getBoundingClientRect()
    if (!box.width || !box.height) return
    const paper = (this.paper ??= newPaper())
    const size = { width: box.width, height: box.height }

    if (options.paint) {
      const ratio = pixelRatio()
      view.width = Math.round(size.width * ratio)
      view.height = Math.round(size.height * ratio)
      const ctx = view.getContext('2d')!
      ctx.scale(ratio, ratio)
      options.paint(ctx, size)
    }

    const scale = Math.min(pixelRatio() * (options.detail ?? 1), Math.sqrt(maxPixels / (size.width * size.height)))
    paper.canvas.width = Math.round(size.width * scale)
    paper.canvas.height = Math.round(size.height * scale)
    const ctx = paper.canvas.getContext('2d')!
    ctx.scale(scale, scale)
    ctx.fillStyle = groundOf(host)
    ctx.fillRect(0, 0, size.width, size.height)
    if (options.paint) {
      ctx.save()
      options.paint(ctx, size)
      ctx.restore()
    }
    const ink = [...host.querySelectorAll('[data-ink]')].filter((element) => !element.closest('[data-glass]'))
    copyInk(ctx, ink, box.left, box.top)

    paper.width = size.width
    paper.height = size.height
    paper.version++
    for (const listener of this.listeners) listener()
  }
}
