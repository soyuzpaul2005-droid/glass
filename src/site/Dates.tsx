'use client'

import { useState } from 'react'
import { GlassCalendar } from '../glass/pro/Calendar'

export function Dates() {
  const [range, setRange] = useState(() => {
    const now = new Date()
    const at = (day: number) => new Date(now.getFullYear(), now.getMonth(), day)
    return { from: at(9), to: at(18) }
  })
  return <GlassCalendar label="Example dates" value={range} onChange={setRange} />
}
