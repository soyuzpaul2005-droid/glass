import { Free } from './Free'
import { Hero } from './Hero'
import { Icons } from './Icons'
import { Launch } from './Launch'
import { Pricing } from './Pricing'
import { Pro } from './Pro'
import { SoundToggle } from './SoundToggle'

export function App() {
  return (
    <>
      <main>
        <Hero />
        <Launch />
        <Free />
        <Pro />
        <Icons />
        <Pricing />
      </main>
      <SoundToggle />
    </>
  )
}
