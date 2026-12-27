'use client'

import { useRef, useState, type DragEvent } from 'react'
import { useGlass } from '../glass'
import { Icon } from '../Icon'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, mix } from '../util'

export type GlassUploadProps = {
  /** What to do here, or what has been chosen. */
  label: string
  hint?: string
  onFiles: (files: File[]) => void
  /** The kinds of file to accept, such as "image/*" or ".pdf". */
  accept?: string
  multiple?: boolean
  name?: string
  className?: string
}

/** A frosted sheet to drop files on. It clears up and rises to meet them. */
export function GlassUpload({ label, hint, onFiles, accept, multiple = true, name, className }: GlassUploadProps) {
  const host = useRef<HTMLLabelElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const words = useRef<HTMLSpanElement>(null)
  // Moving over a child counts as leaving the parent, so remember what was entered last.
  const entered = useRef<EventTarget | null>(null)
  const [over, setOver] = useState(false)
  const near = useSpring(over ? 1 : 0, { stiffness: 260, damping: 30 })

  const canvas = useGlass({
    follows: [near],
    bleed: 70,
    paint: (ctx, { width, height }) => {
      const step = 15
      const [across, down] = [Math.floor(width / step), Math.floor(height / step)]
      // A pattern of dots that leaves the words alone.
      const { offsetWidth: wide, offsetHeight: high } = words.current!
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
      for (let row = 0; row < down; row++) {
        for (let column = 0; column < across; column++) {
          const [x, y] = [(column - (across - 1) / 2) * step, (row - (down - 1) / 2) * step]
          if (Math.abs(x) < wide / 2 + 4 && Math.abs(y) < high / 2 + 4) continue
          ctx.beginPath()
          ctx.arc(width / 2 + x, height / 2 + y, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    },
    frame: ({ width, height }) => {
      const up = near.value * 8
      return {
        shapes: [{ x: width / 2, y: height / 2, width: width + up, height: height + up, radius: 30, bevel: 24, rise: 20 }],
        material: { gap: 14 + near.value * 22, frost: mix(5.5, 0, clamp(near.value)) },
      }
    },
  })

  function take(files: FileList | null) {
    if (!files?.length) return
    play('thud', { pitch: 1.1, force: 0.5, from: host.current })
    near.kick(8)
    onFiles(multiple ? [...files] : [files[0]])
  }

  return (
    <label
      ref={host}
      data-glass
      className={cn('relative grid cursor-pointer place-items-center rounded-[30px] text-center outline-offset-4 has-focus-visible:outline-2 [:where(&)]:h-44 [:where(&)]:w-full', className)}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOver(true)}
      onPointerLeave={() => setOver(false)}
      onDragEnter={(event: DragEvent) => {
        event.preventDefault()
        entered.current = event.target
        if (!over) play('tap', { pitch: 0.8, force: 0.4, from: host.current })
        setOver(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => event.target === entered.current && setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        // Hand them to the input too, so a form sends them along.
        field.current!.files = event.dataTransfer.files
        take(event.dataTransfer.files)
      }}
    >
      {canvas}
      <input ref={field} type="file" accept={accept} multiple={multiple} name={name} className="sr-only" onChange={(event) => take(event.target.files)} />
      <span ref={words} className="pointer-events-none relative grid max-w-[calc(100%-2.5rem)] justify-items-center">
        <Icon name="upload" className="size-9" />
        <span className="mt-3 max-w-full truncate font-medium tracking-[-0.015em]">{label}</span>
        {hint && <span className="text-[15px] text-[#4a4a4a]">{hint}</span>}
      </span>
    </label>
  )
}
