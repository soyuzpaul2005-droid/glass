import { memo, useCallback, useEffect, useState } from 'react'
import { GlassSurface } from '../glass/glass'
import { GlassIcon, Icon } from '../glass/Icon'
import { iconNames, icons, type IconName } from '../glass/icons'
import { castAhead } from '../glass/mold'
import { iconSet } from './catalog'
import { BuyOne } from './Cell'
import { useCopy } from './copy'
import { Footer } from './Footer'
import { Header } from './Header'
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
        <Pill aria-label={copied ? undefined : `Copy the code for ${name}`} onClick={() => copy(code)}>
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

/** Every icon. On a desktop the whole set fits on one screen. */
export function IconsPage() {
  const [picked, setPicked] = useState<IconName>('flask')
  const pick = useCallback((name: IconName) => setPicked(name), [])
  useEffect(() => castAhead(iconNames.map((name) => icons[name].glass)), [])

  return (
    <>
      <Header page="icons" />
      <main className="px-5 pb-8 sm:px-8 lg:flex lg:min-h-[calc(100svh-var(--header))] lg:px-12">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col">
          <div className="py-7 [@media(max-height:800px)]:pt-3 [@media(max-height:800px)]:pb-5">
            <h1 className="text-[clamp(1.875rem,3vw,2.625rem)] leading-tight font-medium tracking-[-0.045em]">Icons</h1>
            <p className="mt-1 text-[17px] text-muted">{iconNames.length} icons cast in glass.</p>
          </div>
          <div className="grid flex-1 gap-4 lg:grid-cols-[340px_1fr] lg:gap-6">
            <Details name={picked} />
            <GlassSurface className="grid grid-cols-3 overflow-hidden bg-tile p-2 min-[480px]:grid-cols-5 lg:auto-rows-fr lg:grid-cols-10">
              {iconNames.map((name) => (
                <Tile key={name} name={name} picked={name === picked} onPick={pick} />
              ))}
            </GlassSurface>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
