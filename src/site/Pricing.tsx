import type { ReactNode } from 'react'
import { GlassButton } from '../glass/Button'
import { GlassSurface } from '../glass/glass'
import { iconNames } from '../glass/icons'
import { useBuy } from './buy'
import { free, prices, pro } from './catalog'
import { say, Say } from './numbers'
import { Heading, Section } from './Section'

function Plan({ name, price, children, action }: { name: string; price: number; children: ReactNode; action: ReactNode }) {
  return (
    <GlassSurface role="group" aria-label={name} className="flex flex-col items-start overflow-hidden rounded-[28px] bg-tile p-8 pb-10">
      <h3 className="text-lg font-medium tracking-[-0.02em]">{name}</h3>
      <p className="mt-10 text-[clamp(4.5rem,8.5vw,7rem)] leading-none font-medium tracking-[-0.07em]">${price}</p>
      <p className="mt-7 mb-12 max-w-[34ch] text-muted">{children}</p>
      <div className="mt-auto">{action}</div>
    </GlassSurface>
  )
}

export function Pricing() {
  const { buy, busy, note } = useBuy()
  // How many single components cost as much as everything together.
  const even = Math.ceil(prices.all / prices.one)

  return (
    <>
      <Heading id="pricing" title="Pay once">
        No subscription. What you buy is yours to keep.
      </Heading>
      <Section label="Prices" className="grid gap-3 pb-6 lg:grid-cols-3">
        <Plan name="Free" price={0} action={<GlassButton href="#free">See all {say(free.length)}</GlassButton>}>
          {Say(free.length)} components for forms and feedback, with their source.
        </Plan>
        <Plan name="One from Pro" price={prices.one} action={<GlassButton href="#pro">Choose one</GlassButton>}>
          Any one of the {say(pro.length)} components, or the icon set, with its source.
        </Plan>
        <Plan
          name="All of Pro"
          price={prices.all}
          action={
            <GlassButton disabled={busy} onClick={() => buy('all')}>
              <span aria-live="polite">{note || 'Buy everything'}</span>
            </GlassButton>
          }
        >
          All {say(pro.length)} components and all {say(iconNames.length)} icons, for less than the price of {say(even)}.
        </Plan>
      </Section>
    </>
  )
}
