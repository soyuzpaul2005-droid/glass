import { useSyncExternalStore } from 'react'
import { clamp } from './util'

/** [pitch relative to the lowest, loudness, seconds until it fades] */
type Partial = [ratio: number, level: number, decay: number]
type Voice = { pitch: number; seconds: number; knock: number; partials: Partial[] }

/*
 * Struck glass doesn't ring in neat octaves like a string. Its overtones sit at
 * odd ratios (about 1, 2.3, 4.3 and 6.6 for a bowl, 1, 2.8, 5.4 and 8.9 for a
 * bar), and the high ones die first. That is what makes it sound like glass.
 */
const voices = {
  tick: { pitch: 3300, seconds: 0.08, knock: 0.2, partials: [[1, 0.6, 0.012], [2.32, 0.35, 0.008], [4.25, 0.18, 0.005]] },
  tap: { pitch: 1180, seconds: 0.3, knock: 0.35, partials: [[1, 0.65, 0.045], [2.32, 0.4, 0.032], [4.25, 0.2, 0.018]] },
  clink: { pitch: 2250, seconds: 1.1, knock: 0.08, partials: [[1, 0.5, 0.22], [2.32, 0.38, 0.14], [4.25, 0.2, 0.08], [6.63, 0.08, 0.04]] },
  thud: { pitch: 470, seconds: 0.7, knock: 0.5, partials: [[1, 0.75, 0.07], [2.76, 0.34, 0.1], [5.4, 0.2, 0.08], [8.93, 0.08, 0.05]] },
  ring: { pitch: 880, seconds: 3.2, knock: 0.03, partials: [[1, 0.6, 0.8], [2.76, 0.24, 0.36], [5.4, 0.1, 0.16], [8.93, 0.035, 0.07]] },
} satisfies Record<string, Voice>

export type SoundName = keyof typeof voices

type PlayOptions = {
  /** 1 is the voice's own pitch, 2 an octave up. */
  pitch?: number
  /** From 0 to 1. Soft hits are duller as well as quieter. */
  force?: number
  /** Places the sound left or right, where this element is on screen. */
  from?: Element | null
  /** Seconds from now. */
  delay?: number
}

const recordings = new Map<SoundName, AudioBuffer>()

/** Sets up the room every sound is played in, and returns where to send them. */
function furnish(ctx: BaseAudioContext) {
  const bus = ctx.createGain()
  bus.gain.value = 0.3

  // A small, bright room, made from fading noise.
  const room = ctx.createBuffer(2, ctx.sampleRate * 1.1, ctx.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = room.getChannelData(side)
    const fade = Math.exp(-1 / (ctx.sampleRate * 0.19))
    for (let i = 0, level = 1; i < data.length; i++, level *= fade) data[i] = (Math.random() * 2 - 1) * level
  }
  const reverb = new ConvolverNode(ctx, { buffer: room })
  const wet = new GainNode(ctx, { gain: 0.16 })
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 8, attack: 0.002, release: 0.12 })
  bus.connect(limiter)
  bus.connect(reverb).connect(wet).connect(limiter)
  limiter.connect(ctx.destination)
  return bus
}

function record(ctx: BaseAudioContext, name: SoundName) {
  const known = recordings.get(name)
  if (known) return known
  const { pitch, seconds, knock, partials }: Voice = voices[name]
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (const [ratio, level, decay] of partials) {
    // Glass is never perfectly even, so each overtone is really two that shimmer.
    for (const drift of [-0.7, 0.7]) {
      // A fading sine follows from its last two samples. That is far quicker than working
      // out a sine and a fade every time, so the first note never makes the page wait.
      const turn = (2 * Math.PI * (pitch * ratio + drift)) / ctx.sampleRate
      const fade = Math.exp(-1 / (ctx.sampleRate * decay))
      const [a, b] = [2 * fade * Math.cos(turn), fade * fade]
      let before = -Math.sin(turn) / fade
      let now = 0
      for (let i = 0; i < data.length; i++) {
        data[i] += now * level * 0.5
        const next = a * now - b * before
        before = now
        now = next
      }
    }
  }
  for (let i = 0; i < ctx.sampleRate * 0.012; i++) data[i] += (Math.random() * 2 - 1) * knock * Math.exp(-i / (ctx.sampleRate * 0.0022))
  const fade = Math.floor(ctx.sampleRate * 0.02)
  for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade
  recordings.set(name, buffer)
  return buffer
}

const storageKey = 'glass-sound'
const listeners = new Set<() => void>()
let on: boolean | undefined

export function isSoundOn() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(storageKey) !== 'off'
    } catch {
      on = true
    }
  }
  return on
}

export function setSound(next: boolean) {
  on = next
  try {
    localStorage.setItem(storageKey, next ? 'on' : 'off')
  } catch {
    // Private windows can refuse storage. The choice then lasts until reload.
  }
  for (const listener of listeners) listener()
}

export function useSound() {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    isSoundOn,
    () => true,
  )
  return [value, setSound] as const
}

type Strike = { pitch: number; force: number; pan: number; at: number }

function strike(ctx: BaseAudioContext, bus: AudioNode, name: SoundName, { pitch, force, pan, at }: Strike) {
  const source = new AudioBufferSourceNode(ctx, { buffer: record(ctx, name), playbackRate: pitch })
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2200 + force * 13000, Q: 0.3 })
  const level = new GainNode(ctx, { gain: force ** 1.4 })
  source.connect(tone).connect(level).connect(new StereoPannerNode(ctx, { pan })).connect(bus)
  source.start(at)
}

export type Note = { name: SoundName; at: number; pitch?: number; force?: number; pan?: number }

/** Plays notes into memory instead of the speakers, to make a sound file. */
export function recordTune(notes: readonly Note[], seconds: number) {
  const rate = 44100
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate)
  const bus = furnish(ctx)
  for (const { name, at, pitch = 1, force = 0.5, pan = 0 } of notes) strike(ctx, bus, name, { pitch, force, pan, at })
  return ctx.startRendering()
}

let output: { ctx: AudioContext; bus: AudioNode } | undefined

function open() {
  if (output) return output
  const ctx = new AudioContext({ latencyHint: 'interactive' })
  output = { ctx, bus: furnish(ctx) }
  return output
}

let lastTick = 0

/** Plays a glass sound. Quiet until the visitor has clicked or typed, as browsers require. */
export function play(name: SoundName, { pitch = 1, force = 0.5, from, delay = 0 }: PlayOptions = {}) {
  if (!isSoundOn() || navigator.userActivation?.hasBeenActive === false) return
  if (name === 'tick') {
    const now = performance.now()
    if (now - lastTick < 22) return
    lastTick = now
  }
  const { ctx, bus } = open()
  if (ctx.state !== 'running') void ctx.resume()

  const box = from?.getBoundingClientRect()
  // No two hits are quite the same.
  strike(ctx, bus, name, {
    pitch: pitch * (0.992 + Math.random() * 0.016),
    force: clamp(force) * (0.9 + Math.random() * 0.2),
    pan: box ? clamp(((box.left + box.width / 2) / window.innerWidth) * 2 - 1, -1, 1) * 0.6 : 0,
    at: ctx.currentTime + delay,
  })
}
