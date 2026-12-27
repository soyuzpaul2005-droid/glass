'use client'

import { useEffect, useRef, useState } from 'react'
import { useGlass } from '../glass'
import { GlassButton } from '../Button'
import { move, stop } from '../loop'
import { useSpring } from '../spring'
import { clamp, cn, ink, mix } from '../util'

export type GlassPlayerProps = {
  /** The address of a sound file. Leave it out while there is none yet. */
  src?: string
  title: string
  artist?: string
  /** How loud it is over time, from 0 to 1. Worked out from the file when left out. */
  peaks?: readonly number[]
  className?: string
}

const bars = 96
const high = 76

/** Listens to the whole file once, to draw how loud it is. */
function usePeaks(src?: string, given?: readonly number[]) {
  const [peaks, setPeaks] = useState<readonly number[]>([])
  useEffect(() => {
    if (!src || given) return
    const leave = new AbortController()
    async function measure() {
      const file = await (await fetch(src!, { signal: leave.signal })).arrayBuffer()
      const data = (await new OfflineAudioContext(1, 1, 22050).decodeAudioData(file)).getChannelData(0)
      const size = data.length / bars
      const loud = Array.from({ length: bars }, (_, i) => {
        let sum = 0
        for (let n = Math.floor(i * size); n < (i + 1) * size; n += 4) sum += data[n] ** 2
        return Math.sqrt((sum * 4) / size)
      })
      const most = Math.max(...loud, 1e-4)
      if (!leave.signal.aborted) setPeaks(loud.map((value) => (value / most) ** 0.7))
    }
    // It still plays without the drawing.
    measure().catch(() => {})
    return () => leave.abort()
  }, [src, given])
  return given ?? peaks
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** Plays a sound. The wave is printed under a tube of glass, with a lens over the moment you hear. */
export function GlassPlayer({ src, title, artist, peaks: given, className }: GlassPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null)
  const peaks = usePeaks(src, given)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const at = useSpring(length ? time / length : 0, { stiffness: 300, damping: 34, precision: 0.0004 })
  const grown = useSpring(peaks.length ? 1 : 0, { stiffness: 70, damping: 15 })
  const hold = useSpring(0, { stiffness: 420, damping: 38 })

  // While it plays, the lens moves with every frame instead of a few times a second.
  useEffect(() => {
    if (!playing) return
    const hand = {
      step() {
        const { currentTime, duration } = audio.current!
        if (duration) at.jump(currentTime / duration)
        return true
      },
    }
    move(hand)
    return () => stop(hand)
  }, [playing, at])

  const lens = 54
  const centre = (width: number) => mix(lens / 2, width - lens / 2, at.value)
  const canvas = useGlass({
    follows: [at, grown, hold],
    paint: (ctx, { width, height }) => {
      const now = centre(width)
      const count = Math.max(Math.min(peaks.length, Math.floor((width - 28) / 5)), 1)
      for (let i = 0; i < count; i++) {
        const x = 14 + ((i + 0.5) * (width - 28)) / count
        // They grow from the left, one after the other.
        const share = clamp(grown.value * 1.8 - (i / count) * 0.8, 0, 1.1)
        const tall = Math.max((peaks[Math.floor((i / count) * peaks.length)] ?? 0) * (height - 46) * share, 2.5)
        ctx.fillStyle = x <= now ? ink : 'rgba(0, 0, 0, 0.34)'
        ctx.beginPath()
        ctx.roundRect(x - 1.25, height / 2 - tall / 2, 2.5, tall, 1.25)
        ctx.fill()
      }
    },
    frame: ({ width, height }) => ({
      shapes: [
        { x: width / 2, y: height / 2, width, height: height - 12, bevel: 14, rise: 14 },
        { x: centre(width), y: height / 2, width: lens + hold.value * 6, height: height + 2 + hold.value * 6, radius: 27, rise: 25 },
      ],
      material: { gap: 12, merge: 14 },
    }),
  })

  function seek(to: number) {
    audio.current!.currentTime = to
    setTime(to)
  }

  return (
    <div role="group" aria-label={artist ? `${title}, ${artist}` : title} className={cn('grid w-full gap-6', className)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => seek(0)}
      />
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-xl font-medium tracking-[-0.03em]">{title}</p>
          {artist && <p className="truncate text-[15px] text-muted">{artist}</p>}
        </div>
        <p aria-hidden className="shrink-0 text-[15px] text-muted tabular-nums">
          {clock(time)} / {clock(length)}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <GlassButton className="size-16 px-0" aria-label={playing ? 'Pause' : 'Play'} disabled={!length} onClick={() => (playing ? audio.current!.pause() : audio.current!.play())}>
          <svg viewBox="0 0 22 22" aria-hidden className="size-6">
            <path d={playing ? 'M6.5 4.5v13M15.5 4.5v13' : 'M7 4.5 17.5 11 7 17.5Z'} fill="currentColor" stroke="currentColor" strokeWidth={playing ? 4 : 2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </GlassButton>
        <div data-glass style={{ height: high }} className="relative min-w-0 flex-1">
          {canvas}
          <input
            type="range"
            aria-label="Position"
            aria-valuetext={`${clock(time)} of ${clock(length)}`}
            min={0}
            max={length || 1}
            step={0.1}
            value={time}
            disabled={!length}
            onChange={(event) => seek(event.target.valueAsNumber)}
            onPointerDown={() => hold.to(1)}
            onPointerUp={() => hold.to(0)}
            onPointerCancel={() => hold.to(0)}
            className={cn(
              'absolute inset-0 m-0 size-full cursor-grab touch-pan-y appearance-none rounded-full bg-transparent outline-offset-4 active:cursor-grabbing',
              '[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-[54px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent',
              '[&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-[54px] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent',
            )}
          />
        </div>
      </div>
    </div>
  )
}
