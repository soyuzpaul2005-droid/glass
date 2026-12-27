import type { Metadata } from 'next'
import { Pill } from '@/site/Pill'

export const metadata: Metadata = { title: 'Page not found', alternates: {} }

export default function NotFound() {
  return (
    <div className="flex min-h-[65svh] flex-col items-center justify-center px-5 text-center">
      <h1 className="text-[clamp(1.875rem,3vw,2.625rem)] leading-tight font-medium tracking-[-0.045em]">Page not found</h1>
      <p className="mt-2 mb-8 text-[17px] text-muted">This address doesn’t lead anywhere.</p>
      <Pill size="large" tone="black" href="/">
        Go to the home page
      </Pill>
    </div>
  )
}
