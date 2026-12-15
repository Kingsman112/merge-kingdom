export function seeded(seed: number) {
  let state = seed | 0
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
}

export class Pixels {
  el: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  constructor(w: number, h: number) {
    this.el = document.createElement('canvas')
    this.el.width = w
    this.el.height = h
    this.ctx = this.el.getContext('2d')!
    this.ctx.imageSmoothingEnabled = false
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    this.ctx.fillStyle = c
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  dot(x: number, y: number, c: string) {
    this.rect(x, y, 1, 1, c)
  }
  line(x: number, y: number, x1: number, y1: number, c: string, size = 1) {
    const steps = Math.ceil(Math.max(Math.abs(x - x1), Math.abs(y - y1), 1))
    for (let i = 0; i <= steps; i++)
      this.rect(x + ((x1 - x) * i) / steps, y + ((y1 - y) * i) / steps, size, size, c)
  }
  oval(x: number, y: number, rx: number, ry: number, c: string) {
    for (let i = -Math.floor(ry); i <= ry; i++) {
      const w = Math.round(rx * Math.sqrt(1 - (i * i) / (ry + 0.25) ** 2))
      this.rect(x - w, y + i, w * 2 + 1, 1, c)
    }
  }
  // Scanline fill keeps even long, shallow edges on the pixel grid.
  poly(coords: number[], c: string) {
    const ys = coords.filter((_, i) => i % 2)
    for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const edges: number[] = []
      for (let i = 0, j = coords.length - 2; i < coords.length; j = i, i += 2) {
        const y0 = coords[j + 1],
          y1 = coords[i + 1]
        if (y0 > y !== y1 > y) edges.push(coords[j] + ((y - y0) * (coords[i] - coords[j])) / (y1 - y0))
      }
      edges.sort((a, b) => a - b)
      for (let i = 0; i < edges.length; i += 2)
        this.rect(Math.round(edges[i]), y, Math.round(edges[i + 1]) - Math.round(edges[i]) + 1, 1, c)
    }
  }
  put(p: Pixels, x: number, y: number) {
    this.ctx.drawImage(p.el, Math.round(x), Math.round(y))
  }
  stamp(x: number, y: number, rows: string[], palette: Record<string, string> | string[]) {
    rows.forEach((row, j) =>
      [...row].forEach((key, i) => {
        const c = Array.isArray(palette) ? palette[Number(key)] : palette[key]
        if (c) this.dot(x + i, y + j, c)
      }),
    )
  }
  edge(c: string, depth = 1) {
    const { width: w, height: h } = this.el
    const image = new Pixels(w, h)
    image.put(this, 0, 0)
    for (let x = -depth; x <= depth; x++)
      for (let y = -depth; y <= depth; y++)
        if (x * x + y * y <= depth * depth + 0.5) this.put(image, x, y)
    this.ctx.globalCompositeOperation = 'source-in'
    this.rect(0, 0, w, h, c)
    this.ctx.globalCompositeOperation = 'source-over'
    this.put(image, 0, 0)
    return this
  }
  url() {
    return this.el.toDataURL()
  }
}

export function glint(p: Pixels, x: number, y: number, n: number, c: string) {
  p.rect(x - n, y, n * 2 + 1, 1, c)
  p.rect(x, y - n, 1, n * 2 + 1, c)
  if (n > 1) p.rect(x - 1, y - 1, 3, 3, c)
  p.dot(x, y, '#fffde2')
}
