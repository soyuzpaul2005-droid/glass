import Lenis from 'lenis'

let lenis: Lenis | undefined

/** Turns the steps of a mouse wheel into one glide. Touch, the keyboard and people who prefer less motion keep the browser's own scrolling. */
export function smoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const current = (lenis = new Lenis({ lerp: 0.13, autoRaf: true, anchors: { duration: 1.1 }, stopInertiaOnNavigate: true }))
  return () => {
    current.destroy()
    lenis = undefined
  }
}

export function glideTo(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { duration: 1.1 })
  else target.scrollIntoView()
}
