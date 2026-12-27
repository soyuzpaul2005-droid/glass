import { prefersStill } from './loop'
import { Spring } from './spring'

export type Direction = [number, number, number]

const x = new Spring(0, { stiffness: 50, damping: 14, precision: 0.002 })
const y = new Spring(0, { stiffness: 50, damping: 14, precision: 0.002 })
let watching = false

function watchPointer() {
  if (watching) return
  watching = true
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || prefersStill()) return
      x.to((event.clientX / window.innerWidth) * 2 - 1)
      y.to((event.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}

/** The lamp stands top left and leans a little towards the mouse. With `lean` at 0 it stays put. */
export function lightDirection(lean = 1): Direction {
  const dx = -0.5 + x.value * 0.42 * lean
  const dy = -0.72 + y.value * 0.24 * lean
  const length = Math.hypot(dx, dy, 0.8)
  return [dx / length, dy / length, 0.8 / length]
}

export function watchLight(listener: () => void) {
  watchPointer()
  const stopX = x.listen(listener)
  const stopY = y.listen(listener)
  return () => {
    stopX()
    stopY()
  }
}
