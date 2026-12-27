'use client'

import { memo, useCallback, useEffect, useState } from 'react'
import { GlassSurface } from '../glass/glass'
import { GlassIcon, Icon } from '../glass/Icon'
import { iconNames, icons, type IconName } from '../glass/icons'
import { castAhead } from '../glass/mold'
import { iconSet } from './catalog'
import { BuyOne } from './Cell'
import { useCopy } from './copy'
import { Pill } from './Pill'

type TileProps = { name: IconName; picked: boolean; onPick: (name: IconName) => void }

const Tile = memo(function Tile({ name, picked, onPick }: TileProps) {
  const [over, setOver] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={picked}
      className="flex min-h-24 flex-col items-center justify-center gap-1.5 outline-offset-[-4px] transition-colors hover:bg-black/3 aria-pressed:bg-black/6 lg:min-h-0"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOver(true)}
      onPointerLeave={() => setOver(false)}
      onClick={() => onPick(name)}
    >
      <GlassIcon name={name} size={46} active={over || picked} />
      <span className="text-xs text-muted">{name}</span>
    </button>
  )
})

function Details({ name }: { name: IconName }) {
  const { copied, copy } = useCopy()
  const code = `<GlassIcon name="${name}" />`
  return (
    <GlassSurface className="flex flex-col overflow-hidden bg-tile">
      <div className="flex flex-1 flex-col items-center justify-center gap-9 px-6 py-10 [@media(max-height:800px)]:gap-6 [@media(max-height:800px)]:py-6">
        <GlassIcon name={name} size={170} active label={name} />
        <div className="flex items-end gap-7">
          {[72, 52, 36].map((size) => (
            <GlassIcon key={size} name={name} size={size} />
          ))}
          <Icon name={name} className="size-6" />
        </div>
      </div>
      <div className="mx-6 flex items-center justify-between gap-3 border-t border-line py-4">
        <p className="font-medium tracking-[-0.015em] capitalize">{name}</p>
        <Pill aria-label={copied ? undefined : `Copy code for ${name}`} onClick={() => copy(code)}>
          <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
        </Pill>
      </div>
      <div className="mx-6 flex items-center justify-between gap-3 border-t border-line pt-4 pb-6">
        <h2 className="font-medium tracking-[-0.015em]">{iconSet.name}</h2>
        <BuyOne id={iconSet.id} />
      </div>
    </GlassSurface>
  )
}

/** All the icons, with the one you pick up close. */
export function IconBrowser() {
  const [picked, setPicked] = useState<IconName>('flask')
  const pick = useCallback((name: IconName) => setPicked(name), [])
  useEffect(() => castAhead(iconNames.map((name) => icons[name].glass)), [])

  return (
    <div className="grid flex-1 gap-4 lg:grid-cols-[340px_1fr] lg:gap-6">
      <Details name={picked} />
      <GlassSurface className="grid grid-cols-3 overflow-hidden bg-tile p-2 min-[480px]:grid-cols-5 lg:auto-rows-fr lg:grid-cols-10">
        {iconNames.map((name) => (
          <Tile key={name} name={name} picked={name === picked} onPick={pick} />
        ))}
      </GlassSurface>
    </div>
  )
}
