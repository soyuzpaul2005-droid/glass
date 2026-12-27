import Image from 'next/image'
import { Fragment } from 'react'
import { free, nameOf, pro, type FreeId, type ProId } from './catalog'
import { Section } from './Section'
import { SiteLink } from './SiteLink'

const toComponent = (id: FreeId | ProId) => ({ name: nameOf(id), href: `/#${id}` })

const columns = [
  {
    title: 'Product',
    links: [
      { name: 'Free components', href: '/#free' },
      { name: 'Pro components', href: '/#pro' },
      { name: 'Icons', href: '/icons' },
      { name: 'Pricing', href: '/pricing' },
      { name: 'MCP server', href: '/mcp' },
    ],
  },
  { title: 'Free', links: free.slice(0, 4).map(({ id }) => toComponent(id)) },
  { title: 'Pro', links: (['command', 'calendar', 'table', 'chart'] satisfies (typeof pro)[number]['id'][]).map(toComponent) },
]

const makers = [
  { name: 'Souradeep', picture: '/souradeep.webp', href: 'https://github.com/pradhan-not-found' },
  { name: 'Soyuz', picture: '/soyuz.webp', href: 'https://github.com/soyuzpaul2005-droid' },
]

export function Footer() {
  return (
    <footer>
      <Section className="pt-20 pb-8 sm:pt-28">
        <div className="border-t border-line pt-12 sm:pt-14">
          <div className="flex flex-wrap justify-between gap-x-16 gap-y-10">
            <div>
              <SiteLink href="/" className="rounded-md text-2xl font-medium tracking-[-0.045em]">
                Glass
              </SiteLink>
              <p className="mt-2 max-w-[30ch] text-[15px] text-muted">React components and icons made of glass.</p>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-9 sm:grid-cols-3 lg:gap-x-20">
              {columns.map(({ title, links }) => (
                <div key={title}>
                  <h2 className="text-[15px] font-medium tracking-[-0.01em]">{title}</h2>
                  <ul className="mt-3.5 grid gap-2.5 text-[15px] text-muted">
                    {links.map(({ name, href }) => (
                      <li key={name}>
                        <SiteLink href={href} className="rounded-sm transition-colors duration-200 hover:text-ink">
                          {name}
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 text-sm text-muted">
            <p>© {new Date().getFullYear()} Glass</p>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
              Made by
              {makers.map(({ name, picture, href }, i) => (
                <Fragment key={name}>
                  {i > 0 && 'and'}
                  <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full font-medium text-ink underline-offset-4 hover:underline">
                    <Image src={picture} alt="" width={28} height={28} className="size-7 rounded-full bg-white object-cover ring-1 ring-black/15" />
                    {name}
                  </a>
                </Fragment>
              ))}
            </p>
          </div>
        </div>
      </Section>
    </footer>
  )
}
