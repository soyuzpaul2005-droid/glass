import type { FreeId } from '@/site/catalog'

/** How to use each free component. `from` is where the install command puts them. */
export const from = '@/components/glass'

export const examples: Record<FreeId, string> = {
  button: `'use client'

import { GlassButton } from '${from}/Button'

export function Example() {
  return <GlassButton onClick={() => console.log('Pressed')}>Continue</GlassButton>
}`,
  input: `import { GlassInput } from '${from}/Input'

export function Example() {
  return <GlassInput label="Search" icon="search" placeholder="Type something" />
}`,
  switch: `'use client'

import { useState } from 'react'
import { GlassSwitch } from '${from}/Switch'

export function Example() {
  const [on, setOn] = useState(true)
  return <GlassSwitch label="Notifications" checked={on} onChange={(event) => setOn(event.target.checked)} />
}`,
  checkbox: `import { GlassCheckbox } from '${from}/Checkbox'

export function Example() {
  return <GlassCheckbox defaultChecked>Remember me</GlassCheckbox>
}`,
  radio: `'use client'

import { useState } from 'react'
import { GlassRadio } from '${from}/Radio'

const sizes = ['Small', 'Medium', 'Large'] as const

export function Example() {
  const [size, setSize] = useState<(typeof sizes)[number]>('Medium')
  return <GlassRadio label="Size" options={sizes} value={size} onChange={setSize} />
}`,
  slider: `'use client'

import { useState } from 'react'
import { GlassSlider } from '${from}/Slider'

export function Example() {
  const [volume, setVolume] = useState(62)
  return <GlassSlider label="Volume" value={volume} onChange={setVolume} />
}`,
  tabs: `import { GlassTabs } from '${from}/Tabs'

export function Example() {
  return (
    <GlassTabs
      label="Account"
      tabs={[
        { name: 'Profile', content: <p>Your name and picture.</p> },
        { name: 'Billing', content: <p>Your plan and invoices.</p> },
      ]}
    />
  )
}`,
  stepper: `'use client'

import { useState } from 'react'
import { GlassStepper } from '${from}/Stepper'

export function Example() {
  const [guests, setGuests] = useState(2)
  return <GlassStepper label="Guests" value={guests} onChange={setGuests} min={1} max={8} />
}`,
  tooltip: `import { GlassTooltip } from '${from}/Tooltip'

export function Example() {
  return <GlassTooltip icon="heart" label="Like" />
}`,
  progress: `import { GlassProgress } from '${from}/Progress'

export function Example() {
  return <GlassProgress label="Upload" value={64} />
}`,
  spinner: `import { GlassSpinner } from '${from}/Spinner'

export function Example() {
  return <GlassSpinner label="Loading" />
}`,
  tags: `'use client'

import { useState } from 'react'
import { GlassTags } from '${from}/Tags'

export function Example() {
  const [tags, setTags] = useState(['Clear', 'Frosted'])
  return <GlassTags label="Filters" tags={tags} onRemove={(tag) => setTags(tags.filter((other) => other !== tag))} />
}`,
}
