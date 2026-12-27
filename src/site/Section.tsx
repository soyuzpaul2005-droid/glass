import type { ReactNode } from 'react'
import { cn } from '../glass/util'

export function Section({ id, label, className, children }: { id?: string; label?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={label} className="scroll-mt-4 px-3 sm:px-6">
      <div className={cn('mx-auto max-w-[1400px]', className)}>{children}</div>
    </section>
  )
}

export function Heading({ id, title, children }: { id?: string; title: ReactNode; children: ReactNode }) {
  return (
    <Section id={id} className="px-2 pt-32 pb-16 text-center sm:pt-44 sm:pb-20">
      <h2 className="text-[clamp(2.25rem,5.4vw,4.5rem)] leading-none font-medium tracking-[-0.055em]">{title}</h2>
      <p className="mx-auto mt-5 max-w-[46ch] text-lg text-balance text-muted">{children}</p>
    </Section>
  )
}

/** Four tiles side by side on a desktop, two on a tablet, one on a phone. */
export function Tiles({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Section label={label} className="grid auto-rows-[minmax(300px,auto)] gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {children}
    </Section>
  )
}
