import { Pixels, seeded, glint } from './pixel.ts'

const ink = '#23213b',
  night = '#243154',
  soil = '#743d33',
  wood = '#b15d33',
  sand = '#ffbd62'
const leaf = ['#144648', '#146044', '#229042', '#64bd30', '#a4dd32', '#e4f65e']
const walls = ['#495477', '#7785a2', '#afbdd1', '#e8e7db', '#fff7d6']
const scarlet = ['#742739', '#b43137', '#e9462c', '#ff7741', '#ffba5d']
const ocean = ['#24315a', '#2c488d', '#3272c6', '#49b7eb', '#a4fcff']
const violet = ['#392064', '#622587', '#9549d2', '#d480fb', '#ffd6ff']

function sprout(p: Pixels) {
  p.stamp(
    4,
    5,
    [
      '.....................kkkkk',
      '..................kkk4444k',
      '................kk4455554k',
      '...............k444444443k',
      '.kkkkkk.......k4433333433k',
      '.k45544kk....k44333323332k',
      '.k4455444k...k4333223332k',
      '.k34444434k..k3332233222k',
      '..k33233334k.k332233222k',
      '..k33323333kk332232221k',
      '...k2332233kk32222211k',
      '....k222223k43211kkk',
      '.....kk1112431kkk',
      '.......kkkk431k',
      '..........k431k',
      '..........k432k',
      '..........k432k',
      '.........kk432kk',
      '.......kkcc21accikk',
      '.....kkcdbaaaabbbcckk',
      '....kcdccbbacdbabbbbck',
      '...kccbbbaaccbbaaababbk',
      '..kbbbaaabbbaaaaiaaiaabk',
      '..kiaaiiaaaiiiiaiaaaiiik',
      '...kkkkkkkkkkkkkkkkkkkk',
    ],
    {
      k: ink,
      1: leaf[1],
      2: leaf[2],
      3: leaf[3],
      4: leaf[4],
      5: leaf[5],
      a: soil,
      b: wood,
      c: '#e79243',
      d: sand,
      i: '#512e34',
    },
  )
}
function tuft(p: Pixels, x: number, y: number, r: number, seed: number, shaded = false) {
  const rand = seeded(seed)
  const green = shaded ? ['#143b43', '#15534b', '#177849', '#1c9841', '#5abc30', '#a1de44'] : leaf
  p.oval(x, y, r, r - 1, green[0])
  p.oval(x, y - 1, r, r - 2, green[1])
  p.oval(x - 1, y - 2, r - 1, r - 3, green[2])
  for (let i = 0; i < r * 2; i++) {
    const a = rand() * 6.283,
      d = 0.3 + rand() * 0.57
    const dx = Math.cos(a) * d,
      dy = Math.sin(a) * d
    const X = x + Math.round(dx * (r - 1)),
      Y = y + Math.round(dy * (r - 1))
    const l = Math.max(1, Math.min(4, Math.round(2.3 - dy - dx * 0.6 + rand())))
    p.rect(X - 1, Y, 3, 2, green[l - 1])
    p.rect(X - 1, Y - 1, 3, 2, green[l])
    p.rect(X - 1, Y - 2, 2, 1, green[l + 1])
  }
  p.oval(x - 2, y - r + 3, Math.ceil(r * 0.42), 2, green[3])
  p.rect(x - 3, y - r + 1, 4, 2, green[4])
  p.rect(x - 4, y - r + 2, 2, 2, green[4])
  p.rect(x - 3, y - r + 1, 2, 1, green[5])
}
function greenery(p: Pixels, bush: boolean) {
  if (bush) {
    p.oval(17, 27, 13, 3, leaf[0])
    tuft(p, 11, 19, 7, 756)
    tuft(p, 22, 18, 8, 4)
    tuft(p, 26, 24, 6, 423, true)
    tuft(p, 8, 24, 6, 617)
    tuft(p, 16, 16, 8, 91)
    tuft(p, 17, 24, 7, 3)
    for (const [x, y] of [
      [8, 19],
      [14, 14],
      [24, 16],
      [19, 20],
      [11, 25],
      [26, 24],
    ]) {
      p.oval(x, y, 2, 2, '#622142')
      p.rect(x - 1, y - 2, 3, 3, '#f02c3f')
      p.rect(x - 2, y - 1, 2, 2, '#ff5150')
      p.dot(x - 1, y - 2, '#fff4aa')
    }
  } else {
    p.poly([13, 19, 21, 19, 21, 26, 24, 30, 26, 32, 8, 32, 13, 27], soil)
    p.rect(14, 20, 4, 10, wood)
    p.line(15, 23, 13, 30, '#f69943', 2)
    p.line(17, 24, 17, 28, soil)
    p.line(18, 27, 23, 30, wood)
    p.line(8, 19, 13, 26, soil, 2)
    p.line(21, 25, 26, 19, soil, 2)
    tuft(p, 24, 17, 8, 121, true)
    tuft(p, 10, 17, 8, 715)
    tuft(p, 22, 11, 8, 25)
    tuft(p, 17, 10, 8, 50)
    tuft(p, 16, 17, 7, 176)
    p.rect(8, 31, 18, 1, '#532932')
    p.stamp(21, 27, ['...3..4', '3.3433', '232332', '12122'], leaf)
    p.stamp(6, 27, ['.4...4', '.34.32', '4323332', '2331221', '11111'], leaf)
  }
}
function windowPane(p: Pixels, x: number, y: number) {
  p.rect(x, y, 4, 6, '#482e3f')
  p.rect(x + 1, y + 1, 2, 4, '#ffaf35')
  p.rect(x + 1, y + 1, 2, 2, '#ffffac')
  p.rect(x - 1, y + 6, 6, 1, wood)
}
function cottage(p: Pixels) {
  p.rect(6, 17, 24, 14, walls[1])
  p.rect(6, 17, 15, 12, '#ffe3a1')
  p.rect(22, 17, 8, 12, '#dfa267')
  p.rect(7, 19, 13, 7, '#fff1ca')
  for (const x of [6, 20, 29]) p.rect(x, 18, 2, 11, soil)
  p.rect(6, 18, 25, 2, soil)
  p.rect(6, 28, 25, 1, soil)
  p.rect(6, 30, 25, 1, walls[0])
  p.rect(10, 21, 7, 10, soil)
  p.rect(11, 20, 5, 1, soil)
  p.rect(11, 22, 5, 9, wood)
  p.rect(12, 22, 1, 8, '#e1893b')
  p.dot(15, 26, '#fff69b')
  p.rect(9, 30, 9, 1, walls[3])
  windowPane(p, 24, 21)
  p.rect(22, 6, 5, 8, walls[0])
  p.rect(22, 6, 3, 8, walls[2])
  p.rect(21, 5, 7, 2, walls[0])
  p.rect(21, 5, 6, 1, walls[3])
  for (let i = 0; i < 12; i++) {
    p.rect(13 - i, 7 + i, 11 + Math.floor(i * 1.79), 1, scarlet[0])
    p.rect(13 - i, 6 + i, 10 + Math.floor(i * 1.79), 1, scarlet[i === 0 ? 4 : i % 3 === 2 ? 1 : 2])
    for (let k = 0; k < 3; k++)
      p.rect(14 + k * 3 + Math.floor(i * 0.75), 6 + i, 2, 1, scarlet[i % 3 === 2 ? 2 : 3])
    p.rect(13 - i, 6 + i, 2, 1, scarlet[3])
    p.rect(13 - i, 7 + i, 1 + 2 * i, 1, soil)
    if (i > 2) p.rect(16 - i, 7 + i, 2 * i - 5, 1, '#fff2c9')
    p.rect(13 - i, 6 + i, 2, 1, scarlet[4])
    p.rect(14 + i, 6 + i, 2, 1, scarlet[3])
  }
  p.rect(11, 14, 5, 4, soil)
  p.rect(12, 14, 3, 3, '#65c6de')
  p.dot(12, 14, '#f1ffff')
  for (const x of [4, 27]) p.stamp(x, 26, ['..4.4', '34433.4', '2333233', '21.2221', '1111111'], leaf)
}
function mill(p: Pixels) {
  p.poly([12, 10, 22, 10, 27, 31, 7, 31], walls[1])
  p.poly([12, 10, 19, 10, 21, 31, 7, 31], '#ffe0a5')
  p.poly([13, 10, 16, 10, 16, 31, 9, 31], '#fff8db')
  p.rect(7, 29, 21, 2, soil)
  p.rect(14, 24, 6, 7, soil)
  p.rect(15, 25, 4, 6, wood)
  p.dot(17, 27, sand)
  p.rect(8, 21, 18, 2, soil)
  p.rect(8, 21, 17, 1, wood)
  p.poly([17, 3, 26, 13, 8, 13], scarlet[0])
  p.poly([17, 3, 23, 12, 8, 12], scarlet[2])
  p.poly([17, 3, 16, 12, 8, 12], scarlet[3])
  p.rect(8, 12, 19, 2, soil)
  p.rect(16, 16, 3, 4, night)
  p.rect(17, 16, 1, 2, '#84ebff')
  for (let side = 0; side < 4; side++) {
    const mark = (u: number, v: number, c: string) => {
      const dx = [u, -v, -u, v],
        dy = [v, u, -v, -u]
      p.dot(17 + dx[side], 15 + dy[side], c)
    }
    for (let j = 0; j <= 11; j++) {
      for (let i = -1; i <= 1; i++) mark(j, j + i, '#5c3133')
      if (j > 2)
        for (let i = 1; i < 6; i++)
          mark(
            j - i + 2,
            j + i - 3,
            i === 1 || i === 5 || j === 11 || j === 3 ? soil : j % 3 === 0 ? '#d49153' : '#fff9cd',
          )
    }
  }
  p.oval(17, 15, 3, 3, soil)
  p.oval(17, 14, 2, 2, wood)
  p.rect(16, 13, 2, 2, sand)
}
function fortress(p: Pixels, tier: number) {
  const colors = tier === 6 ? scarlet : tier === 9 ? violet : ocean
  function tower(x: number, y: number, w: number, roof: boolean) {
    p.rect(x - w, y, 2 * w + 1, 31 - y, walls[0])
    p.rect(x - w + 1, y, w * 2 - 1, 30 - y, walls[1])
    p.rect(x - w + 1, y, w + 1, 29 - y, walls[3])
    p.rect(x - w + 1, y, 2, 28 - y, walls[4])
    for (let j = y + 3; j < 29; j += 4) p.rect(x - w + 1 + (j % 3), j, 2, 1, walls[2])
    p.rect(x - w - 1, y, 2 * w + 3, 3, walls[0])
    p.rect(x - w - 1, y, 2 * w + 1, 2, walls[2])
    p.rect(x - w - 1, y, w + 1, 2, walls[4])
    if (roof) {
      for (let i = 0; i < w + 4; i++) {
        const r = Math.max(0, i - 1)
        p.rect(x - r, y - w - 4 + i, 2 * r + 1, 1, colors[i % 3 === 0 ? 0 : 1])
        p.rect(x - r, y - w - 4 + i, r + 1, 1, colors[i % 3 === 0 ? 2 : 3])
        p.dot(x - r, y - w - 4 + i, colors[4])
      }
      p.dot(x, y - w - 5, sand)
    } else {
      for (let j = -w; j <= w; j += 4) {
        p.rect(x + j - 1, y - 3, 3, 3, walls[1])
        p.rect(x + j - 1, y - 3, 2, 2, walls[4])
      }
    }
    if (y <= 21) windowPane(p, x - 2, y + 4)
  }
  if (tier === 6) {
    tower(17, 12, 7, false)
    p.rect(17, 2, 1, 10, soil)
    p.rect(18, 2, 9, 5, scarlet[1])
    p.rect(18, 2, 6, 3, scarlet[3])
  } else {
    tower(17, 12, 5, tier > 7)
    if (tier === 9) {
      tower(10, 14, 3, true)
      tower(24, 14, 3, true)
    }
    p.rect(6, 21, 23, 10, walls[1])
    p.rect(6, 22, 23, 7, walls[3])
    for (let i = 6; i < 29; i += 4) p.rect(i, 19, 3, 3, walls[4])
    tower(7, 18, 4, tier > 7)
    tower(27, 18, 4, tier > 7)
  }
  p.oval(17, 26, 4, 4, night)
  p.rect(13, 26, 9, 5, night)
  p.rect(14, 26, 7, 5, wood)
  for (let i = 15; i < 21; i += 2) p.rect(i, 26, 1, 5, soil)
  p.rect(14, 27, 7, 1, sand)
  if (tier === 9) glint(p, 17, 14, 2, '#ffeb63')
}
export function tile(tier: number) {
  const p = new Pixels(36, 36)
  if (tier === 1) sprout(p)
  else if (tier === 2 || tier === 3) greenery(p, tier === 2)
  else if (tier === 4) cottage(p)
  else if (tier === 5) mill(p)
  else fortress(p, tier)
  if (tier !== 1) p.edge(ink)
  return p
}

export function island(tier: number) {
  const p = new Pixels(76, 50)
  for (const [x, y, n] of [
    [10, 19, 1],
    [19, 7, 2],
    [56, 13, 1],
    [65, 6, 2],
    [8, 35, 1],
    [62, 30, 2],
    [52, 3, 1],
  ])
    glint(p, x, y, n, n === 1 ? '#8bddff' : '#ffd456')
  p.poly([15, 34, 62, 34, 52, 43, 40, 48, 28, 45], ink)
  const rand = seeded(96)
  for (let x = 19; x < 59; x += 3) {
    const h = Math.floor((1 - Math.abs(x - 38) / 22) * 8 + rand() * 4)
    p.rect(x, 34, 3, h, soil)
    p.rect(x, 34, 2, h * 0.7, wood)
  }
  p.oval(38, 34, 23, 4, leaf[0])
  p.oval(38, 33, 23, 4, leaf[2])
  p.oval(37, 32, 22, 3, leaf[4])
  for (let i = 0; i < 14; i++) {
    const x = 18 + rand() * 38
    p.rect(x, 30 - rand() * 3, 2, 4, leaf[3])
    p.dot(x, 30 - rand() * 3, i % 2 ? '#fff7a9' : '#ff9945')
  }
  p.put(tile(tier), 20, 2)
  return p
}
