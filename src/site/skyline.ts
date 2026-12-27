import type { Paint } from '../glass/surface'

/** The same made-up numbers every time, so the city never moves. */
function* dice(seed: number) {
  for (let n = seed; ; ) {
    n = (n * 16807) % 2147483647
    yield n / 2147483647
  }
}

const looks = {
  day: { sky: ['#c4c4c4', '#ececec'], far: '#c2c2c2', near: '#8f8f8f', dark: '#7d7d7d', lit: '#7d7d7d', disc: '#ffffff', ground: '#6f6f6f' },
  night: { sky: ['#050505', '#262626'], far: '#1f1f1f', near: '#0f0f0f', dark: '#1c1c1c', lit: '#f4f4f4', disc: '#e6e6e6', ground: '#000000' },
}

/** A city in greys, by day or by night. Every window is in the same place in both. */
export const skyline =
  (time: keyof typeof looks): Paint =>
  (ctx, { width, height }) => {
    const look = looks[time]
    const roll = dice(7)
    const next = () => roll.next().value as number
    const sky = ctx.createLinearGradient(0, 0, 0, height)
    sky.addColorStop(0, look.sky[0])
    sky.addColorStop(1, look.sky[1])
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = look.disc
    ctx.beginPath()
    ctx.arc(width * 0.7, height * 0.26, height * 0.085, 0, Math.PI * 2)
    ctx.fill()

    const unit = height / 100
    ctx.fillStyle = look.far
    for (let x = -unit * 2; x < width; ) {
      const w = unit * (9 + next() * 11)
      const h = unit * (26 + next() * 26)
      ctx.fillRect(x, height - h, w + 1, h)
      x += w
    }
    for (let x = -unit; x < width; ) {
      const w = unit * (12 + Math.floor(next() * 4) * 4)
      const h = unit * (18 + Math.floor(next() * 9) * 5.5)
      ctx.fillStyle = look.near
      ctx.fillRect(x, height - h, w, h)
      if (next() > 0.6) ctx.fillRect(x + w / 2 - unit * 0.4, height - h - unit * 9, unit * 0.8, unit * 9)
      for (let wy = height - h + unit * 3; wy < height - unit * 8; wy += unit * 5.5) {
        for (let wx = x + unit * 2; wx < x + w - unit * 2.5; wx += unit * 4) {
          ctx.fillStyle = next() > 0.52 ? look.lit : look.dark
          ctx.fillRect(wx, wy, unit * 2, unit * 3)
        }
      }
      x += w + unit * (next() > 0.7 ? 3 : 0)
    }
    ctx.fillStyle = look.ground
    ctx.fillRect(0, height - unit * 3, width, unit * 3)
  }
