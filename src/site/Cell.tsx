import { useEffect, useState, type ReactNode } from 'react'
import { GlassSurface } from '../glass/glass'
import { cn } from '../glass/util'
import { useBuy } from './buy'
import { free, nameOf, prices, type FreeId, type ProId } from './catalog'

const action = 'relative -mr-2 rounded-md px-2 py-2 text-[15px] text-muted transition-colors hover:text-ink disabled:opacity-60'

function CopyCommand({ id }: { id: FreeId }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    const command = `npx shadcn@latest add ${window.location.origin}/r/${id}.json`
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      window.prompt('Copy this command:', command)
    }
  }

  return (
    <button type="button" className={action} aria-label={copied ? undefined : `Copy command for ${nameOf(id)}`} onClick={copy}>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy command'}</span>
    </button>
  )
}

export function BuyOne({ id }: { id: ProId }) {
  const { buy, busy, note } = useBuy()
  return (
    <button type="button" className={action} aria-label={note ? undefined : `Buy for $${prices.one}: ${nameOf(id)}`} disabled={busy} onClick={() => buy(id)}>
      <span aria-live="polite">{note || `Buy for $${prices.one}`}</span>
    </button>
  )
}

const isFree = (id: string): id is FreeId => free.some((item) => item.id === id)

/** One component on its own tile, with its name and how to get it. */
export function Cell({ id, className, stage, children }: { id: FreeId | ProId; className?: string; stage?: string; children: ReactNode }) {
  return (
    <article id={id} aria-label={nameOf(id)} className={cn('min-w-0 scroll-mt-4', className)}>
      <GlassSurface className="flex size-full flex-col overflow-hidden rounded-[28px] bg-tile">
        <div className={cn('relative z-10 flex flex-1 justify-center [:where(&)]:items-center [:where(&)]:px-6 [:where(&)]:pt-10 [:where(&)]:pb-5', stage)}>{children}</div>
        <div className="flex items-center justify-between gap-4 px-6 pb-3.5">
          <h3 className="font-medium tracking-[-0.015em]">{nameOf(id)}</h3>
          {isFree(id) ? <CopyCommand id={id} /> : <BuyOne id={id} />}
        </div>
      </GlassSurface>
    </article>
  )
}
