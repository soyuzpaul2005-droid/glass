import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The MCP server reads the source of the components while it runs, so it has to be deployed with it.
  outputFileTracingIncludes: { '/api/mcp': ['./src/glass/**/*'] },
}

export default config
