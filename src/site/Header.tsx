import { useGlass } from '../glass/glass'
import { cn } from '../glass/util'
import { Pill } from './Pill'

const links = [
  { name: 'Components', href: '/#free' },
  { name: 'Icons', href: '/icons' },
  { name: 'Pricing', href: '/pricing' },
] as const

/** A bar of glass that stays at the top. */
export function Header({ page }: { page: 'home' | 'icons' | 'pricing' }) {
  const canvas = useGlass({
    bleed: 40,
    frame: ({ width, height }) => ({ shapes: [{ x: width / 2, y: height / 2, width, height, bevel: 18, rise: 15 }], material: { gap: 12 } }),
  })
  return (
    <header className="sticky top-3 z-40 my-3 px-5 sm:px-8 lg:px-12">
      {/* The page slips under the bar instead of showing above it. */}
      <div aria-hidden className="absolute inset-x-0 -top-3 h-11 bg-ground" />
      <div data-glass className="relative mx-auto h-16 max-w-[1400px]">
        {canvas}
        <div className="relative flex h-full items-center justify-between gap-4 pr-5 pl-6 sm:pr-3.5">
          <a href={page === 'home' ? '#top' : '/'} className="rounded-md text-xl font-medium tracking-[-0.04em]">
            Glass
          </a>
          <nav aria-label="Main" className="flex items-center gap-4 text-[15px] sm:gap-7">
            {links.map(({ name, href }) => {
              const here = href === `/${page}`
              return (
                <a key={name} href={href} aria-current={here ? 'page' : undefined} className={cn('rounded-md transition-colors duration-200 hover:text-ink', here ? 'text-ink' : 'text-muted')}>
                  {name}
                </a>
              )
            })}
            <Pill href="/pricing" tone="black" className="h-10 px-5 max-sm:hidden">
              Get Pro
            </Pill>
          </nav>
        </div>
      </div>
    </header>
  )
}
