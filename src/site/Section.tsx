import type { ReactNode } from 'react'
import { cn } from '../glass/util'

export function Section({ id, label, className, children }: { id?: string; label?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={label} className="px-5 sm:px-8 lg:px-12">
      <div className={cn('mx-auto max-w-[1400px]', className)}>{children}</div>
    </section>
  )
}

/** A title and a line of text on the left. `action` sits across from them. */
export function Heading({ id, title, action, children }: { id?: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Section id={id} className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pt-20 pb-8 sm:pt-28 sm:pb-10">
      <div>
        <h2 className="text-[clamp(1.875rem,3vw,2.625rem)] leading-tight font-medium tracking-[-0.045em]">{title}</h2>
        <p className="mt-2 max-w-[56ch] text-[17px] text-muted">{children}</p>
      </div>
      {action}
    </Section>
  )
}

/** Three tiles side by side on a desktop, two on a tablet, one on a phone. */
export function Tiles({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Section label={label} className="grid auto-rows-[minmax(340px,auto)] gap-4 sm:grid-flow-dense sm:grid-cols-2 lg:gap-6 xl:grid-flow-row xl:grid-cols-3">
      {children}
    </Section>
  )
}
