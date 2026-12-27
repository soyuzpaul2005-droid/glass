import { appendFile, mkdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import express from 'express'

const root = path.resolve(import.meta.dirname, '..')
const production = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT ?? 3000)
const host = process.env.HOST ?? (production ? '0.0.0.0' : 'localhost')

const dataDir = process.env.DATA_DIR ?? path.join(root, 'data')
const signupsFile = path.join(dataDir, 'signups.jsonl')

const app = express()
const server = createServer(app)
app.disable('x-powered-by')

/** Emails already saved, so signing up twice doesn't store a second line. */
const known = new Set<string>()
try {
  const saved = await readFile(signupsFile, 'utf8')
  for (const line of saved.split('\n').filter(Boolean)) known.add(JSON.parse(line).email)
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
}

app.post('/api/signups', express.json({ limit: '2kb' }), async (req, res) => {
  const raw: unknown = req.body?.email
  const email = typeof raw === 'string' ? raw.trim().toLowerCase() : ''

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Enter an email address like name@studio.com.' })
    return
  }

  if (!known.has(email)) {
    known.add(email)
    try {
      await mkdir(dataDir, { recursive: true })
      await appendFile(signupsFile, JSON.stringify({ email, at: new Date().toISOString() }) + '\n')
    } catch (error) {
      known.delete(email)
      throw error
    }
  }
  res.status(201).json({ email })
})

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

if (production) {
  const dist = path.join(root, 'dist')
  if (!existsSync(path.join(dist, 'index.html'))) {
    console.error('There is no build yet. Run "npm run build" first.')
    process.exit(1)
  }
  app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }))
  app.use(express.static(dist, { extensions: ['html'] }))
} else {
  const { createServer: createVite } = await import('vite')
  const vite = await createVite({
    root,
    appType: 'spa',
    server: { middlewareMode: true, hmr: { server } },
  })
  app.use(vite.middlewares)
}

app.use(((error, _req, res, _next) => {
  const status = error.status ?? 500
  if (status >= 500) console.error(error)
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong on our side. Try again in a minute.' : 'We couldn’t read that request.',
  })
}) as express.ErrorRequestHandler)

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code !== 'EADDRINUSE') throw error
  console.error(`Port ${port} is already in use. Pick another one, for example: PORT=${port + 1} npm run dev`)
  process.exit(1)
})

server.listen(port, host, () => {
  console.log(`Glass is running at http://${production ? 'localhost' : host}:${port}`)
})
