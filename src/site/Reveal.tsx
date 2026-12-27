'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { whenSeen } from '../glass/seen'
import { cn } from '../glass/util'

/** Settles into place the first time it comes on screen. */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current!
    const stop = whenSeen(element, (seen) => {
      if (!seen) return void (element.dataset.hidden = '')
      delete element.dataset.hidden
      stop()
    })
    return stop
  }, [])
  return (
    <div ref={host} className={cn('reveal', className)}>
      {children}
    </div>
  )
}
