'use client'

import type { ReactNode } from 'react'
import { GlassSurface } from '../glass/glass'
import { cn } from '../glass/util'
import { useBuy } from './buy'
import { free, nameOf, prices, type FreeId, type ProId } from './catalog'
import { useCopy } from './copy'
import { Pill } from './Pill'
import { Reveal } from './Reveal'

function CopyCommand({ id }: { id: FreeId }) {
  const { copied, copy } = useCopy()
  return (
    <Pill aria-label={copied ? undefined : `Copy the install command for ${nameOf(id)}`} onClick={() => copy(`npx shadcn@latest add ${window.location.origin}/r/${id}.json`)}>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </Pill>
  )
}

export function BuyOne({ id }: { id: ProId }) {
  const { buy, busy, note } = useBuy()
  return (
    <div className="flex items-center gap-3.5">
      <span aria-live="polite" className="text-[15px] text-muted tabular-nums">
        {note || `$${prices.one}`}
      </span>
      <Pill aria-label={`Get ${nameOf(id)} for $${prices.one}`} disabled={busy} onClick={() => buy(id)}>
        Get
      </Pill>
    </div>
  )
}

const isFree = (id: string): id is FreeId => free.some((item) => item.id === id)

/** One component on its own tile, with its name and how to get it. */
export function Cell({ id, className, stage, children }: { id: FreeId | ProId; className?: string; stage?: string; children: ReactNode }) {
  return (
    <article id={id} aria-label={nameOf(id)} className={cn('min-w-0 scroll-mt-4', className)}>
      <Reveal className="size-full">
        <GlassSurface className="flex size-full flex-col overflow-hidden bg-tile">
          <div className={cn('relative z-10 flex flex-1 justify-center [:where(&)]:items-center [:where(&)]:px-6 [:where(&)]:pt-10 [:where(&)]:pb-5', stage)}>{children}</div>
          <div className="flex items-center justify-between gap-4 px-6 pt-2 pb-6">
            <h3 className="font-medium tracking-[-0.015em]">{nameOf(id)}</h3>
            {isFree(id) ? <CopyCommand id={id} /> : <BuyOne id={id} />}
          </div>
        </GlassSurface>
      </Reveal>
    </article>
  )
}
