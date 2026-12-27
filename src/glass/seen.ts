/** How close to the screen something has to be to keep its drawings in memory. */
export const nearby = '75% 0px'

/** Tells when an element comes on screen and when it leaves. Returns a way to stop. */
export function whenSeen(element: Element, onChange: (seen: boolean) => void, margin = '0px') {
  // On a busy page several changes can arrive at once. Only the last one still counts.
  const observer = new IntersectionObserver((entries) => onChange(entries.at(-1)!.isIntersecting), { rootMargin: margin })
  observer.observe(element)
  return () => observer.disconnect()
}
