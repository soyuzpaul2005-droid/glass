import { useLayoutEffect } from 'react'
import { Footer } from './Footer'
import { Free } from './Free'
import { Header } from './Header'
import { Hero } from './Hero'
import { Icons } from './Icons'
import { Pro } from './Pro'
import { openAtHash } from './scroll'

export function App() {
  useLayoutEffect(openAtHash, [])
  return (
    <>
      <Header page="home" />
      <main>
        <Hero />
        <Free />
        <Pro />
        <Icons />
      </main>
      <Footer />
    </>
  )
}
