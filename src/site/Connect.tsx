'use client'

import { useSyncExternalStore } from 'react'
import { GlassTabs } from '../glass/Tabs'
import { useCopy } from './copy'
import { Logo, type LogoName } from './Logo'
import { Pill } from './Pill'

const json = (value: unknown) => JSON.stringify(value, null, 2)

const clients = (url: string): { name: string; logo: LogoName; where: string; code: string }[] => [
  { name: 'Claude Code', logo: 'claude', where: 'Run this in your terminal.', code: `claude mcp add --transport http glass ${url}` },
  { name: 'Cursor', logo: 'cursor', where: 'Add this to .cursor/mcp.json in your project.', code: json({ mcpServers: { glass: { url } } }) },
  { name: 'VS Code', logo: 'vscode', where: 'Add this to .vscode/mcp.json in your project.', code: json({ servers: { glass: { type: 'http', url } } }) },
  { name: 'Codex', logo: 'codex', where: 'Run this in your terminal.', code: `codex mcp add glass --url ${url}` },
]

function Snippet({ name, where, code }: { name: string; where: string; code: string }) {
  const { copied, copy } = useCopy()
  return (
    <div className="mt-3 text-left">
      <p className="text-[15px] text-muted">
        <span className="font-medium text-ink sm:hidden">{name}. </span>
        {where}
      </p>
      <pre tabIndex={0} className="mt-3 min-h-44 overflow-x-auto rounded-2xl bg-black/6 p-5 font-mono text-[13px] leading-relaxed whitespace-pre">
        <code>{code}</code>
      </pre>
      <Pill size="large" tone="black" className="mt-5" onClick={() => copy(code)}>
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </Pill>
    </div>
  )
}

const never = () => () => {}

/** How to add the MCP server to each AI client. `site` is only used until the browser knows better. */
export function Connect({ site }: { site: string }) {
  const url = `${useSyncExternalStore(never, () => window.location.origin, () => site)}/mcp`
  return (
    <GlassTabs
      label="Your AI client"
      tabs={clients(url).map(({ name, logo, where, code }) => ({ name, icon: <Logo name={logo} />, content: <Snippet key={name} name={name} where={where} code={code} /> }))}
      // On a phone there is only room for the logos, and the name moves below them.
      className="[&>[role=tabpanel]]:w-full max-sm:[&>[role=tablist]]:w-full max-sm:[&_[role=tab]]:text-[0px] max-sm:[&_[role=tab]>span]:gap-0 max-sm:[&_svg]:size-[22px]"
    />
  )
}
