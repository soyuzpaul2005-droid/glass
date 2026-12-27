import { appendFile, mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { getCloudflareContext } from '@opennextjs/cloudflare'

/** The part of Cloudflare's database, D1, that is used here. */
type Statement = { bind(...values: string[]): Statement }
type Database = { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown> }

declare global {
  interface CloudflareEnv {
    DB?: Database
  }
}

/** The database in wrangler.jsonc. Only there when the site runs on Cloudflare. */
function database() {
  try {
    return getCloudflareContext().env.DB
  } catch {
    return undefined
  }
}

/** Saves an email address once: in the database on Cloudflare, which has no disk, and in a file anywhere else. */
export async function saveSignup(email: string) {
  const at = new Date().toISOString()
  const db = database()
  if (!db) return saveToFile(email, at)
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS signups (email TEXT PRIMARY KEY, at TEXT NOT NULL)'),
    db.prepare('INSERT OR IGNORE INTO signups (email, at) VALUES (?, ?)').bind(email, at),
  ])
}

const folder = process.env.DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), 'data')
const file = path.join(/* turbopackIgnore: true */ folder, 'signups.jsonl')

/** Emails already in the file, so signing up twice doesn't store a second line. */
let known: Promise<Set<string>> | undefined

async function readSaved() {
  try {
    const saved = await readFile(file, 'utf8')
    return new Set<string>(saved.split('\n').filter(Boolean).map((line) => JSON.parse(line).email))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    return new Set<string>()
  }
}

async function saveToFile(email: string, at: string) {
  known ??= readSaved()
  try {
    const emails = await known
    if (emails.has(email)) return
    emails.add(email)
    await mkdir(folder, { recursive: true })
    await appendFile(file, JSON.stringify({ email, at }) + '\n')
  } catch (error) {
    // Read the file again next time, as this email may not be in it.
    known = undefined
    throw error
  }
}
