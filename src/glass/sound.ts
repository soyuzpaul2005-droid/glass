import { clamp } from './util'

/** [pitch relative to the voice, loudness, seconds until it fades] */
type Mode = [ratio: number, level: number, decay: number]
type Voice = {
  pitch: number
  seconds: number
  /** Loudness of the contact itself, before anything rings. */
  contact: number
  /** Glass that is put down touches twice. [seconds later, how loud] */
  bounce?: [number, number]
  modes: Mode[]
}

/*
 * Measured from recordings of real glass being tapped. A tap is not a note: it is a crowd of
 * uneven tones from a few hundred hertz up to twelve thousand, there within a millisecond,
 * and most of them are gone in a hundredth of a second. Only `ring` is a note, for
 * instruments: a free glass bar, whose overtones sit at 2.76, 5.4 and 8.93.
 */
const voices = {
  // A fingernail on a tumbler.
  tick: { pitch: 1, seconds: 0.14, contact: 0.3, modes: [[762, 0.3, 0.018], [2253, 0.12, 0.03], [3463, 0.14, 0.013], [3987, 1, 0.006], [5720, 0.22, 0.003], [8730, 0.09, 0.007], [11950, 0.1, 0.004]] },
  // The same glass, hit lower and softer.
  tap: { pitch: 1, seconds: 0.24, contact: 0.2, modes: [[507, 0.48, 0.038], [2309, 0.3, 0.036], [2903, 1, 0.009], [3478, 0.09, 0.021], [5309, 0.08, 0.004], [8710, 0.14, 0.009]] },
  // Two glasses touching.
  clink: { pitch: 1, seconds: 0.55, contact: 0.26, bounce: [0.017, 0.14], modes: [[562, 0.2, 0.05], [1310, 0.4, 0.075], [2042, 0.3, 0.07], [2985, 1, 0.052], [4610, 0.34, 0.034], [5874, 0.4, 0.026], [8420, 0.2, 0.014], [11600, 0.1, 0.007]] },
  // A heavy glass put down on a table.
  thud: { pitch: 1, seconds: 0.4, contact: 0.12, bounce: [0.031, 0.3], modes: [[176, 0.8, 0.024], [413, 1, 0.032], [765, 0.42, 0.024], [1310, 0.22, 0.05], [2309, 0.16, 0.034], [2903, 0.2, 0.012], [5309, 0.05, 0.005]] },
  ring: { pitch: 880, seconds: 3.2, contact: 0.1, modes: [[1, 1, 0.85], [2.756, 0.42, 0.36], [5.404, 0.2, 0.13], [8.933, 0.08, 0.05]] },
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
  /** Someone pressed play, so it sounds even while the controls are silent. */
  asked?: boolean
}

/** No two taps on a glass are the same, so every voice is made a few times over. */
const takes = 5
const recordings = new Map<SoundName, AudioBuffer[]>()

const vary = (amount: number) => 1 + (Math.random() * 2 - 1) * amount

/** Sets up the room every sound is played in, and returns where to send them. */
function furnish(ctx: BaseAudioContext) {
  const bus = ctx.createGain()
  bus.gain.value = 0.36

  // A small furnished room: a few clear echoes off the nearest walls, then a short tail that gets duller as it fades.
  const rate = ctx.sampleRate
  const room = ctx.createBuffer(2, Math.ceil(rate * 0.42), rate)
  for (let side = 0; side < 2; side++) {
    const data = room.getChannelData(side)
    const begin = Math.floor(rate * 0.011)
    let smooth = 0
    for (let i = begin; i < data.length; i++) {
      const time = (i - begin) / rate
      const dull = 0.55 * Math.exp(-time / 0.07) + 0.08
      smooth += ((Math.random() * 2 - 1) - smooth) * dull
      data[i] = smooth * Math.exp(-time / 0.075) * Math.min(time / 0.012, 1) * 0.5
    }
    for (const [ms, level] of [[4.3, 0.5], [7.1, -0.38], [11.9, 0.3], [17.3, -0.2], [23.7, 0.14]]) {
      data[Math.floor((rate * ms * (side ? 1.13 : 1)) / 1000)] += level
    }
  }
  const reverb = new ConvolverNode(ctx, { buffer: room })
  const wet = new GainNode(ctx, { gain: 0.22 })
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 6, attack: 0.002, release: 0.12 })
  bus.connect(limiter)
  bus.connect(reverb).connect(wet).connect(limiter)
  limiter.connect(ctx.destination)
  return bus
}

function make(ctx: BaseAudioContext, name: SoundName) {
  const { pitch, seconds, contact, bounce, modes }: Voice = voices[name]
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.ceil(rate * seconds), rate)
  const data = buffer.getChannelData(0)
  const tuned = name === 'ring'
  for (const [ratio, level, decay] of modes) {
    // Where it is hit decides which tones speak up.
    const loud = level * (tuned ? vary(0.12) : vary(0.35))
    const centre = pitch * ratio * (tuned ? 1 : vary(0.006))
    // Glass is never perfectly round, so each tone has a fainter twin that makes it shimmer.
    for (const [drift, share] of [[-1, 0.8], [1, 0.2]]) {
      // A fading sine follows from its last two samples. That is far quicker than working
      // out a sine and a fade every time, so the first note never makes the page wait.
      const turn = (2 * Math.PI * (centre + drift * centre * 0.0008)) / rate
      const fade = Math.exp(-1 / (rate * decay))
      const [a, b] = [2 * fade * Math.cos(turn), fade * fade]
      let before = -Math.sin(turn) / fade
      let now = 0
      for (let i = 0; i < data.length; i++) {
        data[i] += now * loud * share
        const next = a * now - b * before
        before = now
        now = next
      }
    }
  }
  // The touch itself: a grain of bright noise, over in about a millisecond.
  let last = 0
  for (let i = 0; i < rate * 0.008; i++) {
    const grain = Math.random() * 2 - 1
    data[i] += (grain - last) * 0.6 * contact * Math.exp(-i / (rate * 0.0009))
    last = grain
  }
  if (bounce) {
    const later = Math.floor(rate * bounce[0] * vary(0.25))
    const softer = bounce[1] * vary(0.4)
    for (let i = data.length - 1; i >= later; i--) data[i] += data[i - later] * softer
  }
  // Sharp, but not a click: about as long as hard things stay in contact.
  const rise = Math.floor(rate * 0.0004)
  for (let i = 0; i < rise; i++) data[i] *= i / rise
  const fade = Math.floor(rate * 0.02)
  for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade
  let peak = 0
  for (const value of data) peak = Math.max(peak, Math.abs(value))
  for (let i = 0; i < data.length; i++) data[i] *= 0.7 / peak
  return buffer
}

let turn = 0

/** One take of a voice, never the same one twice in a row. */
function record(ctx: BaseAudioContext, name: SoundName) {
  const known = recordings.get(name) ?? []
  recordings.set(name, known)
  if (known.length < takes) {
    known.push(make(ctx, name))
    return known[known.length - 1]
  }
  turn += 1 + Math.floor(Math.random() * (takes - 1))
  return known[turn % takes]
}

let on = true

/** Whether controls make a sound when they are used. */
export const isSoundOn = () => on

export function setSound(next: boolean) {
  on = next
}

// Only what someone does makes a sound, never what they point at on the way.
let held = false
if (typeof window !== 'undefined') {
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => (held = true), { capture: true, passive: true })
  for (const type of ['pointerup', 'pointercancel', 'keyup', 'blur']) window.addEventListener(type, () => (held = false), { capture: true, passive: true })
}

type Strike = { pitch: number; force: number; pan: number; at: number }

function strike(ctx: BaseAudioContext, bus: AudioNode, name: SoundName, { pitch, force, pan, at }: Strike) {
  const source = new AudioBufferSourceNode(ctx, { buffer: record(ctx, name), playbackRate: pitch })
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 4000 + force * 16000, Q: 0.3 })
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

/** Plays a glass sound, if sound is on. Quiet until the visitor has clicked or typed, as browsers require. */
export function play(name: SoundName, { pitch = 1, force = 0.5, from, delay = 0, asked = false }: PlayOptions = {}) {
  if (!(asked || isSoundOn()) || navigator.userActivation?.hasBeenActive === false) return
  if (name === 'tick') {
    const now = performance.now()
    if (!held || now - lastTick < 45) return
    lastTick = now
  }
  const { ctx, bus } = open()
  if (ctx.state !== 'running') void ctx.resume()

  const box = from?.getBoundingClientRect()
  strike(ctx, bus, name, {
    // Controls stay close to one note, so using a page never sounds like playing a tune.
    pitch: asked ? pitch : pitch ** 0.2,
    force: clamp(force),
    pan: box ? clamp(((box.left + box.width / 2) / window.innerWidth) * 2 - 1, -1, 1) * 0.6 : 0,
    at: ctx.currentTime + delay,
  })
}
