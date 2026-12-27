import { saveSignup } from '@/server/signups'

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

  try {
    await saveSignup(email)
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'Something went wrong on our side. Try again in a minute.' }, { status: 500 })
  }
  return Response.json({ email }, { status: 201 })
}
