/** Copies an inline SVG, path by path. */
function copyDrawing(ctx: CanvasRenderingContext2D, svg: SVGSVGElement, left: number, top: number) {
  const box = svg.getBoundingClientRect()
  const view = svg.viewBox.baseVal
  if (!box.width || !view.width) return
  ctx.save()
  ctx.translate(box.left - left, box.top - top)
  ctx.scale(box.width / view.width, box.height / view.height)
  ctx.translate(-view.x, -view.y)
  for (const part of svg.querySelectorAll('path')) {
    const path = new Path2D(part.getAttribute('d')!)
    const { fill, stroke, strokeWidth, strokeLinecap, strokeLinejoin, fillRule } = getComputedStyle(part)
    if (fill !== 'none') {
      ctx.fillStyle = fill
      ctx.fill(path, fillRule as CanvasFillRule)
    }
    if (stroke !== 'none') {
      ctx.strokeStyle = stroke
      ctx.lineWidth = parseFloat(strokeWidth)
      ctx.lineCap = strokeLinecap as CanvasLineCap
      ctx.lineJoin = strokeLinejoin as CanvasLineJoin
      ctx.stroke(path)
    }
  }
  ctx.restore()
}

/**
 * Copies live text onto a canvas, letter by letter, exactly where the browser put
 * it. This is how glass can bend text that is still real, selectable HTML.
 */
export function copyInk(ctx: CanvasRenderingContext2D, elements: Iterable<Element>, left: number, top: number) {
  const range = document.createRange()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  for (const element of elements) {
    for (const svg of element.querySelectorAll('svg')) copyDrawing(ctx, svg, left, top)
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const node = texts.currentNode as Text
      const style = getComputedStyle(node.parentElement!)
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      ctx.fillStyle = style.color
      const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText('x')
      for (let i = 0; i < node.length; i++) {
        if (!node.data[i].trim()) continue
        range.setStart(node, i)
        range.setEnd(node, i + 1)
        const box = range.getBoundingClientRect()
        if (box.width) ctx.fillText(node.data[i], box.left - left, box.top - top + (box.height - up - down) / 2 + up)
      }
    }
  }
}
