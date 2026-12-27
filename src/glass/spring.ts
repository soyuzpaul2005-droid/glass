import { useEffect, useState, type RefObject } from 'react'
import { move, prefersStill, stop, type Moving } from './loop'
import { whenSeen } from './seen'

type SpringOptions = {
  stiffness?: number
  damping?: number
  /** How close counts as arrived. Use a larger number for values in pixels. */
  precision?: number
}

export class Spring implements Moving {
  value: number
  velocity = 0
  goal: number
  private stiffness: number
  private damping: number
  private precision: number
  private listeners = new Set<() => void>()

  constructor(value: number, { stiffness = 420, damping = 38, precision = 0.001 }: SpringOptions = {}) {
    this.value = value
    this.goal = value
    this.stiffness = stiffness
    this.damping = damping
    this.precision = precision
  }

  to(goal: number) {
    if (goal === this.goal) return
    this.goal = goal
    if (prefersStill()) this.jump(goal)
    else move(this)
  }

  /** Gives it a push without changing where it belongs. */
  kick(velocity: number) {
    if (prefersStill()) return
    this.velocity += velocity
    move(this)
  }

  jump(value: number) {
    this.value = this.goal = value
    this.velocity = 0
    stop(this)
    this.tell()
  }

  step(seconds: number) {
    const steps = Math.max(Math.ceil(seconds / 0.004), 1)
    const dt = seconds / steps
    for (let i = 0; i < steps; i++) {
      this.velocity += ((this.goal - this.value) * this.stiffness - this.velocity * this.damping) * dt
      this.value += this.velocity * dt
    }
    const settled = Math.abs(this.goal - this.value) < this.precision && Math.abs(this.velocity) < this.precision * 20
    if (settled) {
      this.value = this.goal
      this.velocity = 0
    }
    this.tell()
    return !settled
  }

  listen(listener: () => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  private tell() {
    for (const listener of this.listeners) listener()
  }
}

/** A spring that heads for `goal` whenever it changes. */
export function useSpring(goal: number, options?: SpringOptions) {
  const [spring] = useState(() => new Spring(goal, options))
  useEffect(() => spring.to(goal), [spring, goal])
  useEffect(() => () => stop(spring), [spring])
  return spring
}

/** One spring per goal, in the same order. The list may grow and shrink. */
export function useSprings(goals: readonly number[], options?: SpringOptions) {
  const [springs] = useState<Spring[]>(() => [])
  while (springs.length < goals.length) springs.push(new Spring(goals[springs.length], options))
  useEffect(() => goals.forEach((goal, i) => springs[i].to(goal)))
  useEffect(() => () => springs.forEach(stop), [springs])
  return springs.slice(0, goals.length)
}

/** Handlers that raise a spring to 1 for as long as something is held down. */
export const whileHeld = (spring: Spring) => ({
  onPointerDown: () => spring.to(1),
  onPointerUp: () => spring.to(0),
  onPointerLeave: () => spring.to(0),
  onPointerCancel: () => spring.to(0),
})

/** Seconds that only pass while the element is on screen, and never for people who prefer less motion. */
export function useClock(host: RefObject<Element | null>) {
  const [clock] = useState(() => new Spring(0))
  useEffect(() => {
    if (prefersStill()) return
    const hand = {
      step(seconds: number) {
        clock.jump(clock.value + seconds)
        return true
      },
    }
    const stopWatching = whenSeen(host.current!, (seen) => (seen ? move(hand) : stop(hand)))
    return () => {
      stopWatching()
      stop(hand)
    }
  }, [clock, host])
  return clock
}
