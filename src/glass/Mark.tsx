import { cn } from './util'

const marks = {
  cross: 'M4.5 4.5l7 7M11.5 4.5l-7 7',
  plus: 'M8 3v10M3 8h10',
  left: 'M9.8 3.5 5.3 8l4.5 4.5',
  right: 'M6.2 3.5 10.7 8l-4.5 4.5',
  down: 'M8 3v10M4 9l4 4 4-4',
  check: 'M3.5 8.5l3 3 6-7',
  open: 'M5 6l3-3 3 3M5 10l3 3 3-3',
}

/** Small thin signs for controls: arrows, crosses and the like. */
export function Mark({ name, className }: { name: keyof typeof marks; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn('shrink-0 [:where(&)]:size-4', className)}>
      <path d={marks[name]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
