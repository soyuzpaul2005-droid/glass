import Lenis from 'lenis'

let lenis: Lenis | undefined

/** Turns the steps of a mouse wheel into one glide. Touch, the keyboard and people who prefer less motion keep the browser's own scrolling. */
export function smoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  lenis = new Lenis({ lerp: 0.13, autoRaf: true, anchors: { duration: 1.1 }, stopInertiaOnNavigate: true })
}

export function glideTo(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { duration: 1.1 })
  else target.scrollIntoView()
}

/**
 * Goes to the section in the address. The browser looks for it before React has drawn
 * the page, so it finds nothing. Going back or reloading keeps the place you were at.
 */
export function openAtHash() {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (window.location.hash && entry?.type === 'navigate') document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
}
