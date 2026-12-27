import { ViewTransition, type ReactNode } from 'react'

/** Fades from page to page. Nothing that changes within a page sets it off. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <div>{children}</div>
    </ViewTransition>
  )
}
