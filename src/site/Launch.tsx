import { useState, useSyncExternalStore } from 'react'
import { GlassSurface } from '../glass/glass'
import { GlassPane } from '../glass/Pane'
import { GlassSlider } from '../glass/Slider'
import { Section } from './Section'

const small = '(max-width: 639px)'

function useSmallScreen() {
  return useSyncExternalStore(
    (listener) => {
      const query = window.matchMedia(small)
      query.addEventListener('change', listener)
      return () => query.removeEventListener('change', listener)
    },
    () => window.matchMedia(small).matches,
    () => false,
  )
}

const controls = [
  { key: 'rise', label: 'Thickness', min: 8, max: 80 },
  { key: 'bevel', label: 'Edge', min: 6, max: 64 },
  { key: 'gap', label: 'Distance', min: 0, max: 80 },
  { key: 'frost', label: 'Frost', min: 0, max: 16 },
] as const

/** The material on its own: one sheet to push around, and everything you can change about it. */
export function Launch() {
  const isSmall = useSmallScreen()
  const [glass, setGlass] = useState({ rise: 44, bevel: 46, gap: 26, frost: 0 })

  return (
    <Section id="launch" label="Try the material" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <GlassSurface className="flex h-[clamp(400px,56vw,640px)] items-center justify-center overflow-hidden rounded-[28px] bg-tile sm:col-span-full">
        <p data-ink className="text-[clamp(4.5rem,19vw,15.5rem)] leading-none font-medium tracking-[-0.07em] whitespace-nowrap select-none">
          Drag me
        </p>
        <p data-ink className="absolute inset-x-6 bottom-6 text-center text-muted select-none">
          Tap it to hear how it rings.
        </p>
        <GlassPane
          label="Sheet of glass"
          width={isSmall ? 236 : 440}
          height={isSmall ? 176 : 290}
          radius={isSmall ? 52 : 64}
          bevel={glass.bevel}
          rise={glass.rise}
          material={{ gap: glass.gap, frost: glass.frost }}
          start={[0.68, 0.46]}
        />
      </GlassSurface>
      {controls.map(({ key, label, min, max }) => (
        <div key={key} className="overflow-hidden rounded-[28px] bg-tile px-6 pt-5 pb-6">
          <div className="flex items-baseline justify-between">
            <span className="font-medium tracking-[-0.015em]">{label}</span>
            <span className="text-[15px] text-muted tabular-nums">{glass[key]}</span>
          </div>
          <GlassSlider className="mt-3" label={label} min={min} max={max} value={glass[key]} onChange={(value) => setGlass({ ...glass, [key]: value })} />
        </div>
      ))}
    </Section>
  )
}
