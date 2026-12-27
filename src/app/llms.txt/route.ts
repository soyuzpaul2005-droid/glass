import { entries } from '@/server/registry'
import { siteUrl } from '@/server/site'

export const dynamic = 'force-static'

const list = (tier: 'free' | 'pro') => entries.filter((entry) => entry.tier === tier).map(({ id, name, description }) => `- [${name}](${siteUrl}/#${id}): ${description}`)

/** The site in plain text, for AI crawlers. */
export const GET = () =>
  new Response(
    `# Glass

> React components and icons that look and refract like real glass.

Install a free component with \`npx shadcn@latest add ${siteUrl}/r/button.json\`. AI clients can connect to the MCP server at ${siteUrl}/mcp.

## Free components

${list('free').join('\n')}

## Pro components

${list('pro').join('\n')}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  )
