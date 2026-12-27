import { memo, useCallback, useEffect, useState } from 'react'
import { GlassSurface } from '../glass/glass'
import { GlassIcon, Icon } from '../glass/Icon'
import { iconNames, icons, type IconName } from '../glass/icons'
import { castAhead } from '../glass/mold'
import { play } from '../glass/sound'
import { iconSet } from './catalog'
import { BuyOne } from './Cell'
import { Say } from './numbers'
import { Heading, Section } from './Section'

// Five notes that sound good in any order, over three octaves.
const scale = [0.5, 0.561, 0.63, 0.749, 0.841]
const noteOf = (i: number) => scale[i % 5] * 2 ** Math.floor((i % 15) / 5)

type TileProps = { name: IconName; index: number; picked: boolean; onPick: (name: IconName) => void }

const Tile = memo(function Tile({ name, index, picked, onPick }: TileProps) {
  const [over, setOver] = useState(false)
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={picked}
      className="group relative grid aspect-square place-items-center rounded-[22px] outline-offset-[-4px] transition-colors aria-pressed:bg-black/5"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return
        setOver(true)
        play('tick', { pitch: noteOf(index), force: 0.45, from: event.currentTarget })
      }}
      onPointerLeave={() => setOver(false)}
      onClick={(event) => {
        play('clink', { pitch: noteOf(index), force: 0.5, from: event.currentTarget })
        onPick(name)
      }}
    >
      <GlassIcon name={name} size={58} active={over || picked} />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0.5 text-center text-xs text-muted opacity-0 transition-opacity group-hover:opacity-100">
        {name}
      </span>
    </button>
  )
})

export function Icons() {
  const [picked, setPicked] = useState<IconName>('flask')
  const pick = useCallback((name: IconName) => setPicked(name), [])
  useEffect(() => castAhead(iconNames.map((name) => icons[name].glass)), [])

  return (
    <>
      <Heading id="icons" title={`${Say(iconNames.length)} icons, cast in glass`}>
        Our own drawings. Each one is clear glass over black ink, with a flat version for small sizes.
      </Heading>
      <Section label="Icon set" className="grid gap-3 lg:grid-cols-4">
        <GlassSurface className="flex flex-col overflow-hidden rounded-[28px] bg-tile">
          <div className="flex flex-1 flex-col items-center justify-center gap-10 px-6 pt-12 pb-8">
            <GlassIcon name={picked} size={190} active label={picked} />
            <div className="flex items-end gap-6">
              {[48, 32, 24, 16].map((size) => (
                <Icon key={size} name={picked} style={{ width: size, height: size }} />
              ))}
            </div>
          </div>
          <div className="px-6">
            <code className="font-mono text-[13px] text-muted">{`<GlassIcon name="${picked}" />`}</code>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4 px-6 pb-3.5">
            <h3 className="font-medium tracking-[-0.015em]">{iconSet.name}</h3>
            <BuyOne id={iconSet.id} />
          </div>
        </GlassSurface>
        <GlassSurface className="grid grid-cols-4 content-center overflow-hidden rounded-[28px] bg-tile p-2 min-[480px]:grid-cols-5 sm:grid-cols-6 sm:p-4 md:grid-cols-10 lg:col-span-3">
          {iconNames.map((name, i) => (
            <Tile key={name} name={name} index={i} picked={name === picked} onPick={pick} />
          ))}
        </GlassSurface>
      </Section>
    </>
  )
}
