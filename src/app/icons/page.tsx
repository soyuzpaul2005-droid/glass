import type { Metadata } from 'next'
import { iconNames } from '@/glass/icons'
import { IconBrowser } from '@/site/IconBrowser'
import { prices } from '@/site/catalog'

export const metadata: Metadata = {
  title: 'Icons',
  description: `${iconNames.length} icons for React, drawn as one set and cast in real glass that bends the ink behind it. $${prices.one} for the whole set, paid once.`,
}

/** Every icon. On a desktop the whole set fits on one screen. */
export default function IconsPage() {
  return (
    <div className="px-5 pb-8 sm:px-8 lg:flex lg:min-h-[calc(100svh-var(--header))] lg:px-12">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col">
        <div className="py-7 [@media(max-height:800px)]:pt-3 [@media(max-height:800px)]:pb-5">
          <h1 className="text-[clamp(1.875rem,3vw,2.625rem)] leading-tight font-medium tracking-[-0.045em]">Icons</h1>
          <p className="mt-1 text-[17px] text-muted">{iconNames.length} icons cast in glass.</p>
        </div>
        <IconBrowser />
      </div>
    </div>
  )
}
