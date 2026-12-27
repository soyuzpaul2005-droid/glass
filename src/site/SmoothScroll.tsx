'use client'

import { useEffect } from 'react'
import { smoothScroll } from './scroll'

export function SmoothScroll() {
  useEffect(smoothScroll, [])
  return null
}
