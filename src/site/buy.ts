import { useState } from 'react'
import type { ProId } from './catalog'

/** Sends the visitor to checkout. `note` is what to tell them if that can't happen. */
export function useBuy() {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  async function buy(item: ProId | 'all') {
    setBusy(true)
    setNote('')
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item }),
      })
      const { url }: { url?: string } = response.ok ? await response.json() : {}
      if (url) return window.location.assign(url)
      setNote('Opens soon')
    } catch {
      setNote('No connection. Try again.')
    }
    setBusy(false)
  }

  return { buy, busy, note }
}
