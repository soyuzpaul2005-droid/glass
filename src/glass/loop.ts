/** Something that changes a little every frame. Returns false once it has settled. */
export interface Moving {
  step(seconds: number): boolean
}

export interface Drawable {
  draw(): void
}

const moving = new Set<Moving>()
const waiting = new Set<Drawable>()
let running = false
let last = 0
let began = 0

// One frame loop for everything: first move, then draw. It stops when nothing changes.
function run(now: number) {
  const seconds = Math.min(Math.max(now - last, 0) / 1000, 1 / 24)
  last = now
  // One thing that goes wrong is left out and must not stop the rest.
  for (const item of moving) {
    try {
      if (!item.step(seconds)) moving.delete(item)
    } catch (error) {
      moving.delete(item)
      reportError(error)
    }
  }
  // Counted from here, so that at least one thing that waits gets drawn in every frame.
  began = performance.now()

  const batch = [...waiting]
  waiting.clear()
  for (const item of batch) {
    try {
      item.draw()
    } catch (error) {
      reportError(error)
    }
  }

  running = moving.size > 0 || waiting.size > 0
  if (running) requestAnimationFrame(run)
}

function start() {
  if (running) return
  running = true
  last = performance.now()
  requestAnimationFrame(run)
}

export function move(item: Moving) {
  moving.add(item)
  start()
}

export function stop(item: Moving) {
  moving.delete(item)
}

export function redraw(item: Drawable) {
  waiting.add(item)
  start()
}

/** True once this frame has used up its share of time. Slow work should then wait for the next one. */
export const isFull = () => performance.now() - began > 9

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
