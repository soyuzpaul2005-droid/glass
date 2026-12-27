import { free, prices } from '@/site/catalog'

/** Where the site lives, without a slash at the end. Set SITE_URL when building and running it in public. Vercel says it by itself. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const publicUrl = (process.env.SITE_URL || (vercel && `https://${vercel}`))?.replace(/\/+$/, '')

export const siteUrl = publicUrl ?? `http://localhost:${process.env.PORT ?? 3000}`

/** The public address, or else wherever the request went. */
export function siteOf(request: Request) {
  if (publicUrl) return publicUrl
  const url = new URL(request.url)
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0] ?? url.protocol.slice(0, -1)
  return `${protocol}://${request.headers.get('host') ?? url.host}`
}

/** Every page, for the sitemap. */
export const pages = ['', '/icons', '/pricing', '/mcp']

export const about = `React components and icons made of real glass. They refract whatever is behind them. ${free.length} components are free, Pro starts at $${prices.one}.`
