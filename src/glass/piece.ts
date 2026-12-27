import { copyInk } from './ink'
import { lightDirection, watchLight } from './light'
import { isFull, redraw, type Drawable } from './loop'
import { artboard, drawParts, isCast } from './mold'
import { canDraw, defaultMaterial, getRenderer, whenRestored, type Material, type Paper, type Shape } from './renderer'
import type { Spring } from './spring'
import { nearby, whenSeen } from './seen'
import { discard, groundOf, newPaper, pixelRatio, type Paint, type Size, type Surface } from './surface'

export type Frame = {
  shapes: Shape[]
  material?: Partial<Material>
  /**
   * How far the light follows the mouse, from 0 to 1. It is 0 when left out: a page full of
   * glass that redraws on every move of the mouse can't stay smooth.
   */
  lean?: number
}

export type GlassOptions = {
  /** Where the glass is right now. Called on every draw, so it can read springs. */
  frame: (size: Size) => Frame
  /** Something printed under this glass, such as the track of a slider. */
  paint?: Paint
  /** Let the glass bend the host's own [data-ink] text. */
  ink?: boolean
  /** Redraw whenever one of these moves. */
  follows?: Spring[]
  /** Room around the host for shadows, in CSS pixels. */
  bleed?: number
}

const blanks = new Map<string, Paper>()

/** Empty paper in one colour, for glass that isn't on a surface. */
function blank(colour: string) {
  const known = blanks.get(colour)
  if (known) return known
  const paper = { ...newPaper(), width: 1, height: 1, version: 1 }
  paper.canvas.width = paper.canvas.height = 1
  const ctx = paper.canvas.getContext('2d')!
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, 1, 1)
  blanks.set(colour, paper)
  return paper
}

/** Whether a lies completely within b. */
const isWithin = (a: Shape, b: Shape) => Math.abs(a.x - b.x) * 2 <= b.width - a.width && Math.abs(a.y - b.y) * 2 <= b.height - a.height

/** A simple stand-in for browsers without WebGL 2. */
function drawFlat(ctx: CanvasRenderingContext2D, shapes: Shape[]) {
  for (const shape of shapes) {
    const { x, y, width, height, radius = Math.min(width, height) / 2, parts } = shape
    // Real glass would let a small piece flow into the large one around it.
    if (!parts && shapes.some((other) => other !== shape && isWithin(shape, other))) continue
    if (parts) {
      ctx.save()
      ctx.translate(x - width / 2, y - height / 2)
      ctx.scale(width / artboard, width / artboard)
      ctx.globalAlpha = 0.3
      ctx.fillStyle = ctx.strokeStyle = '#6b6b6b'
      drawParts(ctx, parts)
      ctx.restore()
      continue
    }
    ctx.beginPath()
    ctx.roundRect(x - width / 2, y - height / 2, width, height, radius)
    ctx.shadowColor = 'rgb(0 0 0 / 0.4)'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 8
    ctx.fillStyle = 'rgb(255 255 255 / 0.3)'
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.strokeStyle = 'rgb(0 0 0 / 0.28)'
    ctx.stroke()
  }
}

/** Glass on one host element: one canvas, any number of shapes. */
export class Piece implements Drawable {
  private canvas: HTMLCanvasElement
  private host: HTMLElement
  private surface: Surface | null
  private options: GlassOptions | null = null
  private follows: Spring[] = []
  private visible = false
  private lean = 0
  private drawn = false
  private ownPaper: Paper | null = null
  private inkLayer: HTMLCanvasElement | null = null
  private stale = { paper: true, ink: true }
  private corner = { left: NaN, top: NaN }
  private stops: (() => void)[] = []
  private stopFollowing: (() => void)[] = []

  constructor(canvas: HTMLCanvasElement, surface: Surface | null) {
    this.canvas = canvas
    this.host = canvas.parentElement!
    this.surface = surface

    const refresh = () => this.refresh()
    const show = (seen: boolean) => {
      this.visible = seen
      if (seen) redraw(this)
    }
    const sized = new ResizeObserver(refresh)
    sized.observe(this.host)
    document.fonts.addEventListener('loadingdone', refresh)
    this.stops = [
      whenSeen(canvas, show, '120px'),
      whenSeen(canvas, (near) => !near && this.free(), nearby),
      () => sized.disconnect(),
      () => document.fonts.removeEventListener('loadingdone', refresh),
      watchLight(() => this.lean > 0 && redraw(this)),
      whenRestored(refresh),
      surface?.listen(refresh) ?? (() => {}),
    ]
  }

  update(options: GlassOptions) {
    this.options = options
    const follows = options.follows ?? []
    if (follows.length !== this.follows.length || follows.some((spring, i) => spring !== this.follows[i])) {
      this.stopFollowing.forEach((stop) => stop())
      this.follows = follows
      this.stopFollowing = follows.map((spring) =>
        spring.listen(() => {
          if (this.options?.paint) this.stale.paper = true
          redraw(this)
        }),
      )
    }
    this.refresh()
  }

  refresh() {
    this.stale = { paper: true, ink: true }
    redraw(this)
  }

  destroy() {
    for (const stop of [...this.stops, ...this.stopFollowing]) stop()
    this.free()
    this.options = null
  }

  /** A long page would otherwise hold hundreds of megabytes of glass nobody can see. */
  private free() {
    this.drawn = false
    delete this.host.dataset.drawn
    this.canvas.style.opacity = '0'
    this.canvas.width = this.canvas.height = 0
    discard(this.ownPaper)
    this.ownPaper = null
    if (this.inkLayer) this.inkLayer.width = this.inkLayer.height = 0
    this.inkLayer = null
    this.stale = { paper: true, ink: true }
  }

  draw() {
    const { canvas, options } = this
    // It is told as soon as the surface has its paper.
    if (!options || !this.visible || (this.surface && !this.surface.paper)) return
    const box = this.host.getBoundingClientRect()
    if (!box.width || !box.height) return

    const { frame, paint, ink, bleed = 56 } = options
    const size = { width: box.width, height: box.height }
    const { shapes, material, lean = 0 } = frame(size)
    this.lean = lean
    if (!canDraw(shapes)) return redraw(this)
    // Glass that comes on screen waits its turn, so scrolling never stops for it.
    if (isFull() && (!this.drawn || shapes.some(({ parts }) => parts && !isCast(parts)))) return redraw(this)
    if (!this.drawn) {
      this.drawn = true
      canvas.style.opacity = '1'
      this.host.dataset.drawn = ''
    }
    const area = { width: size.width + bleed * 2, height: size.height + bleed * 2 }
    const dpr = pixelRatio()
    const w = Math.round(area.width * dpr)
    const h = Math.round(area.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      Object.assign(canvas.style, { left: `${-bleed}px`, top: `${-bleed}px`, width: `${w / dpr}px`, height: `${h / dpr}px` })
    }

    const under = this.surface?.paper ?? null
    const start = under ? this.surface!.corner() : { left: box.left - bleed, top: box.top - bleed }
    const corner = { left: box.left - bleed - start.left, top: box.top - bleed - start.top }
    if (Math.abs(corner.left - this.corner.left) + Math.abs(corner.top - this.corner.top) > 0.01 || Number.isNaN(this.corner.left)) this.stale.paper = true
    this.corner = corner

    const own = paint || ink
    if (own && this.stale.paper) this.printPaper(under, corner, area, size, bleed, dpr)

    const ctx = canvas.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (paint) {
      ctx.save()
      ctx.setTransform(dpr, 0, 0, dpr, bleed * dpr, bleed * dpr)
      paint(ctx, size)
      ctx.restore()
    }

    const renderer = getRenderer()
    if (!renderer) {
      ctx.setTransform(dpr, 0, 0, dpr, bleed * dpr, bleed * dpr)
      drawFlat(ctx, shapes)
      return
    }
    const drawn = renderer.draw({
      ...area,
      dpr,
      offset: own ? [0, 0] : [corner.left, corner.top],
      origin: [bleed, bleed],
      paper: own ? this.ownPaper! : under ?? blank(groundOf(this.host)),
      shapes,
      material: { ...defaultMaterial, ...material },
      light: lightDirection(lean),
    })
    ctx.drawImage(renderer.canvas, 0, 0, drawn.w, drawn.h, 0, 0, drawn.w, drawn.h)
  }

  // The part of the surface below this piece, plus whatever the piece adds to it.
  private printPaper(under: Paper | null, corner: { left: number; top: number }, area: Size, size: Size, bleed: number, dpr: number) {
    const paper = (this.ownPaper ??= newPaper())
    const w = Math.round(area.width * dpr)
    const h = Math.round(area.height * dpr)
    if (paper.canvas.width !== w) paper.canvas.width = w
    if (paper.canvas.height !== h) paper.canvas.height = h
    const ctx = paper.canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = groundOf(this.host.parentElement)
    ctx.fillRect(0, 0, area.width, area.height)
    if (under) ctx.drawImage(under.canvas, -corner.left, -corner.top, under.width, under.height)

    ctx.save()
    ctx.translate(bleed, bleed)
    // The host's own background is under the glass too, such as the tray of the segments.
    const { backgroundColor, borderTopLeftRadius } = getComputedStyle(this.host)
    ctx.fillStyle = backgroundColor
    ctx.beginPath()
    ctx.roundRect(0, 0, size.width, size.height, Math.min(parseFloat(borderTopLeftRadius) || 0, size.height / 2))
    ctx.fill()
    this.options!.paint?.(ctx, size)
    ctx.restore()

    if (this.options!.ink) {
      if (this.stale.ink || !this.inkLayer) this.copyOwnInk(w, h, bleed, dpr)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(this.inkLayer!, 0, 0)
    }
    Object.assign(paper, area)
    paper.version++
    this.stale.paper = false
  }

  private copyOwnInk(w: number, h: number, bleed: number, dpr: number) {
    const layer = (this.inkLayer ??= document.createElement('canvas'))
    layer.width = w
    layer.height = h
    const ctx = layer.getContext('2d')!
    ctx.scale(dpr, dpr)
    const box = this.host.getBoundingClientRect()
    copyInk(ctx, this.host.querySelectorAll('[data-ink]'), box.left - bleed, box.top - bleed)
    this.stale.ink = false
  }
}
