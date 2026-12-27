import { artboard, cells, moldOf, type Part } from './mold'
import { fragments, MAX_SHAPES, vertex } from './shader'

export type Shape = {
  /** Centre, in CSS pixels from the top left of the host element. */
  x: number
  y: number
  width: number
  height: number
  /** Corner radius. Half the short side when left out. */
  radius?: number
  /** Width of the curved edge. Never wider than the radius. */
  bevel?: number
  /** How far the glass stands up from its flat bottom. */
  rise?: number
  /**
   * Cast the glass in the shape of a drawing instead of a rounded box. The drawing's
   * artboard is laid over the square `width`, and `rise` is then how thick the glass
   * is for its width, usually just under 1. These pieces don't merge.
   */
  parts?: readonly Part[]
}

export type Material = {
  /** Distance between the glass and the paper. More distance bends more. */
  gap: number
  /** Index of refraction. Window glass is about 1.5. */
  ior: number
  /** Blur of a sandblasted surface, in CSS pixels. */
  frost: number
  /** Distance at which neighbouring pieces start to flow together. */
  merge: number
  /** 2 is a round edge. Higher is flatter on top with a tighter turn. */
  profile: number
  shadow: number
}

export const defaultMaterial: Material = { gap: 14, ior: 1.5, frost: 0, merge: 0, profile: 2, shadow: 1 }

export type Paper = { canvas: HTMLCanvasElement; width: number; height: number; version: number }

type Job = {
  /** Size of the area to draw, in CSS pixels. */
  width: number
  height: number
  dpr: number
  /** Where that area starts on the paper, and where the host starts inside the area. */
  offset: [number, number]
  origin: [number, number]
  paper: Paper
  shapes: Shape[]
  material: Material
  light: [number, number, number]
}

const uniformNames = [
  'uPaper', 'uPaperSize', 'uOffset', 'uDpr', 'uTop', 'uGrid', 'uCount', 'uBox', 'uForm', 'uMold', 'uCast',
  'uMerge', 'uGap', 'uIor', 'uFrost', 'uProfile', 'uShadow', 'uFine', 'uLight',
] as const

type Kind = keyof typeof fragments
type Program = { program: WebGLProgram; at: Record<(typeof uniformNames)[number], WebGLUniformLocation | null> }

/** One WebGL context shared by every piece of glass on the page. */
class Renderer {
  readonly canvas = document.createElement('canvas')
  private gl: WebGL2RenderingContext
  private built!: Record<Kind, WebGLProgram>
  private background: { COMPLETION_STATUS_KHR: number } | null = null
  private programs: Partial<Record<Kind, Program>> = {}
  private textures = new Map<HTMLCanvasElement, { texture: WebGLTexture; version: number }>()
  private molds = new Map<readonly Part[], WebGLTexture>()
  private boxes = new Float32Array(MAX_SHAPES * 4)
  private forms = new Float32Array(MAX_SHAPES * 3)

  constructor(onRestore: () => void) {
    const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
    if (!gl) throw new Error('WebGL 2 is not available')
    this.gl = gl
    this.setUp()
    this.canvas.addEventListener('webglcontextlost', (event) => event.preventDefault())
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.textures.clear()
      this.molds.clear()
      this.programs = {}
      this.setUp()
      onRestore()
    })
  }

  private setUp() {
    const { gl } = this
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    this.background = gl.getExtension('KHR_parallel_shader_compile')
    this.built = { boxes: this.build('boxes'), mold: this.build('mold') }
  }

  /** Hands a program to the driver, which can compile it while the page goes on. */
  private build(kind: Kind) {
    const { gl } = this
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragments[kind]]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.bindAttribLocation(program, 0, 'corner')
    gl.linkProgram(program)
    return program
  }

  /** False while the driver is still compiling. Drawing then would freeze the page until it is done. */
  isReady(kind: Kind) {
    if (this.programs[kind]) return true
    const { gl, background } = this
    if (background && !gl.isContextLost() && !gl.getProgramParameter(this.built[kind], background.COMPLETION_STATUS_KHR)) return false
    this.programOf(kind)
    return true
  }

  /** Asking how a program came out means waiting for it, so that only happens when it is needed. */
  private programOf(kind: Kind) {
    const known = this.programs[kind]
    if (known) return known
    const { gl } = this
    const program = this.built[kind]
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      const reasons = [...(gl.getAttachedShaders(program) ?? []).map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)]
      throw new Error(reasons.filter(Boolean).join('\n') || 'Shader failed')
    }
    const at = Object.fromEntries(uniformNames.map((name) => [name, gl.getUniformLocation(program, name)])) as Program['at']
    return (this.programs[kind] = { program, at })
  }

  private smoothEdges(filter: number) {
    const { gl } = this
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }

  private useMold(parts: readonly Part[]) {
    const { gl } = this
    gl.activeTexture(gl.TEXTURE1)
    const known = this.molds.get(parts)
    const texture = known ?? gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    if (!known) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, cells, cells, 0, gl.RGBA, gl.FLOAT, moldOf(parts))
      this.smoothEdges(gl.LINEAR)
      this.molds.set(parts, texture)
    }
    gl.activeTexture(gl.TEXTURE0)
  }

  private usePaper({ canvas, version }: Paper) {
    const { gl } = this
    const known = this.textures.get(canvas)
    const texture = known?.texture ?? gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    if (known?.version === version) return
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
    gl.generateMipmap(gl.TEXTURE_2D)
    this.smoothEdges(gl.LINEAR_MIPMAP_LINEAR)
    this.textures.set(canvas, { texture, version })
  }

  release(canvas: HTMLCanvasElement) {
    const known = this.textures.get(canvas)
    if (known) this.gl.deleteTexture(known.texture)
    this.textures.delete(canvas)
  }

  /** Drivers finish a program on its first draw, which takes long enough to stall a scroll. This gets it over with. */
  warmUp() {
    if (!this.isReady('mold')) return void window.setTimeout(() => this.warmUp(), 100)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    // Without a context there is nothing to upload.
    canvas.getContext('2d')
    const dot: Shape = { parts: [{ d: 'M24 24h.1', line: 20 }], x: 4, y: 4, width: 8, height: 8, rise: 1 }
    this.draw({ width: 8, height: 8, dpr: 1, offset: [0, 0], origin: [0, 0], paper: { canvas, width: 1, height: 1, version: 1 }, shapes: [dot], material: defaultMaterial, light: [0, 0, 1] })
    this.release(canvas)
  }

  /** Draws the glass onto this.canvas, top left. Copy it out before the next draw. */
  draw({ width, height, dpr, offset, origin, paper, shapes, material, light }: Job) {
    const { gl, boxes, forms } = this
    const w = Math.round(width * dpr)
    const h = Math.round(height * dpr)
    if (this.canvas.width < w) this.canvas.width = w
    if (this.canvas.height < h) this.canvas.height = h

    this.usePaper(paper)
    gl.viewport(0, this.canvas.height - h, w, h)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0, this.canvas.height - h, w, h)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    const ready = new Set<Kind>()
    const use = (kind: Kind) => {
      const { program, at } = this.programOf(kind)
      gl.useProgram(program)
      if (ready.has(kind)) return at
      ready.add(kind)
      gl.uniform1i(at.uPaper, 0)
      gl.uniform1i(at.uMold, 1)
      gl.uniform2f(at.uPaperSize, paper.width, paper.height)
      gl.uniform2f(at.uOffset, offset[0], offset[1])
      gl.uniform1f(at.uDpr, dpr)
      gl.uniform1f(at.uTop, this.canvas.height)
      gl.uniform1i(at.uGrid, dpr >= 1.75 ? 2 : 3)
      gl.uniform1f(at.uMerge, material.merge)
      gl.uniform1f(at.uGap, material.gap)
      gl.uniform1f(at.uIor, material.ior)
      gl.uniform1f(at.uFrost, material.frost)
      gl.uniform1f(at.uProfile, material.profile)
      gl.uniform1f(at.uShadow, material.shadow)
      gl.uniform1f(at.uFine, 1)
      gl.uniform3f(at.uLight, ...light)
      return at
    }

    // Pieces that flow together have to be worked out together. Loose ones are drawn
    // one at a time, each only touching its own patch, so a big grid stays cheap.
    const lift = material.gap / (1 + material.gap / 60)
    const tallest = Math.max(...shapes.map(({ rise, width, height }) => rise ?? Math.min(width, height) * 0.4), 0)
    // As far as a shadow gets: how far it is thrown, plus how soft it is.
    const reach = 1.35 * (lift + tallest * 0.4) + 2.4 * (6 + lift * 0.75) + 2
    const flowing = material.merge > 0 && !shapes.some(({ parts }) => parts)
    const groups = flowing ? [shapes.slice(0, MAX_SHAPES)] : shapes.map((shape) => [shape])
    for (const group of groups) {
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
      group.forEach((s, i) => {
        const half = Math.min(s.width, s.height) / 2
        const radius = Math.min(s.radius ?? half, half)
        const x = s.x + origin[0]
        const y = s.y + origin[1]
        boxes.set([x, y, s.width / 2, s.height / 2], i * 4)
        forms.set([radius, Math.max(Math.min(s.bevel ?? radius, radius), 1), s.rise ?? radius * 0.8], i * 3)
        left = Math.min(left, x - s.width / 2 - reach)
        right = Math.max(right, x + s.width / 2 + reach)
        top = Math.min(top, y - s.height / 2 - reach)
        bottom = Math.max(bottom, y + s.height / 2 + reach)
      })
      const x0 = Math.max(Math.floor(left * dpr), 0)
      const x1 = Math.min(Math.ceil(right * dpr), w)
      const y0 = Math.max(Math.floor(top * dpr), 0)
      const y1 = Math.min(Math.ceil(bottom * dpr), h)
      if (x1 <= x0 || y1 <= y0) continue
      gl.scissor(x0, this.canvas.height - y1, x1 - x0, y1 - y0)

      const [{ parts, width: size, rise = 0.9 }] = group
      if (parts) {
        this.useMold(parts)
        const at = use('mold')
        gl.uniform4f(at.uCast, boxes[0], boxes[1], size / artboard, rise)
        // Small icons need finer shadows than large panes.
        gl.uniform1f(at.uFine, Math.min(size / 110, 1))
      } else {
        const at = use('boxes')
        gl.uniform1i(at.uCount, group.length)
        gl.uniform4fv(at.uBox, boxes)
        gl.uniform3fv(at.uForm, forms)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    return { w, h }
  }
}

let shared: Renderer | null | undefined
const onRestored = new Set<() => void>()

/** The shared renderer, or null where WebGL 2 is missing or blocked. */
export function getRenderer() {
  if (shared === undefined) {
    try {
      const renderer = new Renderer(() => onRestored.forEach((redraw) => redraw()))
      shared = renderer
      // Safari can't tell when it is idle.
      if (window.requestIdleCallback) window.requestIdleCallback(() => renderer.warmUp())
      else window.setTimeout(() => renderer.warmUp(), 300)
    } catch (error) {
      console.warn('Glass falls back to a flat look:', error)
      shared = null
    }
  }
  return shared
}

/** Whether glass of these shapes can be drawn right now. Without WebGL it always can, in the flat look. */
export function canDraw(shapes: readonly Shape[]) {
  const renderer = getRenderer()
  if (!renderer) return true
  try {
    return (!shapes.some(({ parts }) => parts) || renderer.isReady('mold')) && (shapes.every(({ parts }) => parts) || renderer.isReady('boxes'))
  } catch (error) {
    console.warn('Glass falls back to a flat look:', error)
    shared = null
    return true
  }
}

export function whenRestored(redraw: () => void) {
  onRestored.add(redraw)
  return () => void onRestored.delete(redraw)
}
