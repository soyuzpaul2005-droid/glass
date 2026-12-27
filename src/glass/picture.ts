import { useEffect, useState } from 'react'

/** Loads pictures, and redraws the glass as they arrive. Ask it for one by its address. */
export function usePictures(sources: readonly string[]) {
  const [pictures] = useState(() => new Map<string, HTMLImageElement>())
  const [, setLoaded] = useState(0)
  const list = sources.join('\n')
  useEffect(() => {
    let gone = false
    for (const source of list.split('\n')) {
      if (!source || pictures.has(source)) continue
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.onload = () => {
        pictures.set(source, image)
        if (!gone) setLoaded((n) => n + 1)
      }
      image.src = source
    }
    return () => void (gone = true)
  }, [list, pictures])
  return (source: string) => pictures.get(source)
}

/** Draws a picture so that it fills a box, cut off where it is too long or too wide. */
export function fillWith(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const [w, h] = [width / scale, height / scale]
  ctx.drawImage(image, (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, x, y, width, height)
}
