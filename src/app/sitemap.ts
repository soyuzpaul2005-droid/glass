import type { MetadataRoute } from 'next'
import { pages, siteUrl } from '@/server/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({ url: `${siteUrl}${path || '/'}` }))
}
