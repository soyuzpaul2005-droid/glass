import { answer } from '@/server/mcp'
import { siteOf } from '@/server/site'

// Nothing here is private and nothing can be changed, so any page may ask.
const open = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Session-Id, Mcp-Method, Mcp-Name',
}

const largest = 100_000

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > largest) return Response.json({ error: 'This request is too large.' }, { status: 413, headers: open })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return Response.json({ error: 'This request is not valid JSON.' }, { status: 400, headers: open })
  }
  const response = await answer(siteOf(request), request, body)
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(open)) headers.set(name, value)
  return new Response(response.body, { status: response.status, headers })
}

export const OPTIONS = () => new Response(null, { status: 204, headers: open })

const refuse = () => Response.json({ error: 'Send MCP requests with POST.' }, { status: 405, headers: { ...open, Allow: 'POST, OPTIONS' } })
export { refuse as DELETE, refuse as GET }
