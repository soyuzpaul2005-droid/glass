import { appendFile, mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const folder = process.env.DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), 'data')
const file = path.join(/* turbopackIgnore: true */ folder, 'signups.jsonl')

/** Emails already saved, so signing up twice doesn't store a second line. */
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

export async function POST(request: Request) {
  const text = await request.text()
  let raw: unknown
  try {
    raw = text.length <= 2000 && JSON.parse(text)?.email
  } catch {}
  const email = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Enter an email address like name@studio.com.' }, { status: 400 })
  }

  known ??= readSaved()
  try {
    const emails = await known
    if (!emails.has(email)) {
      emails.add(email)
      await mkdir(folder, { recursive: true })
      await appendFile(file, JSON.stringify({ email, at: new Date().toISOString() }) + '\n')
    }
  } catch (error) {
    // Read the file again next time, as this email may not be in it.
    known = undefined
    console.error(error)
    return Response.json({ error: 'Something went wrong on our side. Try again in a minute.' }, { status: 500 })
  }
  return Response.json({ email }, { status: 201 })
}
