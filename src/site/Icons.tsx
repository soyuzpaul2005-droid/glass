'use client'

import { useEffect } from 'react'
import { GlassSurface } from '../glass/glass'
import { GlassIcon } from '../glass/Icon'
import { iconNames, icons, type IconName } from '../glass/icons'
import { castAhead } from '../glass/mold'
import { Pill } from './Pill'
import { Heading, Section } from './Section'

const sample: IconName[] = ['home', 'search', 'bell', 'mail', 'calendar', 'camera', 'lock', 'heart', 'globe', 'flask']

/** A taste of the icons. All of them are on a page of their own. */
export function Icons() {
  useEffect(() => castAhead(sample.map((name) => icons[name].glass)), [])
  return (
    <>
      <Heading id="icons" title="Icons" action={<Pill size="large" tone="black" href="/icons">View all {iconNames.length} icons</Pill>}>
        Drawn for this set and cast in the same glass as the components.
      </Heading>
      <Section label="Some of the icons">
        <GlassSurface className="grid grid-cols-5 place-items-center gap-y-8 overflow-hidden bg-tile px-4 py-12 lg:grid-cols-10 lg:px-8 lg:py-16">
          {sample.map((name) => (
            <GlassIcon key={name} name={name} size={56} label={name} />
          ))}
        </GlassSurface>
      </Section>
    </>
  )
}
