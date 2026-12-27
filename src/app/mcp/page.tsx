import type { Metadata } from 'next'
import { siteUrl } from '@/server/site'
import { Connect } from '@/site/Connect'
import { Section } from '@/site/Section'
import { Sheet } from '@/site/Sheet'

export const metadata: Metadata = {
  title: 'MCP server',
  description: 'Connect Claude, Cursor, VS Code or Codex to Glass, and let your AI assistant find and install glass components for React.',
}

const prompts = ['Add a glass button to my sign-up form.', 'Replace the volume slider with the one from Glass.', 'Which Glass components would suit a settings page?']

const tools = [
  { name: 'list_components', about: 'Finds components by name or by what they do.' },
  { name: 'get_component', about: 'Gives the install command, an example and the source.' },
  { name: 'list_icons', about: 'Finds the right name for an icon.' },
  { name: 'get_setup', about: 'Explains what a project needs first.' },
]

/** How to connect an AI assistant to the library. */
export default function McpPage() {
  return (
    <>
      <Section className="pt-10 pb-8 sm:pt-14 sm:pb-10">
        <h1 className="text-[clamp(1.875rem,3vw,2.625rem)] leading-tight font-medium tracking-[-0.045em]">MCP server</h1>
        <p className="mt-2 max-w-[60ch] text-[17px] text-muted">Connect your AI assistant to Glass. It can then find the right component, install it and use it correctly, without leaving your editor.</p>
      </Section>
      <Section label="Connect" className="grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:gap-7">
        <Sheet className="min-w-0">
          <div className="relative min-w-0 p-6 sm:p-9">
            <h2 className="mb-6 text-lg font-medium tracking-[-0.02em]">Connect</h2>
            <Connect site={siteUrl} />
          </div>
        </Sheet>
        <Sheet dark>
          <div className="relative flex h-full flex-col p-6 sm:p-9">
            <h2 className="text-lg font-medium tracking-[-0.02em]">Then just ask</h2>
            <ul className="mt-6 grid gap-3">
              {prompts.map((prompt) => (
                <li key={prompt} className="rounded-2xl bg-white/10 px-5 py-4 text-[15px]">
                  {prompt}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-8 text-[15px] text-white/65">It only reads the library. No account or key is needed, and it never sees your code.</p>
          </div>
        </Sheet>
      </Section>
      <Section label="Tools" className="pt-14">
        <h2 className="text-lg font-medium tracking-[-0.02em]">What it can do</h2>
        <dl className="mt-5 grid gap-x-7 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map(({ name, about }) => (
            <div key={name} className="border-t border-line pt-4">
              <dt className="font-mono text-[13px]">{name}</dt>
              <dd className="mt-1.5 text-[15px] text-muted">{about}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  )
}
