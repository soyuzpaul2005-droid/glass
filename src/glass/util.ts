import type { SyntheticEvent } from 'react'

/** Everything printed under the glass is this one black. */
export const ink = '#0a0a0a'

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

export const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max)

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

/** Always positive, unlike %. */
export const wrap = (value: number, length: number) => ((value % length) + length) % length

type Handlers = Record<string, (event: never) => void>

/** Runs our handler after the one passed in as a prop, so neither gets lost. */
export function chain<T extends Handlers>(props: object, own: T): T {
  const given = props as Record<string, ((event: SyntheticEvent) => void) | undefined>
  return Object.fromEntries(
    Object.entries(own).map(([name, handler]) => [
      name,
      (event: SyntheticEvent) => {
        given[name]?.(event)
        handler(event as never)
      },
    ]),
  ) as unknown as T
}

let family = ''

/** Sets the page's own typeface on a canvas. */
export function setType(ctx: CanvasRenderingContext2D, weight: number, size: number) {
  family ||= getComputedStyle(document.body).fontFamily
  ctx.font = `${weight} ${size}px ${family}`
}
