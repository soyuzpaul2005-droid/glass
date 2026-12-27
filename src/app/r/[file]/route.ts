import { index, itemFor } from '@/server/registry'
import { siteUrl } from '@/server/site'
import { free } from '@/site/catalog'

// What `npx shadcn add` downloads. The files are written once, during the build.
export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => ['registry', ...free.map(({ id }) => id)].map((name) => ({ file: `${name}.json` }))

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = (await params).file.replace(/\.json$/, '')
  return Response.json(name === 'registry' ? index(siteUrl) : await itemFor(name), { headers: { 'Access-Control-Allow-Origin': '*' } })
}
