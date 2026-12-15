import { Pixels, seeded, glint } from './pixel.ts'

function palace(p: Pixels, x: number, y: number) {
  const shade = '#585d91',
    brick = '#bba7aa',
    light = '#ffedce',
    sun = '#fffadd'
  function tower(u: number, h: number, w: number, conical = true) {
    const v = y - h
    p.rect(u - w, v, w * 2 + 1, h, shade)
    p.rect(u - w + 1, v, w * 2 - 1, h, brick)
    p.rect(u - w + 1, v, w + 1, h, light)
    p.rect(u - w + 1, v, 2, h, sun)
    for (let j = 7; j < h - 2; j += 8) {
      p.rect(u - 1, v + j, 2, 4, shade)
      if (w > 5) p.rect(u + 4, v + j, 1, 4, shade)
      p.rect(u - w + 2, v + j + 5, 2, 1, brick)
    }
    p.rect(u - w - 1, v, w * 2 + 3, 4, shade)
    p.rect(u - w - 1, v, w * 2 + 2, 3, brick)
    p.rect(u - w - 1, v, w + 2, 3, sun)
    if (!conical) {
      for (let i = -w - 1; i <= w; i += 3) {
        p.rect(u + i, v - 2, 2, 3, brick)
        p.rect(u + i, v - 2, 1, 3, sun)
      }
      return
    }
    const t = v - 3 * w - 2
    p.rect(u, t - 9, 1, 12, shade)
    p.poly(
      [u + 1, t - 9, u + 6, t - 9, u + 10, t - 7, u + 7, t - 6, u + 10, t - 4, u + 1, t - 5],
      '#eb4f48',
    )
    p.rect(u + 1, t - 9, 4, 1, '#ffb148')
    p.poly([u, t, u + w - 1, v - 5, u + w + 3, v + 1, u - w - 3, v + 1, u - w + 1, v - 5], '#534677')
    p.poly([u, t, u + 2, v, u - w - 2, v, u - w + 1, v - 5], '#b73f5a')
    p.poly([u, t, u - 2, v - 2, u - w - 1, v - 1], '#ff7151')
    p.dot(u, t - 10, '#fff291')
    p.rect(u - w + 1, v + 1, w + 1, 1, light)
  }
  tower(x + 10, 43, 4)
  tower(x - 12, 42, 4)
  tower(x, 54, 6)
  p.rect(x - 17, y - 32, 34, 32, shade)
  p.rect(x - 15, y - 30, 30, 30, brick)
  p.rect(x - 16, y - 30, 23, 30, light)
  for (let i = -16; i <= 15; i += 4) p.rect(x + i, y - 34, 3, 5, sun)
  for (let i = -10; i <= 10; i += 5) {
    p.rect(x + i, y - 25, 2, 6, shade)
    p.dot(x + i, y - 26, shade)
  }
  tower(x + 20, 25, 5)
  tower(x - 19, 29, 5)
  tower(x - 26, 14, 4, false)
  p.rect(x - 17, y - 14, 34, 14, brick)
  p.rect(x - 17, y - 13, 30, 13, light)
  for (let i = -17; i <= 15; i += 4) p.rect(x + i, y - 16, 3, 4, sun)
  tower(x - 9, 15, 4, false)
  tower(x + 9, 15, 4, false)
  p.oval(x, y - 6, 3, 4, shade)
  p.rect(x - 3, y - 5, 7, 6, shade)
  p.rect(x - 2, y - 4, 4, 4, '#714764')
}

export function landscape(w: number, h: number, land: number) {
  const W = w,
    H = h
  const p = new Pixels(w, h)
  const r = seeded(8731)
  const int = (n: number) => Math.floor(r() * n)
  const gradient = p.ctx.createLinearGradient(0, 0, 0, h * 0.55)
  gradient.addColorStop(0, '#479eed')
  gradient.addColorStop(0.46, '#80d9ff')
  gradient.addColorStop(0.94, '#ffeeb9')
  p.ctx.fillStyle = gradient
  p.ctx.fillRect(0, 0, W, H)
  // Small cloud banks have scalloped tops and stepped, flat bases.
  function cloud(x: number, y: number, s: number) {
    const banks = [
      [0, 0, 29, 4],
      [-16, -3, 10, 5],
      [-13, -7, 8, 7],
      [0, -8, 10, 12],
      [10, -6, 6, 6],
      [18, -2, 6, 6],
      [21, -1, 9, 3],
    ]
    for (const [u, v, a, b] of banks) p.oval(x + u * s, y + v * s, a * s, b * s, '#c6eaff')
    for (const [u, v, a, b] of banks) p.oval(x + (u - 2) * s, y + (v - 2) * s, a * s, b * s, '#fffef0')
    p.rect(x - 36 * s, y + 1, 67 * s, 2 * s, '#fffef0')
    p.rect(x - 16 * s, y + 3 * s, 49 * s, s, '#b6e3fd')
    for (const [dx, dy, rx] of [
      [-19, 0, 7],
      [-9, -1, 5],
      [-3, 1, 6],
      [22, 0, 6],
    ]) {
      p.oval(x + dx * s, y + dy * s, rx * s, 2 * s, '#e4f5ff')
      p.rect(x + (dx - rx - 1) * s, y + dy * s + 1, rx * 3 * s, 1, '#d6efff')
    }
    p.rect(x + 31 * s, y + 1, 9 * s, s, '#fffef0')
  }
  for (let i = 0; i < 18; i++) p.rect(int(w), 15 + int(100), 2 + int(18), 1, '#ffffff55')
  cloud(w * 0.04, 55, 1.4)
  cloud(w * 0.23, 82, 1.6)
  cloud(w * 0.71, 52, 0.88)
  cloud(w * 0.88, 76, 1.82)
  for (let x = -10; x < w + 45; x += 30 + int(35)) cloud(x, 105 + int(23), 1 + int(2))
  for (const [u, v] of [
    [0.134, 63],
    [0.16, 55],
    [0.178, 71],
    [0.792, 75],
    [0.815, 65],
  ]) {
    const x = Math.floor(u * w)
    p.line(x - 3, v - 1, x, v + 1, '#4672a2')
    p.line(x, v + 1, x + 3, v - 1, '#4672a2')
  }
  // Faceted mountains
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -20; x < W + 65; x += 30 + int(40)) {
      const y = (layer ? 125 : 90) + int(35),
        a = 38 + int(45)
      const shadow = layer ? '#568abb' : '#79b3df',
        sun = layer ? '#74b9d3' : '#a5dbf2'
      p.poly([x - a, 195, x - a * 0.3, y + 25, x, y, x + a * 0.28, y + 21, x + a, 195], shadow)
      p.poly(
        [
          x - a,
          195,
          x - a * 0.3,
          y + 25,
          x,
          y,
          x - 3,
          y + 22,
          x - 13,
          y + 33,
          x - 10,
          y + 33,
          x - 22,
          y + 63,
          x - 15,
          y + 55,
          x - 26,
          195,
        ],
        sun,
      )
      if (!layer) {
        p.poly(
          [
            x - a * 0.29,
            y + 25,
            x,
            y,
            x + a * 0.27,
            y + 21,
            x + 7,
            y + 16,
            x + 5,
            y + 19,
            x - 2,
            y + 11,
            x - 9,
            y + 24,
            x - 9,
            y + 18,
          ],
          '#e7faff',
        )
        p.poly([x, y, x + a * 0.27, y + 21, x + 7, y + 16, x + 5, y + 19, x, y + 11], '#c6ecff')
      }
    }
  }
  function pine(x: number, y: number, size: number, color: string, lit: string) {
    p.rect(x - 1, y - size * 0.65, 2, size * 0.65, color)
    for (let i = 0; i < 4; i++) {
      const u = Math.ceil(size * (0.08 + 0.03 * i)),
        v = y - size + i * size * 0.17
      p.poly([x, v, x + u, v + size * 0.34, x - u, v + size * 0.34], color)
      p.poly([x, v, x, v + size * 0.27, x - u, v + size * 0.34], lit)
    }
  }
  function ridge(x: number, base: number, a: number) {
    return Math.floor(
      base + a * (Math.sin(x / 51 + base) * 0.6 + Math.cos(x / 19) * 0.23 + Math.sin(x / 8) * 0.1),
    )
  }
  for (const [n, c] of ['#4e98ab', '#34888e', '#236671'].entries()) {
    for (let x = 0; x <= W; x++) {
      const y = ridge(x, 175 + n * 12, 16)
      p.rect(x, y, 1, H - y, c)
      if (r() < 0.31) pine(x, y + 3, int(7) + 5 + n * 2, c, c)
    }
  }
  // Water and distant reflections
  p.rect(0, 203, W, H - 203, '#46c2d5')
  p.rect(0, 203, W, 5, '#94ebe0')
  for (let i = 0; i < W; i++) {
    p.rect(int(W), 205 + int(62), int(13) + 1, 1, r() < 0.5 ? '#8bf3e2' : '#2aa3c4')
  }
  const cx = Math.min(Math.max(23, Math.round(W * 0.095)), 78)
  const cy = 157
  palace(p, cx, cy)
  function bluff(x0: number, x1: number, base: number, slope: number) {
    const water = Math.round(cx * 0.82)
    for (let x = x0; x <= x1; x++) {
      const y = Math.floor(
        base + Math.pow(Math.max(0, x - cx - 18) / 50, 1.5) * slope + Math.sin(x * 0.14) * 2,
      )
      p.rect(x, y, 1, 212 - y, '#295769')
      if (x % 5 === 0) {
        const n = int(13)
        p.rect(x, y + 2, 4, 20 + n, '#526783')
        p.rect(x, y + 5, 2, 16 + n, '#798599')
      }
      p.rect(x, y, 1, 7 + int(5), '#247259')
      p.rect(x, y - 2, 1, 5 + int(4), '#4aa848')
      p.rect(x, y - 3, 1, int(3) + 2, '#b2dd47')
      if ((x < cx - 20 || x > cx + 27) && r() < 0.2) pine(x, y, 6 + int(18), '#196065', '#218775')
    }
    p.oval(water, 178, 10, 12, '#203c57')
    p.oval(water, 178, 8, 10, '#133754')
    for (let i = -7; i <= 7; i++) {
      const height = 175 + Math.floor(Math.abs(i) * 0.55)
      p.rect(water + i, height, 1, 212 - height, i % 3 ? '#56c8e2' : '#a1fffb')
      p.rect(water + i, height, 1, 4 + int(12), '#d3fff3')
      p.oval(water + i, 211, 3, int(4) + 1, '#e4fff2')
    }
  }
  bluff(-6, cx + 68, 155, 40)
  // Near banks and their forests.
  for (let side = 0; side <= 1; side++) {
    const edge = side ? W : 0,
      sign = side ? -1 : 1
    for (let i = 0; i < W * 0.39; i++) {
      const x = edge + i * sign
      const y = side
        ? 181 + Math.floor(48 * Math.min(1, i / 115))
        : 218 + Math.floor(21 * Math.sin(i / 38))
      p.rect(x, y, 1, H - y, '#19555b')
      p.rect(x, y, 1, 5 + int(3), '#58a63b')
      p.rect(x, y, 1, 2, '#b5d755')
      if (int(5) === 0 && (side || i > cx + 24))
        pine(x, y + 2, 12 + int(side ? 37 : 24), '#164b53', '#267265')
    }
  }
  const dark = ['#0f3044', '#154852', '#146353', '#21804c', '#4ca941', '#79c735']
  const lit = ['#123f44', '#176340', '#278441', '#4aa537', '#80c830', '#c3e951']
  function foliage(x: number, y: number, n: number, pal: string[]) {
    p.oval(x, y, n, n * 0.69, pal[0])
    p.oval(x - 1, y - n * 0.12, n * 0.98, n * 0.56, pal[1])
    for (let i = 0; i < 14; i++) {
      const dx = (r() - 0.5) * n * 1.55,
        dy = (r() - 0.6) * n * 0.75
      const a = x + dx,
        b = y + dy
      const d = Math.floor(n * (0.21 + r() * 0.18))
      const k = dy > n * 0.04 ? 1 : 2
      p.oval(a, b, d, d * 0.76, pal[k - 1])
      p.oval(a - 1, b - d * 0.26, d * 0.88, d * 0.52, pal[k])
      p.rect(a - d * 0.62, b - d * 0.86, d * 0.9, d * 0.35, pal[k + 1])
      p.rect(a - d * 0.47, b - d * 0.94, d * 0.41, d * 0.23, pal[k + 2])
    }
    for (let i = 0; i < n; i++) {
      const a = x + (r() - 0.5) * n * 1.76,
        b = y + (r() - 0.93) * n * 0.65
      p.rect(a, b, 1 + int(3), 1 + int(2), pal[2 + int(4)])
    }
  }
  for (let x = -10; x < W + 8; x += 13)
    if (x > W - 76 || x < cx * 0.38) foliage(x, 217, 16 + int(9), dark)
  // A foreground oak frames the valley on the right.
  const bark = '#302442'
  p.poly(
    [
      W - 30,
      241,
      W - 14,
      213,
      W - 17,
      169,
      W - 47,
      134,
      W - 56,
      112,
      W - 28,
      143,
      W - 18,
      145,
      W - 28,
      85,
      W,
      49,
      W,
      244,
    ],
    bark,
  )
  p.poly(
    [
      W - 21,
      222,
      W - 11,
      199,
      W - 13,
      165,
      W - 34,
      147,
      W - 16,
      155,
      W - 16,
      124,
      W - 10,
      161,
      W - 5,
      152,
      W - 7,
      207,
    ],
    '#73403e',
  )
  p.poly([W - 8, 169, W - 30, 136, W - 76, 124, W - 84, 117, W - 27, 123, W, 155], bark)
  for (const [a, b, n] of [
    [20, 70, 39],
    [57, 98, 28],
    [83, 110, 19],
    [50, 119, 18],
    [0, 106, 37],
    [20, 101, 24],
    [37, 79, 31],
    [6, 47, 32],
  ])
    foliage(W - a, b, n, dark)
  for (let j = 0; j < 14; j++) {
    const x = W - int(85),
      y = 102 + int(24)
    p.rect(x, y, 1, 12 + int(12), dark[1])
    for (let k = 0; k < 7; k++) p.rect(x - 1 + int(3), y + int(22), 2, 3, dark[int(4)])
  }
  for (let i = 0; i < 15; i++) foliage(W - int(55), 75 + int(32), 9 + int(12), dark)
  for (let i = 0; i < 6; i++) foliage(W - int(44), 67 + int(12), 12 + int(8), lit)
  // Rolling meadow, little stones and wildflowers
  for (let x = 0; x < W; x++) {
    const slope = Math.floor(238 + 14 * Math.sin(x * 0.021) + 15 * Math.sin((x / W) * Math.PI))
    p.rect(x, slope, 1, H - slope, '#74bb36')
    p.rect(x, slope, 1, 6 + int(5), '#a3d93b')
    p.rect(x, slope + 17 + int(8), 1, 65, '#50a93b')
    for (let i = 0; i < 18; i++) {
      const y = slope + int(85)
      p.rect(x, y, 1 + int(4), 1, r() < 0.5 ? '#cae74555' : '#10634830')
    }
    if (r() < 0.2) {
      const y = slope + int(69)
      p.line(x - 2, y - 2, x, y, '#388631')
      p.line(x, y, x + 2, y - 3, '#3c9132')
    }
  }
  for (let x = -5; x < W + 16; x += 10) {
    const y = 288 + Math.sin((Math.PI * x) / W) * 34 + 11 * Math.sin(x / 29)
    foliage(x, y, 10 + int(16), lit)
    foliage(x, y + 21, 17 + int(20), dark)
  }
  for (let i = 0; i < W / 2; i++) {
    const x = int(W),
      y = 263 + int(60) + Math.round(Math.sin((Math.PI * x) / W) * 9)
    const color = ['#ff8771', '#ffe53a', '#fff7de', '#ff9e3f', '#ffb0c8'][int(5)]
    const tall = y > 284
    p.line(x, y, x - 1, y + (tall ? 6 : 3), '#236339')
    if (tall) {
      p.rect(x - 2, y, 5, 2, color)
      p.rect(x, y - 2, 2, 6, color)
      p.rect(x, y, 2, 2, '#f89728')
    } else p.rect(x, y, 2, 2, color)
  }
  if (land) {
    const img = p.ctx.getImageData(0, 0, W, H)
    const d = img.data
    for (let i = 0; i < d.length; i += 4) {
      const [a, b, c] = [d[i], d[i + 1], d[i + 2]]
      if (land === 1) {
        d[i] = a * 0.85 + b * 0.55
        d[i + 1] = b * 0.68 + a * 0.19
        d[i + 2] = c * 0.67 + a * 0.1
      } else {
        d[i] = a * 0.25 + c * 0.15
        d[i + 1] = b * 0.36
        d[i + 2] = c * 0.48 + b * 0.2 + 25
      }
    }
    p.ctx.putImageData(img, 0, 0)
    if (land === 2) for (let i = 0; i < 65; i++) glint(p, int(W), int(105), int(2), '#ffecb8')
  }
  return p
}
