import { useEffect, useRef, type RefObject } from 'react'

/** Calls back on Escape, and when something outside the host is pressed, for as long as it is open. */
export function useDismiss(host: RefObject<Element | null>, open: boolean, onDismiss: (byKey: boolean) => void) {
  const latest = useRef(onDismiss)
  useEffect(() => void (latest.current = onDismiss))
  useEffect(() => {
    if (!open) return
    const press = (event: PointerEvent) => !host.current?.contains(event.target as Node) && latest.current(false)
    const key = (event: KeyboardEvent) => event.key === 'Escape' && latest.current(true)
    document.addEventListener('pointerdown', press)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', press)
      document.removeEventListener('keydown', key)
    }
  }, [host, open])
}
