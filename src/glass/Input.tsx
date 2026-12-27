'use client'

import { useRef, type ComponentProps, type InputEvent } from 'react'
import { useGlass } from './glass'
import { Icon } from './Icon'
import type { IconName } from './icons'
import { play } from './sound'
import { useSpring } from './spring'
import { chain, clamp, cn } from './util'

export type GlassInputProps = ComponentProps<'input'> & { label: string; icon?: IconName }

let ruler: CanvasRenderingContext2D | null = null

/** Where the caret is, in pixels from the left of the field. */
function caretOf(input: HTMLInputElement) {
  ruler ??= document.createElement('canvas').getContext('2d')!
  const { font, letterSpacing, paddingLeft } = getComputedStyle(input)
  ruler.font = font
  ruler.letterSpacing = letterSpacing
  const before = input.value.slice(0, input.selectionEnd ?? undefined)
  const shown = input.type === 'password' ? '•'.repeat(before.length) : before
  return parseFloat(paddingLeft) + ruler.measureText(shown).width - input.scrollLeft
}

/** A text field in a bar of glass. The glass ripples where you type. */
export function GlassInput({ label, icon, className, ...props }: GlassInputProps) {
  const field = useRef<HTMLInputElement>(null)
  const focus = useSpring(0, { stiffness: 260, damping: 30 })
  const caret = useSpring(24, { stiffness: 900, damping: 56, precision: 0.1 })
  const ripple = useSpring(0, { stiffness: 380, damping: 36 })

  const canvas = useGlass({
    follows: [focus, caret, ripple],
    frame: ({ width, height }) => {
      const x = (field.current?.offsetLeft ?? 0) + clamp(caret.value, 0, field.current?.clientWidth ?? 0)
      const swell = height * 0.28 + ripple.value * 38
      return {
        shapes: [
          { x: width / 2, y: height / 2, width, height, bevel: 18, rise: 15 + focus.value * 4 },
          { x: clamp(x, height / 2, width - height / 2), y: height / 2, width: swell * 1.1, height: swell, rise: 14 },
        ],
        material: { gap: 7 + focus.value * 11, merge: 16 },
      }
    },
  })

  const handlers = chain(props, {
    onFocus: () => {
      focus.to(1)
      caret.to(caretOf(field.current!))
      play('tap', { force: 0.25, from: field.current })
    },
    onBlur: () => focus.to(0),
    onSelect: () => caret.to(caretOf(field.current!)),
    onInput: ({ data }: InputEvent<HTMLInputElement>) => {
      caret.to(caretOf(field.current!))
      ripple.kick(14)
      play('tick', { pitch: data ? 0.8 + (data.charCodeAt(0) % 12) * 0.035 : 0.62, force: 0.45, from: field.current })
    },
  })

  return (
    <label data-glass className={cn('relative flex cursor-text items-center gap-3 rounded-full [:where(&)]:h-13 [:where(&)]:w-full [:where(&)]:px-5', className)}>
      {canvas}
      {icon && <Icon name={icon} className="relative size-5" />}
      <input
        ref={field}
        type="text"
        aria-label={label}
        {...props}
        {...handlers}
        className="relative h-full min-w-0 flex-1 bg-transparent text-base font-medium tracking-[-0.015em] outline-none placeholder:font-normal placeholder:text-muted"
      />
    </label>
  )
}
