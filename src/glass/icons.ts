import type { Part } from './mold'

/** Every icon has one part in glass and one in ink, partly underneath it. */
export type Drawing = { glass: Part[]; ink: Part[] }

const n = (value: number) => String(Math.round(value * 100) / 100)
const fill = (d: string, grow?: number): Part => ({ d, grow })
const line = (d: string, width = 4): Part => ({ d, line: width })
export const round = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(r * 2)} 0a${r} ${r} 0 1 0 ${n(-r * 2)} 0Z`
export const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${n(x + r)} ${y}h${n(w - r * 2)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - r * 2)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(r * 2 - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(r * 2 - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
export const star = (x: number, y: number, outer: number, inner: number) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer
    const angle = (i / 5) * Math.PI - Math.PI / 2
    return `${n(x + Math.cos(angle) * r)} ${n(y + Math.sin(angle) * r)}`
  }).join('L')}Z`
export const spark = (x: number, y: number, r: number) => {
  const [a, b] = [n(r * 0.16), n(r * 0.84)]
  const s = n(r)
  return `M${n(x)} ${n(y - r)}c${a} ${n(r * 0.62)} ${n(r * 0.38)} ${b} ${s} ${s}c${n(-r * 0.62)} ${a} ${n(-r * 0.84)} ${n(r * 0.38)} ${n(-r)} ${s}c${n(-r * 0.16)} ${n(-r * 0.62)} ${n(-r * 0.38)} ${n(-r * 0.84)} ${n(-r)} ${n(-r)}c${n(r * 0.62)} ${n(-r * 0.16)} ${n(r * 0.84)} ${n(-r * 0.38)} ${s} ${n(-r)}Z`
}

const disc = fill(round(24, 24, 19.5))
const cloud = [fill('M15.5 38.5A10.5 10.5 0 0 1 13.82 17.64 13 13 0 0 1 39.48 21.2 9 9 0 0 1 36 38.5Z')]

export const icons = {
  home: {
    glass: [fill('M24 7.5 40.5 21v16.5a4 4 0 0 1-4 4h-25a4 4 0 0 1-4-4V21Z', 2.5)],
    ink: [fill('M19 44V33a5 5 0 0 1 10 0v11Z')],
  },
  search: { glass: [fill(round(20.5, 20.5, 15.5))], ink: [line('M29 29l12.5 12.5', 7)] },
  user: {
    glass: [fill('M24 20c9.5 0 17 7 17 17a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6c0-10 7.5-17 17-17Z')],
    ink: [fill(round(24, 13.5, 9))],
  },
  settings: {
    glass: [fill(round(24, 24, 15.5)), line('M24 8.3v31.4M8.3 24h31.4M12.9 12.9l22.2 22.2M12.9 35.1l22.2-22.2', 8.6)],
    ink: [fill(round(24, 24, 6))],
  },
  sliders: {
    glass: [fill(round(33, 11.5, 6.2)), fill(round(15, 24, 6.2)), fill(round(29, 36.5, 6.2))],
    ink: [line('M6 11.5h36M6 24h36M6 36.5h36', 3.4)],
  },
  bell: {
    glass: [fill('M24 4.5c7.7 0 13 5.6 13 13.2 0 7.7 2.1 11 4.6 13.8 1.9 2.1.5 5.5-2.4 5.5H8.8c-2.9 0-4.3-3.4-2.4-5.5 2.5-2.8 4.6-6.1 4.6-13.8C11 10.1 16.3 4.5 24 4.5Z')],
    ink: [fill(round(24, 38, 6))],
  },
  mail: {
    glass: [fill(box(4, 9, 40, 30, 8))],
    ink: [line('M7.5 15 21.2 26a4.5 4.5 0 0 0 5.6 0l13.7-11', 3.8)],
  },
  chat: {
    glass: [fill('M13 6h22a9 9 0 0 1 9 9v11a9 9 0 0 1-9 9H25l-9.7 7.8c-1.3 1-3.3.1-3.3-1.6V35A9 9 0 0 1 4 26V15a9 9 0 0 1 9-9Z')],
    ink: [fill(round(15, 20.5, 2.8)), fill(round(24, 20.5, 2.8)), fill(round(33, 20.5, 2.8))],
  },
  send: {
    glass: [fill('M41 7 28.5 40.5 21 27 7.5 19.5Z', 2.8)],
    ink: [line('M21 27 41 7', 3.6)],
  },
  calendar: {
    glass: [fill(box(5, 9, 38, 34.5, 8.5))],
    ink: [line('M15.5 5v9M32.5 5v9', 4.6), fill(box(25.5, 27, 10, 9, 2.8))],
  },
  clock: { glass: [disc], ink: [line('M24 12.5V24l8 5', 4.2)] },
  folder: {
    glass: [fill(box(4, 17, 40, 25, 7.5))],
    ink: [fill('M7 13.5A5.5 5.5 0 0 1 12.5 8h5.8a5.5 5.5 0 0 1 4.2 2l2.5 3h10.5a5.5 5.5 0 0 1 5.5 5.5V24H7Z')],
  },
  file: {
    glass: [fill('M16 4h11a7 7 0 0 1 5 2l6 6a7 7 0 0 1 2 5v20a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7Z')],
    ink: [line('M17 23.5h14M17 32h8', 3.8)],
  },
  image: {
    glass: [fill(box(4, 7, 40, 34, 8.5))],
    ink: [fill('M10.5 34.5 19 24l6.5 7 4.5-4.5 7.5 8Z', 1.8), fill(round(32, 16.5, 3.8))],
  },
  camera: {
    glass: [fill('M17.3 9.9A5 5 0 0 1 21.3 8h5.4a5 5 0 0 1 4 1.9L33 13h4a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7V20a7 7 0 0 1 7-7h4Z')],
    ink: [fill(round(24, 26.5, 7.2))],
  },
  video: {
    glass: [fill(box(4, 10, 29, 28, 8.5))],
    ink: [fill('M29 21 41.5 14v20L29 27Z', 2.2)],
  },
  play: { glass: [disc], ink: [fill('M20.5 17.5v13l10.5-6.5Z', 2.4)] },
  music: {
    glass: [fill(round(12.5, 35.5, 8)), fill(round(34.5, 31, 8))],
    ink: [line('M18 35V13l22-5v22.5', 4.4)],
  },
  mic: {
    glass: [fill(box(15, 4, 18, 28, 9))],
    ink: [line('M10.5 22.5a13.5 13.5 0 0 0 27 0M24 36v7.5')],
  },
  volume: {
    glass: [fill('M9.5 16H14l9.2-7.9A3 3 0 0 1 28 10.3v27.4a3 3 0 0 1-4.8 2.2L14 32H9.5A4 4 0 0 1 5.5 28v-8a4 4 0 0 1 4-4Z')],
    ink: [line('M33.5 17.5a9.5 9.5 0 0 1 0 13M39 11.5a18 18 0 0 1 0 25')],
  },
  lock: {
    glass: [fill(box(7, 19, 34, 25, 8.5))],
    ink: [line('M15 24v-9a9 9 0 0 1 18 0v9', 4.6), fill(round(24, 32, 3.4))],
  },
  key: {
    glass: [fill(round(15.5, 32.5, 11) + round(15.5, 32.5, 3.4))],
    ink: [line('M21 27 41 7M33 15l6.5 6.5', 4.6)],
  },
  shield: {
    glass: [fill('M22.7 4.9a4 4 0 0 1 2.6 0L38.3 9.3A4 4 0 0 1 41 13.1V23c0 10-7 17-15.6 20.2a4 4 0 0 1-2.8 0C14 40 7 33 7 23v-9.9a4 4 0 0 1 2.7-3.8Z')],
    ink: [line('M16.5 24l5.5 5.5 10-11.5', 4.2)],
  },
  eye: {
    glass: [fill('M4 24C8.5 15.5 15.5 11 24 11s15.5 4.5 20 13c-4.5 8.5-11.5 13-20 13S8.5 32.5 4 24Z', 1)],
    ink: [fill(round(24, 24, 6.6))],
  },
  heart: {
    glass: [fill('M24 42.5C10 34 4 26.5 4 17.8 4 11.2 9 6.5 15 6.5c3.8 0 7 1.9 9 5 2-3.1 5.2-5 9-5 6 0 11 4.7 11 11.3 0 8.7-6 16.2-20 24.7Z')],
    ink: [fill('M24 32c-6.5-4-9.2-7.3-9.2-11.3 0-3 2.3-5.2 5-5.2 1.7 0 3.2.9 4.2 2.4 1-1.5 2.5-2.4 4.2-2.4 2.7 0 5 2.2 5 5.2 0 4-2.7 7.3-9.2 11.3Z')],
  },
  star: { glass: [fill(star(24, 25.5, 18.5, 9.4), 2.5)], ink: [fill(star(24, 25.5, 7, 3.6), 1.2)] },
  bookmark: {
    glass: [fill('M16 4.5h16a6 6 0 0 1 6 6v29.6a3 3 0 0 1-4.8 2.4L24 35.5l-9.2 7A3 3 0 0 1 10 40.1V10.5a6 6 0 0 1 6-6Z')],
    ink: [line('M18 16h12', 4.2)],
  },
  flag: {
    glass: [fill('M7 11c0-1.2.7-2.3 1.8-2.7C18.5 4.5 26.5 13 38.5 9a2.6 2.6 0 0 1 3.5 2.5v15a4 4 0 0 1-2.6 3.7C27 34.5 19 26 9.5 29.5A1.9 1.9 0 0 1 7 27.7Z')],
    ink: [line('M10.5 6v37.5', 4.4)],
  },
  pin: {
    glass: [fill('M21.9 43.5C14.5 36 8 28 8 20a16 16 0 0 1 32 0c0 8-6.5 16-13.9 23.5a3 3 0 0 1-4.2 0Z')],
    ink: [fill(round(24, 20, 6))],
  },
  globe: {
    glass: [disc],
    ink: [line('M6.8 24h34.4M24 7c4.9 4.7 7.8 10.2 7.8 17S28.9 36.3 24 41c-4.9-4.7-7.8-10.2-7.8-17S19.1 11.7 24 7Z', 3.2)],
  },
  link: {
    glass: [line('M31.6 24.9 38 18.5A6 6 0 0 0 29.5 10l-6.4 6.4a6 6 0 0 0 8.5 8.5Z', 6.6)],
    ink: [line('M18.5 38l6.4-6.4a6 6 0 0 0-8.5-8.5L10 29.5A6 6 0 0 0 18.5 38Z', 4.6)],
  },
  weather: { glass: cloud, ink: [fill(round(36, 13, 8.5))] },
  download: {
    glass: [fill(box(5, 27, 38, 16.5, 8))],
    ink: [line('M24 5v25M14.5 20.5 24 30l9.5-9.5', 4.6)],
  },
  upload: { glass: cloud, ink: [line('M24 44V21.5M16 29l8-8 8 8', 4.4)] },
  trash: {
    glass: [fill('M9.5 13h29l-2 25.5a6 6 0 0 1-6 5.5h-13a6 6 0 0 1-6-5.5Z')],
    ink: [line('M6.5 12.5h35M17.5 12V9A3.5 3.5 0 0 1 21 5.5h6A3.5 3.5 0 0 1 30.5 9v3', 4.2)],
  },
  pencil: {
    glass: [fill('M12.5 28.5 31.5 9.5a3.5 3.5 0 0 1 5 0l2 2a3.5 3.5 0 0 1 0 5l-19 19Z', 2.4)],
    ink: [fill('M7.5 40.5l2.6-9.5 6.9 6.9Z', 2.2), line('M28 42h13', 4.2)],
  },
  code: {
    glass: [line('M14 13 5 24l9 11', 7.5), line('M34 13l9 11-9 11', 7.5)],
    ink: [line('M28 8.5l-8 31', 4.4)],
  },
  terminal: {
    glass: [fill(box(4, 7, 40, 34, 8.5))],
    ink: [line('M13 17.5l6.5 6.5-6.5 6.5M25 31h9.5')],
  },
  cursor: {
    glass: [fill('M9.5 9.5 38 19.5l-12.5 5.5L20 37.5Z', 3.2)],
    ink: [line('M27.5 27.5 40 40', 6)],
  },
  monitor: {
    glass: [fill(box(4, 5.5, 40, 29.5, 8))],
    ink: [line('M24 31v10M15 42h18', 4.4)],
  },
  database: {
    glass: [fill('M24 4c9.5 0 17 3.3 17 8.5v23c0 5.2-7.5 8.5-17 8.5S7 40.7 7 35.5v-23C7 7.3 14.5 4 24 4Z')],
    ink: [line('M10 15.5c2.7 2.8 7.9 4.3 14 4.3s11.3-1.5 14-4.3M10 28c2.7 2.8 7.9 4.3 14 4.3S35.3 30.8 38 28', 3.4)],
  },
  layers: {
    glass: [fill('M24 7l17.5 9.5L24 26 6.5 16.5Z', 2.8)],
    ink: [line('M6 25l18 9.7L42 25M6 33.8l18 9.7 18-9.7')],
  },
  chart: {
    glass: [fill(box(4.5, 23, 11, 20.5, 5)), fill(box(18.5, 4.5, 11, 39, 5))],
    ink: [fill(box(32.5, 14, 11, 29.5, 5))],
  },
  pie: {
    glass: [fill('M20.5 8.5A17 17 0 1 0 39.5 27.5H22.5a2 2 0 0 1-2-2Z', 1.8)],
    ink: [fill('M28.5 6.5a15 15 0 0 1 13 13H28.5Z', 2.2)],
  },
  card: {
    glass: [fill(box(4, 9, 40, 30, 8))],
    ink: [fill('M4 16h40v6.5H4Z'), line('M12 31h7', 3.8)],
  },
  bag: {
    glass: [fill('M12 15h24a4.5 4.5 0 0 1 4.5 4l1.9 18.5a6 6 0 0 1-6 6.5H11.6a6 6 0 0 1-6-6.5L7.5 19a4.5 4.5 0 0 1 4.5-4Z')],
    ink: [line('M16 21v-7a8 8 0 0 1 16 0v7', 4.4)],
  },
  gift: {
    glass: [fill(box(5.5, 17, 37, 27, 7))],
    ink: [line('M24 15v29', 5), line('M24 15.5C21.5 6 12 4 11.5 10c-.3 4 5.5 5.5 12.5 5.5S36.8 14 36.5 10C36 4 26.5 6 24 15.5Z')],
  },
  sun: {
    glass: [fill(round(24, 24, 12))],
    ink: [line('M24 4.5v3M24 40.5v3M4.5 24h3M40.5 24h3M10.2 10.2l2.1 2.1M35.7 35.7l2.1 2.1M10.2 37.8l2.1-2.1M35.7 12.3l2.1-2.1', 4.4)],
  },
  moon: {
    glass: [fill('M20 6.5A18.5 18.5 0 1 0 41.5 28 15 15 0 0 1 20 6.5Z', 1.5)],
    ink: [fill(spark(35.5, 12.5, 7.5), 0.8)],
  },
  bolt: {
    glass: [disc],
    ink: [fill('M26.5 12 15.5 26H23l-1.5 10.5 11-14H25Z', 1.4)],
  },
  bulb: {
    glass: [fill('M24 4a15.5 15.5 0 0 1 9.7 27.6c-1.7 1.4-2.7 2.7-2.7 4.4a2 2 0 0 1-2 2H19a2 2 0 0 1-2-2c0-1.7-1-3-2.7-4.4A15.5 15.5 0 0 1 24 4Z')],
    ink: [line('M18.5 19.5l5.5 5 5.5-5M24 25v9', 3.2), line('M20 42.5h8', 4.4)],
  },
  flask: {
    glass: [fill('M18.5 7h11v10.5l10 18.3A4 4 0 0 1 36 41.7H12a4 4 0 0 1-3.5-5.9l10-18.3Z', 2.2)],
    ink: [fill('M15.5 28.5h17l5 9a2.5 2.5 0 0 1-2.2 3.7H12.7a2.5 2.5 0 0 1-2.2-3.7Z')],
  },
  hourglass: {
    glass: [fill('M12.5 4.5h23A3 3 0 0 1 38.5 7.5V10c0 7-5 10.5-10 14 5 3.5 10 7 10 14v2.5a3 3 0 0 1-3 3h-23a3 3 0 0 1-3-3V38c0-7 5-10.5 10-14-5-3.5-10-7-10-14V7.5a3 3 0 0 1 3-3Z')],
    ink: [fill('M16.5 14h15c-1.6 2.9-4.5 5-7.5 7-3-2-5.9-4.1-7.5-7Z', 0.6), fill('M14 39c0-5 5-8.5 10-8.5S34 34 34 39Z', 0.6)],
  },
  trophy: {
    glass: [fill('M12.5 4.5h23a3 3 0 0 1 3 3V17a14.5 14.5 0 0 1-29 0V7.5a3 3 0 0 1 3-3Z')],
    ink: [line('M24 29v12M15 42.5h18', 4.6), line('M11 10H5.5c0 7 2.5 10.5 7 11.5M37 10h5.5c0 7-2.5 10.5-7 11.5', 3.4)],
  },
  sparkle: { glass: [fill(spark(20.5, 26.5, 17), 1.5)], ink: [fill(spark(38, 10, 7), 0.8)] },
  coffee: {
    glass: [fill('M10 13h22a4 4 0 0 1 4 4v14A12 12 0 0 1 24 43H18A12 12 0 0 1 6 31V17a4 4 0 0 1 4-4Z')],
    ink: [line('M35 19h2.5a5.5 5.5 0 0 1 0 11H35', 4), fill('M10.5 24h21v6.5A8.5 8.5 0 0 1 23 39h-4a8.5 8.5 0 0 1-8.5-8.5Z'), line('M16 4.5v3M26 4.5v3', 3.6)],
  },
  check: { glass: [disc], ink: [line('M15.5 24.5l6 6 11-12.5', 4.4)] },
  plus: { glass: [disc], ink: [line('M24 14.5v19M14.5 24h19', 4.4)] },
  close: { glass: [disc], ink: [line('M17 17l14 14M31 17 17 31', 4.4)] },
  arrow: { glass: [disc], ink: [line('M14.5 24h19M25.5 15.5 34 24l-8.5 8.5', 4.4)] },
} satisfies Record<string, Drawing>

export type IconName = keyof typeof icons
export const iconNames = Object.keys(icons) as IconName[]
