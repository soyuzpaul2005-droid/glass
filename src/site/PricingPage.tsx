import type { ReactNode } from 'react'
import { iconNames } from '../glass/icons'
import { Mark } from '../glass/Mark'
import { cn } from '../glass/util'
import { useBuy } from './buy'
import { free, prices, pro } from './catalog'
import { Pill } from './Pill'
import { Reveal } from './Reveal'
import { Footer } from './Footer'
import { Header } from './Header'
import { Section } from './Section'
import { Sheet } from './Sheet'

type PlanProps = { name: string; price: number; terms: string; about: string; includes: string[]; dark?: boolean; badge?: string; action: ReactNode }

/** A sheet of glass with everything about one plan on it. */
function Plan({ name, price, terms, about, includes, dark = false, badge, action }: PlanProps) {
  const soft = dark ? 'text-white/65' : 'text-muted'
  return (
    <Reveal className="h-full">
      <Sheet dark={dark} role="group" aria-label={name} className="h-full">
        <div className="relative flex h-full flex-col p-8 sm:p-9">
          <div className="flex h-7 items-center justify-between gap-4">
            <h2 className="text-lg font-medium tracking-[-0.02em]">{name}</h2>
            {badge && <span className="rounded-full bg-white/12 px-3 py-1 text-[13px] font-medium">{badge}</span>}
          </div>
          <p className={cn('mt-1.5 text-[15px]', soft)}>{about}</p>
          <p className="mt-8 flex items-baseline gap-2.5">
            <span className="text-[64px] leading-none font-medium tracking-[-0.06em] tabular-nums">${price}</span>
            <span className={cn('text-[15px]', soft)}>{terms}</span>
          </p>
          <ul className={cn('mt-8 mb-9 grid gap-3.5 border-t pt-7 text-[15px]', dark ? 'border-white/15' : 'border-black/10')}>
            {includes.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <Mark name="check" className={soft} />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto">{action}</div>
        </div>
      </Sheet>
    </Reveal>
  )
}

export function PricingPage() {
  const { buy, busy, note } = useBuy()
  // Every Pro component and the icon set, bought one by one.
  const apart = (pro.length + 1) * prices.one
  return (
    <>
      <Header page="pricing" />
      <main>
        <Section className="pt-10 pb-8 sm:pt-14 sm:pb-10">
          <h1 className="text-[clamp(1.875rem,3vw,2.625rem)] leading-tight font-medium tracking-[-0.045em]">Pricing</h1>
          <p className="mt-2 text-[17px] text-muted">Pay once and keep the source code. No subscription.</p>
        </Section>
        <Section label="Plans" className="grid gap-5 lg:grid-cols-3 lg:gap-7">
          <Plan
            name="Free"
            about="The essentials for any interface."
            price={0}
            terms="no account needed"
            includes={[`${free.length} components`, 'Full source code', 'React and Tailwind']}
            action={
              <Pill size="large" tone="clear" href="/#free" className="w-full">
                Browse free components
              </Pill>
            }
          />
          <Plan
            name="Single"
            about="Just the one you need."
            price={prices.one}
            terms="one-time payment"
            includes={['Any one Pro component', 'Or the full icon set', 'Full source code']}
            action={
              <Pill size="large" tone="clear" href="/#pro" className="w-full">
                Choose a component
              </Pill>
            }
          />
          <Plan
            name="All of Pro"
            about="The complete collection."
            price={prices.all}
            terms="one-time payment"
            dark
            badge={`Save $${apart - prices.all}`}
            includes={[`All ${pro.length} Pro components`, `All ${iconNames.length} icons`, 'Full source code', `$${apart} if bought one by one`]}
            action={
              <Pill size="large" tone="clear" className="w-full text-ink" disabled={busy} onClick={() => buy('all')}>
                <span aria-live="polite">{note || 'Get all of Pro'}</span>
              </Pill>
            }
          />
        </Section>
        <Section className="pt-8 text-sm text-muted">Prices in US dollars.</Section>
      </main>
      <Footer />
    </>
  )
}
