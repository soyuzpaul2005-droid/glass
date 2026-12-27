import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { free, pro, type FreeId } from '@/site/catalog'
import { examples } from './examples'

const library = path.join(process.cwd(), 'src/glass')

/** The two colours the components use. Installing adds them to the project's theme. */
export const theme = { 'color-ink': '#0a0a0a', 'color-muted': '#595959' }

export type Entry = {
  id: string
  name: string
  tier: 'free' | 'pro'
  /** What it is called in code, such as GlassButton. */
  component: string
  description: string
}

const fileOf = (id: string) => `${id[0].toUpperCase()}${id.slice(1)}.tsx`

/** Names come from the catalogue, descriptions from the comment above each component. */
async function describe(id: string, name: string, tier: Entry['tier']): Promise<Entry> {
  const source = await readFile(path.join(library, tier === 'pro' ? 'pro' : '', fileOf(id)), 'utf8')
  const found = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export function (Glass\w+)/.exec(source)
  if (!found) throw new Error(`${fileOf(id)} needs a comment above its component`)
  return { id, name, tier, component: found[2], description: found[1].replace(/\s*\n\s*\*\s?/g, ' ').trim() }
}

export const entries = await Promise.all([...free.map(({ id, name }) => describe(id, name, 'free')), ...pro.map(({ id, name }) => describe(id, name, 'pro'))])

/** A file and everything it imports from the library, itself first. */
async function withImports(first: string) {
  const files = new Map<string, string>()
  const waiting = [first]
  for (let file = waiting.pop(); file; file = waiting.pop()) {
    if (files.has(file)) continue
    const source = (await readFile(path.join(library, file), 'utf8')).replaceAll('\r\n', '\n')
    files.set(file, source)
    for (const [, name] of source.matchAll(/(?:from |import\()'\.\/([\w-]+)'/g)) waiting.push(await resolve(name))
  }
  return files
}

async function resolve(name: string) {
  for (const file of [`${name}.ts`, `${name}.tsx`]) {
    try {
      await readFile(path.join(library, file))
      return file
    } catch {}
  }
  throw new Error(`The library has no file for "${name}"`)
}

const isFree = (id: string): id is FreeId => free.some((item) => item.id === id)

/** One free component in the format the shadcn command line reads. Undefined for anything that isn't free. */
export async function itemFor(id: string) {
  if (!isFree(id)) return
  const { name, description } = entries.find((entry) => entry.id === id)!
  const files = await withImports(fileOf(id))
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: id,
    type: 'registry:component',
    title: name,
    description,
    files: [...files].map(([file, content]) => ({ path: `glass/${file}`, type: 'registry:component', target: `components/glass/${file}`, content })),
    cssVars: { theme },
    docs: `Glass looks best on a light grey page, such as #e4e4e4.\n\n${examples[id]}`,
  }
}

/** The list of everything that can be installed. */
export function index(site: string) {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'glass',
    homepage: site,
    items: entries.filter(({ tier }) => tier === 'free').map(({ id, name, description }) => ({ name: id, type: 'registry:component', title: name, description })),
  }
}

/** The source of a component on its own, without the engine it needs. */
export const sourceOf = async (id: FreeId) => (await readFile(path.join(library, fileOf(id)), 'utf8')).replaceAll('\r\n', '\n')
