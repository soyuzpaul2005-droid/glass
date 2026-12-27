import { NextResponse, type NextRequest } from 'next/server'

/** People open /mcp to read about it and AI clients connect to the same address, so this tells them apart. */
export function proxy(request: NextRequest) {
  const accepts = request.headers.get('accept') ?? ''
  const reading = request.method === 'GET' || request.method === 'HEAD'
  if (reading && (accepts.includes('text/html') || !accepts.includes('text/event-stream'))) return NextResponse.next()
  return NextResponse.rewrite(new URL('/api/mcp', request.url))
}

export const config = { matcher: '/mcp' }
