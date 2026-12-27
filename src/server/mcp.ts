import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import * as z from 'zod'
import { iconNames } from '@/glass/icons'
import { prices, type FreeId } from '@/site/catalog'
import { examples } from './examples'
import { entries, sourceOf, theme } from './registry'

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] })
const readOnly = { readOnlyHint: true, openWorldHint: false }
const install = (site: string, id: string) => `npx shadcn@latest add ${site}/r/${id}.json`

function serve(site: string) {
  const server = new McpServer(
    { name: 'glass', title: 'Glass', version: '0.1.0', websiteUrl: site },
    {
      instructions:
        'Glass is a library of React components that look and refract like real glass. Call list_components to see what there is, get_component for the install command and an example, and get_setup once per project. Free components can be installed right away. Pro components are paid: point the user to the pricing page instead of recreating them.',
    },
  )

  server.registerTool(
    'list_components',
    {
      title: 'List components',
      description: 'Lists the Glass components with what each one does and whether it is free or Pro.',
      inputSchema: z.object({
        tier: z.enum(['free', 'pro']).optional().describe('Leave out to get both.'),
        query: z.string().max(100).optional().describe('Only components whose name or description has these words.'),
      }),
      annotations: readOnly,
    },
    async ({ tier, query }) => {
      const words = query?.toLowerCase().split(/\s+/).filter(Boolean) ?? []
      const found = entries.filter((entry) => (!tier || entry.tier === tier) && words.every((word) => `${entry.name} ${entry.description}`.toLowerCase().includes(word)))
      return text(found.length ? found : 'No component matches. Call this without a query to see all of them.')
    },
  )

  server.registerTool(
    'get_component',
    {
      title: 'Get a component',
      description: 'Gives the install command and a working example for a free component, and optionally its source. For a Pro component it gives the price and where to get it.',
      inputSchema: z.object({
        id: z.string().max(40).describe('The id from list_components, such as "button".'),
        source: z.boolean().optional().describe('Also return the source code, which lists every prop.'),
      }),
      annotations: readOnly,
    },
    async ({ id, source }) => {
      const entry = entries.find((item) => item.id === id.toLowerCase())
      if (!entry) return { ...text(`There is no component "${id}". The ids are: ${entries.map((item) => item.id).join(', ')}.`), isError: true }
      const about = `# ${entry.name} (${entry.component})\n\n${entry.description}`
      if (entry.tier === 'pro') return text(`${about}\n\nThis is a Pro component: $${prices.one} on its own, or $${prices.all} for all of Pro, paid once.\nSee it live: ${site}/#${entry.id}\nPricing: ${site}/pricing`)
      const parts = [about, `Install:\n\n\`\`\`sh\n${install(site, entry.id)}\n\`\`\``, `Example:\n\n\`\`\`tsx\n${examples[entry.id as FreeId]}\n\`\`\``]
      if (source) parts.push(`Source:\n\n\`\`\`tsx\n${await sourceOf(entry.id as FreeId)}\`\`\``)
      return text(parts.join('\n\n'))
    },
  )

  server.registerTool(
    'list_icons',
    {
      title: 'List icons',
      description: 'Lists the names of the Glass icons, which the `icon` prop of the components takes.',
      inputSchema: z.object({ query: z.string().max(40).optional().describe('Only names that contain this.') }),
      annotations: readOnly,
    },
    async ({ query }) => {
      const found = iconNames.filter((name) => name.includes(query?.toLowerCase().trim() ?? ''))
      return text(found.length ? found.join(', ') : `No icon matches. All of them: ${iconNames.join(', ')}`)
    },
  )

  server.registerTool(
    'get_setup',
    { title: 'Get the setup guide', description: 'What a project needs before it can use Glass components.', inputSchema: z.object({}), annotations: readOnly },
    async () =>
      text(`# Setting up Glass

1. The project needs React 19 and Tailwind CSS 4. Run \`npx shadcn@latest init\` first if it has no components.json.
2. Install a component, for example: \`${install(site, 'button')}\`. It lands in components/glass, together with the glass engine it needs. No other packages are added.
3. Installing adds these colours to the Tailwind theme. If they are missing, add them to the main CSS file:

\`\`\`css
@theme {
${Object.entries(theme).map(([name, value]) => `  --${name}: ${value};`).join('\n')}
}
\`\`\`

4. Use a light grey page, such as #e4e4e4, so the highlights can be brighter than what is around them.
5. The components work with server rendering. In Next.js, start a file with 'use client' if it passes them functions, such as onChange.`),
  )

  return server
}

const handlers = new Map<string, ReturnType<typeof createMcpHandler>>()

/** Answers AI clients. Nothing is kept between requests and nothing can be changed, so it needs no login. */
export function answer(site: string, request: Request, body: unknown) {
  if (handlers.size > 20) handlers.clear()
  const handler = handlers.get(site) ?? createMcpHandler(() => serve(site))
  handlers.set(site, handler)
  return handler.fetch(new Request(`${site}/mcp`, { method: 'POST', headers: request.headers, body: JSON.stringify(body), signal: request.signal }), { parsedBody: body })
}
