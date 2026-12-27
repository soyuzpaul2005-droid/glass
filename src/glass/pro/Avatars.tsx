'use client'

import { useState } from 'react'
import { useGlass } from '../glass'
import { fillWith, usePictures } from '../picture'
import { play } from '../sound'
import { useSprings } from '../spring'
import { cn, ink, setType } from '../util'

export type Person = {
  name: string
  /** The address of a picture. Without one, the first letters of the name are shown. */
  src?: string
}

export type GlassAvatarsProps = {
  label: string
  people: readonly Person[]
  /** How many to show before the rest become a number. */
  max?: number
  size?: number
  onSelect?: (person: Person) => void
  className?: string
}

const tones = [
  { disc: ink, letters: '#fff' },
  { disc: '#cdcdcd', letters: ink },
  { disc: '#5c5c5c', letters: '#fff' },
  { disc: '#b5b5b5', letters: ink },
]

const lettersOf = (name: string) => {
  const words = name.split(/\s+/)
  return (words[0][0] + (words.length > 1 ? words.at(-1)![0] : '')).toUpperCase()
}

/** People as a row of marbles. Point at one and it rises out of the row. */
export function GlassAvatars({ label, people, max = 6, size = 64, onSelect, className }: GlassAvatarsProps) {
  const [over, setOver] = useState(-1)
  const shown = people.length > max ? people.slice(0, max - 1) : people
  const rest = people.slice(shown.length)
  const discs = [...shown.map((person) => ({ ...person, letters: lettersOf(person.name) })), ...(rest.length ? [{ name: rest.map(({ name }) => name).join(', '), src: undefined, letters: `+${rest.length}` }] : [])]
  const lifts = useSprings(discs.map((_, i) => (i === over ? 1 : 0)), { stiffness: 420, damping: 38 })
  const pictureOf = usePictures(discs.flatMap(({ src }) => src ?? []))

  const step = size * 0.85
  const place = (i: number) => {
    const lift = lifts[i].value
    return { x: size / 2 + i * step, y: size / 2 - lift * size * 0.2, size: size * (1 + lift * 0.16) }
  }
  // Whoever is pointed at comes last, so they end up on top.
  const order = () => discs.map((_, i) => i).sort((a, b) => lifts[a].value - lifts[b].value || a - b)

  const canvas = useGlass({
    follows: lifts,
    bleed: 48,
    paint: (ctx) => {
      for (const i of order()) {
        const { x, y, size: wide } = place(i)
        const { src, letters } = discs[i]
        const tone = tones[i % tones.length]
        ctx.save()
        ctx.beginPath()
        ctx.arc(x, y, wide / 2 - 1, 0, Math.PI * 2)
        ctx.fillStyle = tone.disc
        ctx.fill()
        const picture = src && pictureOf(src)
        if (picture) {
          ctx.clip()
          fillWith(ctx, picture, x - wide / 2, y - wide / 2, wide, wide)
        } else {
          ctx.fillStyle = tone.letters
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.letterSpacing = '-0.02em'
          setType(ctx, 600, wide * 0.27)
          ctx.fillText(letters, x, y + wide * 0.01)
        }
        ctx.restore()
      }
    },
    frame: () => ({
      shapes: order().map((i) => {
        const { x, y, size: wide } = place(i)
        return { x, y, width: wide, height: wide, bevel: wide * 0.3, rise: wide * 0.27 }
      }),
      material: { gap: 7 },
    }),
  })

  function look(i: number, from: Element) {
    if (i === over) return
    setOver(i)
    play('tick', { pitch: 0.75 + i * 0.1, force: 0.5, from })
  }

  return (
    <ul data-glass aria-label={label} style={{ width: size + step * (discs.length - 1), height: size }} className={cn('relative shrink-0', className)} onPointerLeave={() => setOver(-1)}>
      {canvas}
      {discs.map(({ name }, i) => (
        <li key={name} className="absolute top-0" style={{ left: i * step, width: size, height: size, zIndex: i === over ? discs.length : i }}>
          <button
            type="button"
            aria-label={name}
            className="size-full rounded-full outline-offset-2"
            onPointerEnter={(event) => event.pointerType === 'mouse' && look(i, event.currentTarget)}
            onFocus={(event) => event.currentTarget.matches(':focus-visible') && look(i, event.currentTarget)}
            onBlur={() => setOver(-1)}
            onClick={(event) => {
              setOver(i)
              lifts[i].kick(5)
              play('clink', { pitch: 0.9 + i * 0.09, force: 0.48, from: event.currentTarget })
              if (i < shown.length) onSelect?.(shown[i])
            }}
          />
          <span
            aria-hidden
            style={{ bottom: size * 1.38 }}
            className={cn('pointer-events-none absolute left-1/2 -translate-x-1/2 text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap transition-opacity duration-150', i === over ? 'opacity-100' : 'opacity-0')}
          >
            {i < shown.length ? name : `${rest.length} more`}
          </span>
        </li>
      ))}
    </ul>
  )
}
