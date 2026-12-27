'use client'

import { GlassButton, type GlassButtonProps } from '../glass/Button'
import { cn } from '../glass/util'
import { SiteLink } from './SiteLink'

export type PillProps = GlassButtonProps & { size?: 'small' | 'large' }

/** Our own glass button, in the two sizes this site uses. */
export function Pill({ size = 'small', tone = 'smoke', className, ...props }: PillProps) {
  const shared = { tone, className: cn(size === 'large' ? 'h-12 px-7' : 'h-9 px-4.5 text-sm', className) }
  return props.href === undefined ? <GlassButton {...props} {...shared} /> : <GlassButton as={SiteLink} {...props} {...shared} />
}
