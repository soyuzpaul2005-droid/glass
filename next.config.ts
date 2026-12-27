import type { NextConfig } from 'next'

/** People open /mcp to read about it and AI clients connect to the same address. Only AI clients send these headers. */
const fromAiClients = [
  { key: 'content-type' },
  { key: 'accept', value: '(?!.*text/html).*text/event-stream.*' },
  { key: 'mcp-protocol-version' },
  // A web page that is about to connect asks for permission first.
  { key: 'access-control-request-method' },
]

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Cloudflare only knows the public address while building, so the build keeps it.
  env: process.env.SITE_URL ? { SITE_URL: process.env.SITE_URL } : {},
  // Lets code import a file as text, by adding ?raw to its name.
  turbopack: { rules: { '*': { condition: { query: '?raw' }, type: 'text' } } },
  rewrites: async () => ({
    beforeFiles: fromAiClients.map((header) => ({ source: '/mcp', has: [{ type: 'header' as const, ...header }], destination: '/api/mcp' })),
  }),
}

export default config
