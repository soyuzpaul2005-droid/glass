import { clamp } from './util'

/*
 * What you hear is real glass, recorded while it was struck. Each voice is one kind of strike,
 * played a little faster or slower: smaller glass sounds higher, as it does in life.
 */
const voices = {
  // A fingernail on a glass.
  tick: { glass: 'light', speed: 1.6, level: 0.34, seconds: 0.07 },
  // The same glass, touched softly.
  tap: { glass: 'light', speed: 0.84, level: 0.55, seconds: 0.2 },
  // Two glasses touching.
  clink: { glass: 'light', speed: 1.12, level: 0.85, seconds: 0.25 },
  // A thick glass put down.
  thud: { glass: 'medium', speed: 0.92, level: 0.8, seconds: 0.35 },
} as const

type Struck = keyof typeof voices
export type SoundName = Struck | 'ring'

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

const recordings: { light?: AudioBuffer[]; medium?: AudioBuffer[]; ring?: AudioBuffer } = {}
let loading: Promise<void> | undefined

/** MP3 files start with a little silence. Cutting it off keeps a click and its sound together. */
function trim(ctx: BaseAudioContext, buffer: AudioBuffer) {
  const data = buffer.getChannelData(0)
  const start = Math.max(data.findIndex((value) => Math.abs(value) > 0.1) - 24, 0)
  const cut = ctx.createBuffer(1, data.length - start, buffer.sampleRate)
  cut.copyToChannel(data.subarray(start), 0)
  return cut
}

/** Gets the recordings ready, once. */
function load(ctx: BaseAudioContext) {
  return (loading ??= import('./recordings').then(async (files) => {
    const decode = (file: string) => ctx.decodeAudioData(Uint8Array.from(atob(file), (letter) => letter.charCodeAt(0)).buffer).then((buffer) => trim(ctx, buffer))
    const [light, medium] = await Promise.all([files.light, files.medium].map((group) => Promise.all(group.map(decode))))
    Object.assign(recordings, { light, medium })
  }))
}

/** Sets up the room every sound is played in, and returns where to send them. */
function furnish(ctx: BaseAudioContext) {
  const bus = ctx.createGain()
  bus.gain.value = 0.36

  // A quiet, furnished room. Thousands of tiny echoes that build up within a few hundredths of a
  // second and then sink away, duller and duller, as soft walls take the high tones first. Each
  // ear gets its own, which is what makes it sound like a space and not like an effect.
  const rate = ctx.sampleRate
  const room = ctx.createBuffer(2, Math.ceil(rate * 0.7), rate)
  for (let side = 0; side < 2; side++) {
    const data = room.getChannelData(side)
    const begin = Math.floor(rate * (0.009 + side * 0.0013))
    let once = 0
    let twice = 0
    let energy = 0
    for (let i = begin; i < data.length; i++) {
      const time = (i - begin) / rate
      const open = 0.06 + 0.5 * Math.exp(-time / 0.09)
      once += (Math.random() * 2 - 1 - once) * open
      twice += (once - twice) * open
      data[i] = twice * (1 - Math.exp(-time / 0.007)) * Math.exp(-time / 0.11)
      energy += data[i] ** 2
    }
    const even = 1 / Math.sqrt(energy)
    for (let i = begin; i < data.length; i++) data[i] *= even
  }
  const reverb = new ConvolverNode(ctx, { buffer: room, disableNormalization: true })
  const wet = new GainNode(ctx, { gain: 0.11 })
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 6, attack: 0.002, release: 0.12 })
  bus.connect(limiter)
  bus.connect(reverb).connect(wet).connect(limiter)
  limiter.connect(ctx.destination)
  return bus
}

/**
 * The one sound that is a note, for instruments: a free glass bar. It is worked out rather than
 * recorded, so it is always in tune. The overtones of such a bar sit at 2.76, 5.4 and 8.93.
 */
function makeRing(ctx: BaseAudioContext) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.ceil(rate * 3.2), rate)
  const data = buffer.getChannelData(0)
  for (const [ratio, level, decay] of [[1, 1, 0.85], [2.756, 0.42, 0.36], [5.404, 0.2, 0.13], [8.933, 0.08, 0.05]]) {
    // Glass is never perfectly round, so each tone has a fainter twin that makes it shimmer.
    for (const [drift, share] of [[-1, 0.8], [1, 0.2]]) {
      // A fading sine follows from its last two samples, far quicker than working out each one.
      const turn = (2 * Math.PI * 880 * ratio * (1 + drift * 0.0008)) / rate
      const fade = Math.exp(-1 / (rate * decay))
      const [a, b] = [2 * fade * Math.cos(turn), fade * fade]
      let before = -Math.sin(turn) / fade
      let now = 0
      for (let i = 0; i < data.length; i++) {
        data[i] += now * level * share
        const next = a * now - b * before
        before = now
        now = next
      }
    }
  }
  const end = Math.floor(rate * 0.02)
  for (let i = 0; i < end; i++) data[data.length - 1 - i] *= i / end
  let peak = 0
  for (const value of data) peak = Math.max(peak, Math.abs(value))
  for (let i = 0; i < data.length; i++) data[i] *= 0.7 / peak
  return buffer
}

let turn = 0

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
  const { glass, speed, level, seconds } = name === 'ring' ? { glass: name, speed: 1, level: 1, seconds: 0 } : voices[name]
  // Never the same recording twice in a row.
  const takes = glass === 'ring' ? [(recordings.ring ??= makeRing(ctx))] : recordings[glass]
  if (!takes) return
  turn += 1 + Math.floor(Math.random() * (takes.length - 1))
  const source = new AudioBufferSourceNode(ctx, { buffer: takes[turn % takes.length], playbackRate: pitch * speed })
  // Soft hits are duller as well as quieter.
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 4000 + force * 16000, Q: 0.3 })
  const volume = new GainNode(ctx, { gain: level * force ** 1.4 })
  if (seconds) volume.gain.setTargetAtTime(0, at + seconds * 0.5, seconds / 6)
  source.connect(tone).connect(volume).connect(new StereoPannerNode(ctx, { pan })).connect(bus)
  source.start(at)
}

export type Note = { name: SoundName; at: number; pitch?: number; force?: number; pan?: number }

/** Plays notes into memory instead of the speakers, to make a sound file. */
export async function recordTune(notes: readonly Note[], seconds: number) {
  const rate = 44100
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate)
  const bus = furnish(ctx)
  if (notes.some(({ name }) => name !== 'ring')) await load(ctx)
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

// Starting the audio takes a browser about a tenth of a second. Doing that when someone first
// moves, while the page is idle, keeps the first click as quick as the rest.
if (typeof window !== 'undefined') {
  const signs = ['pointermove', 'pointerdown', 'keydown'] as const
  const idle = (work: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(work, { timeout: 2000 }) : window.setTimeout(work, 200))
  const prepare = () => {
    for (const sign of signs) window.removeEventListener(sign, prepare)
    idle(() => {
      if (!on) return
      const { ctx } = open()
      void load(ctx)
      idle(() => (recordings.ring ??= makeRing(ctx)))
    })
  }
  for (const sign of signs) window.addEventListener(sign, prepare, { passive: true })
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
  const hit = {
    // Controls stay close to one note, so using a page never sounds like playing a tune.
    pitch: asked || name === 'ring' ? pitch : pitch ** 0.2,
    force: clamp(force),
    pan: box ? clamp(((box.left + box.width / 2) / window.innerWidth) * 2 - 1, -1, 1) * 0.6 : 0,
  }
  if (name === 'ring' || recordings.light) return strike(ctx, bus, name, { ...hit, at: ctx.currentTime + delay })
  // The very first sound may have to wait for the recordings. Too late is worse than silent.
  const asking = performance.now()
  void load(ctx).then(() => performance.now() - asking < 250 && strike(ctx, bus, name, { ...hit, at: ctx.currentTime + delay }))
}
