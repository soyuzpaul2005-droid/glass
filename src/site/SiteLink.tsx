'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'

/** A link that changes the page without loading it anew. Within a page it stays a plain link, so the smooth scrolling can glide there. */
export function SiteLink({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  const [path, section] = href.split('#')
  const here = usePathname()
  return section !== undefined && (!path || path === here) ? <a href={`#${section}`} {...props} /> : <Link href={href} {...props} />
}
