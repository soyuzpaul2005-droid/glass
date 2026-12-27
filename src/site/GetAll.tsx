'use client'

import { useBuy } from './buy'
import { Pill } from './Pill'

export function GetAll() {
  const { buy, busy, note } = useBuy()
  return (
    <Pill size="large" tone="clear" className="w-full text-ink" disabled={busy} onClick={() => buy('all')}>
      <span aria-live="polite">{note || 'Get all of Pro'}</span>
    </Pill>
  )
}
