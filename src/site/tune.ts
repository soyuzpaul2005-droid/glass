import { recordTune, type Note } from '../glass/sound'

/*
 * The first bars of Erik Satie's Gymnopédie No. 1 (1888), an octave up, on glass.
 * Notes are MIDI numbers. Each bar has a low note, a chord on the second beat, and
 * up to three notes of melody.
 */
const g = { low: 55, chord: [71, 74, 78] }
const d = { low: 50, chord: [69, 73, 78] }
const bars: { under: typeof g; melody?: (number | null)[] }[] = [
  { under: g },
  { under: d },
  { under: g, melody: [null, 90, 93] },
  { under: d, melody: [91, 90, 85] },
  { under: g, melody: [83, 85, 86] },
  { under: d, melody: [81] },
  { under: g, melody: [78] },
  { under: d },
]
const beat = 0.62

// The ring is recorded at the A above the staff, which is number 81.
const pitchOf = (note: number) => 2 ** ((note - 81) / 12)

const notes: Note[] = bars.flatMap(({ under, melody = [] }, bar) => {
  const at = (step: number) => 0.1 + (bar * 3 + step) * beat
  return [
    { name: 'ring', at: at(0), pitch: pitchOf(under.low), force: 0.42, pan: -0.25 },
    ...under.chord.map((note, i) => ({ name: 'ring', at: at(1) + i * 0.012, pitch: pitchOf(note), force: 0.24, pan: 0.1 + i * 0.1 }) as const),
    ...melody.flatMap((note, step) => (note === null ? [] : [{ name: 'ring', at: at(step), pitch: pitchOf(note), force: 0.62, pan: 0 } as const])),
  ]
})

/** Packs sound into a WAV file, as loud as it goes without clipping. */
function toWav(sound: AudioBuffer) {
  const sides = [0, 1].map((side) => sound.getChannelData(side))
  let peak = 0
  for (const side of sides) for (const value of side) peak = Math.max(peak, Math.abs(value))
  const gain = (0.89 * 32767) / Math.max(peak, 1e-6)

  const size = sound.length * 4
  const file = new DataView(new ArrayBuffer(44 + size))
  const word = (at: number, text: string) => [...text].forEach((letter, i) => file.setUint8(at + i, letter.charCodeAt(0)))
  word(0, 'RIFF')
  file.setUint32(4, 36 + size, true)
  word(8, 'WAVEfmt ')
  file.setUint32(16, 16, true)
  file.setUint16(20, 1, true)
  file.setUint16(22, 2, true)
  file.setUint32(24, sound.sampleRate, true)
  file.setUint32(28, sound.sampleRate * 4, true)
  file.setUint16(32, 4, true)
  file.setUint16(34, 16, true)
  word(36, 'data')
  file.setUint32(40, size, true)
  const samples = new Int16Array(file.buffer, 44)
  for (let i = 0; i < sound.length; i++) {
    samples[i * 2] = sides[0][i] * gain
    samples[i * 2 + 1] = sides[1][i] * gain
  }
  return new Blob([file.buffer], { type: 'audio/wav' })
}

/** Plays it into a file, and returns the file's address. */
export async function recordGymnopedie() {
  return URL.createObjectURL(toWav(await recordTune(notes, bars.length * 3 * beat + 2.2)))
}
