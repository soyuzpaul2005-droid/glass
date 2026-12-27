/**
 * Turns a flat drawing into the shape of a piece of glass.
 *
 * Picture a film stretched over the outline and blown up from below. It rises
 * steeply at the edge, rounds over, and levels off in the middle. Narrow parts come
 * out as round rods, wide parts as thick soft sheets, with no seams in between.
 */

/** One piece of a drawing, made on a square of 48 by 48. */
export type Part = {
  /** An SVG path. */
  d: string
  /** Draw it as a line this thick, with round ends, instead of filling it. */
  line?: number
  /** Push a filled edge out this far, which also rounds its corners. */
  grow?: number
}

export const artboard = 48
const margin = 10
/** One mould covers the artboard and a margin around it, in this many cells each way. */
export const span = artboard + margin * 2
export const cells = 128
/** Glass stops rising about this far in from the edge. */
export const reach = 5.5

const paths = new Map<string, Path2D>()

/** Draws a drawing in the current fill and stroke colour. */
export function drawParts(ctx: CanvasRenderingContext2D, parts: readonly Part[]) {
  ctx.lineCap = ctx.lineJoin = 'round'
  for (const { d, line, grow } of parts) {
    const path = paths.get(d) ?? new Path2D(d)
    paths.set(d, path)
    if (!line) ctx.fill(path, 'evenodd')
    if (!line && !grow) continue
    ctx.lineWidth = line ?? grow! * 2
    ctx.stroke(path)
  }
}

// The outline is measured on a grid twice as fine as the mould itself.
const fine = cells * 2
const far = 1e20

/** Squared distance to the nearest zero along one line of the grid (Felzenszwalb and Huttenlocher). */
function sweep(grid: Float64Array, start: number, stride: number, f: Float64Array, v: Int32Array, z: Float64Array) {
  for (let q = 0; q < fine; q++) f[q] = grid[start + q * stride]
  v[0] = 0
  z[0] = -Infinity
  z[1] = Infinity
  let k = 0
  for (let q = 1; q < fine; q++) {
    let cross = 0
    for (;;) {
      const r = v[k]
      cross = (f[q] - f[r] + q * q - r * r) / (2 * (q - r))
      if (cross > z[k]) break
      k--
    }
    k++
    v[k] = q
    z[k] = cross
    z[k + 1] = Infinity
  }
  k = 0
  for (let q = 0; q < fine; q++) {
    while (z[k + 1] < q) k++
    const r = v[k]
    grid[start + q * stride] = (q - r) * (q - r) + f[r]
  }
}

function spread(grid: Float64Array) {
  const f = new Float64Array(fine)
  const v = new Int32Array(fine)
  const z = new Float64Array(fine + 1)
  for (let x = 0; x < fine; x++) sweep(grid, x, fine, f, v, z)
  for (let y = 0; y < fine; y++) sweep(grid, y * fine, 1, f, v, z)
}

let sheet: CanvasRenderingContext2D | null = null

/** Signed distance to the outline, in artboard units. Negative inside. */
function measure(parts: readonly Part[]) {
  if (!sheet) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = fine
    sheet = canvas.getContext('2d', { willReadFrequently: true })!
  }
  const scale = fine / span
  sheet.setTransform(1, 0, 0, 1, 0, 0)
  sheet.clearRect(0, 0, fine, fine)
  sheet.setTransform(scale, 0, 0, scale, margin * scale, margin * scale)
  drawParts(sheet, parts)
  const { data } = sheet.getImageData(0, 0, fine, fine)

  const outside = new Float64Array(fine * fine)
  const inside = new Float64Array(fine * fine)
  for (let i = 0; i < outside.length; i++) {
    const cover = data[i * 4 + 3] / 255
    outside[i] = cover === 0 ? far : Math.max(0.5 - cover, 0) ** 2
    inside[i] = cover === 1 ? far : Math.max(cover - 0.5, 0) ** 2
  }
  spread(outside)
  spread(inside)

  const at = (i: number) => Math.sqrt(outside[i]) - Math.sqrt(inside[i])
  const distance = new Float32Array(cells * cells)
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const i = (y * fine + x) * 2
      distance[y * cells + x] = (at(i) + at(i + 1) + at(i + fine) + at(i + fine + 1)) / 4 / scale
    }
  }
  return distance
}

/** Four numbers per cell: distance to the edge, height of the film, and its slope in x and y. */
function cast(parts: readonly Part[]) {
  const distance = measure(parts)
  const cell = span / cells
  const sides = [-1, 1, -cells, cells]
  /** How far along the way from an inside cell to an outside one the edge lies. */
  const edge = (i: number, n: number) => Math.max(distance[i] / (distance[i] - distance[n]), 0.05)

  const film = new Float32Array(cells * cells)
  const weight = new Float32Array(cells * cells)
  const within: number[] = []
  for (let y = 1; y < cells - 1; y++) {
    for (let x = 1; x < cells - 1; x++) {
      const i = y * cells + x
      if (distance[i] >= 0) continue
      within.push(i)
      let sum = (cell / reach) ** 2
      for (const side of sides) sum += distance[i + side] < 0 ? 1 : 1 / edge(i, i + side)
      weight[i] = 1 / sum
    }
  }
  const push = cell * cell
  for (let round = 0; round < 110; round++) {
    for (const i of within) {
      film[i] += 1.8 * ((film[i - 1] + film[i + 1] + film[i - cells] + film[i + cells] + push) * weight[i] - film[i])
    }
  }

  const map = new Float32Array(cells * cells * 4)
  const known = new Uint8Array(cells * cells)
  for (let i = 0; i < distance.length; i++) map[i * 4] = distance[i]
  for (const i of within) {
    // Past the edge the film would dip below zero by as much as it rises on this side.
    const [l, r, t, b] = sides.map((side) => {
      if (distance[i + side] < 0) return film[i + side]
      const share = edge(i, i + side)
      return (-film[i] * (1 - share)) / share
    })
    map.set([film[i], (r - l) / (2 * cell), (b - t) / (2 * cell)], i * 4 + 1)
    known[i] = 1
  }

  // Carry it a few cells past the edge, so reading between cells stays smooth there.
  const band: number[] = []
  for (let y = 1; y < cells - 1; y++) {
    for (let x = 1; x < cells - 1; x++) {
      const i = y * cells + x
      if (distance[i] >= 0 && distance[i] < cell * 4) band.push(i)
    }
  }
  band.sort((a, b) => distance[a] - distance[b])
  for (const i of band) {
    const sum = [0, 0, 0]
    let total = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const n = i + dy * cells + dx
        if (!known[n]) continue
        const share = 1 / (dx * dx + dy * dy)
        const [height, sx, sy] = map.subarray(n * 4 + 1, n * 4 + 4)
        sum[0] += (height - (sx * dx + sy * dy) * cell) * share
        sum[1] += sx * share
        sum[2] += sy * share
        total += share
      }
    }
    if (!total) continue
    map.set(sum.map((value) => value / total), i * 4 + 1)
    known[i] = 1
  }
  return map
}

const molds = new WeakMap<readonly Part[], Float32Array>()

/** Casting takes a few milliseconds, so every drawing is only cast once. */
export function moldOf(parts: readonly Part[]) {
  const known = molds.get(parts) ?? cast(parts)
  molds.set(parts, known)
  return known
}

export const isCast = (parts: readonly Part[]) => molds.has(parts)

/** Casts drawings one at a time while the page has nothing else to do. Returns a way to stop. */
export function castAhead(drawings: readonly (readonly Part[])[]) {
  let timer = 0
  let next = 0
  // Safari can't tell when it is idle, so there it just leaves room in between.
  const wait = () => (timer = window.requestIdleCallback ? window.requestIdleCallback(work) : window.setTimeout(work, 80))
  const work = () => {
    while (next < drawings.length && isCast(drawings[next])) next++
    if (next === drawings.length) return
    moldOf(drawings[next])
    wait()
  }
  wait()
  return () => (window.cancelIdleCallback ? window.cancelIdleCallback(timer) : clearTimeout(timer))
}
