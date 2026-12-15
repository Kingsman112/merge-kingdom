import { Pixels, glint } from './pixel.ts'

const ink = '#201934',
  brown = '#8b3827',
  gold = '#ffba24',
  light = '#fff693',
  pale = '#fff6d5',
  blue = '#9fb8e3'
export function icon(name: string) {
  const p = new Pixels(20, 20)
  const r = p.rect.bind(p),
    l = p.line.bind(p)
  if (name === 'crown') {
    p.poly([2, 5, 6, 9, 10, 3, 14, 9, 18, 5, 16, 16, 4, 16], brown)
    p.poly([2, 5, 6, 9, 10, 3, 14, 9, 18, 5, 16, 14, 4, 14], gold)
    p.poly([2, 5, 6, 9, 10, 3, 8, 11, 4, 12], light)
    r(4, 14, 13, 2, gold)
    r(4, 14, 8, 1, light)
    for (const [x, y] of [
      [2, 5],
      [10, 3],
      [18, 5],
    ]) {
      p.oval(x, y, 1, 1, gold)
      p.dot(x, y - 1, light)
    }
    p.oval(10, 11, 2, 2, brown)
    p.oval(10, 10, 1, 1, '#ff4162')
    p.dot(10, 9, pale)
    p.dot(5, 11, '#48bfff')
    p.dot(15, 11, '#48bfff')
  } else if (name === 'coin') {
    p.oval(9, 10, 8, 8, brown)
    p.oval(9, 9, 8, 8, '#e78216')
    p.oval(9, 9, 7, 7, light)
    p.oval(9, 9, 5, 5, '#d47719')
    p.oval(9, 10, 5, 4, gold)
    p.poly([9, 5, 12, 9, 9, 14, 6, 9], light)
    r(9, 8, 1, 4, '#e9911a')
    glint(p, 4, 4, 1, '#fff')
  } else if (name === 'book') {
    r(1, 4, 17, 13, brown)
    r(1, 4, 17, 11, '#db6131')
    r(2, 4, 15, 10, '#c39151')
    for (let i = 0; i < 7; i++) {
      r(3 + i, 3 + Math.floor(i / 4), 1, 10, pale)
      r(10 + i, 4 - Math.floor(i / 4), 1, 10, '#ffdda0')
    }
    for (const j of [6, 9]) {
      r(4, j, 4, 1, '#d19357')
      r(11, j, 4, 1, '#c67847')
    }
    r(9, 5, 1, 10, '#c67847')
    r(12, 11, 2, 5, '#df333d')
  } else if (name === 'undo') {
    p.poly(
      [
        2, 8, 9, 2, 9, 6, 14, 6, 17, 9, 17, 14, 14, 17, 7, 17, 7, 14, 13, 14, 14, 13, 14, 10, 13, 9, 9, 9,
        9, 13,
      ],
      blue,
    )
    p.poly(
      [
        2, 7, 9, 1, 9, 5, 14, 5, 17, 8, 17, 13, 14, 16, 7, 16, 7, 13, 13, 13, 14, 12, 14, 9, 13, 8, 9, 8,
        9, 12,
      ],
      pale,
    )
  } else if (name === 'sound' || name === 'mute') {
    p.poly([2, 7, 5, 7, 10, 2, 10, 18, 5, 13, 2, 13], pale)
    if (name === 'sound') {
      r(12, 7, 2, 5, pale)
      l(15, 5, 17, 7, pale, 2)
      r(17, 7, 2, 5, pale)
      l(17, 12, 15, 14, pale, 2)
    } else {
      l(13, 7, 17, 11, '#ff907a', 2)
      l(17, 7, 13, 11, '#ff907a', 2)
    }
  } else if (name === 'help') {
    p.stamp(
      4,
      2,
      [
        '..#######..',
        '.#########.',
        '###.....###',
        '###.....###',
        '.......####',
        '......####.',
        '....#####..',
        '....###....',
        '....###....',
        '...........',
        '...........',
        '....###....',
        '....###....',
        '....###....',
      ],
      { '#': pale },
    )
  } else if (name === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      r(8 + Math.sin(a) * 6, 8 + Math.cos(a) * 6, 4, 4, pale)
    }
    p.oval(10, 10, 6, 6, pale)
    p.oval(10, 10, 3, 3, ink)
  } else if (name === 'hand') {
    p.stamp(
      3,
      1,
      [
        '..##',
        '..##',
        '..##',
        '..##.##',
        '..##.##.##',
        '..##.##.##.##',
        '..###########',
        '..###########',
        '#.###########',
        '#############',
        '.############',
        '..##########b',
        '...########bb',
        '....bbbbbbbb',
        '....gggggggg',
        '....dddddddd',
      ],
      { '#': pale, b: '#dc9e66', g: gold, d: brown },
    )
  } else if (name === 'moves') {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      for (let j = 1; j <= 8; j++) {
        let span = j > 4 ? 8 - j : 1
        for (let k = -span; k <= span; k++)
          p.dot(10 + j * Math.sin(a) + k * Math.cos(a), 10 + j * Math.cos(a) - k * Math.sin(a), pale)
      }
    }
    p.dot(10, 10, pale)
  } else if (name === 'close') {
    l(4, 4, 14, 14, pale, 3)
    l(14, 4, 4, 14, pale, 3)
  } else if (name === 'lock') {
    p.oval(10, 8, 5, 6, blue)
    p.oval(10, 8, 3, 4, ink)
    r(3, 8, 15, 9, '#7181ad')
    r(3, 8, 14, 7, blue)
    r(9, 10, 3, 4, ink)
  }
  return p.edge(ink)
}

const letters: Record<string, number[]> = {
  M: [195, 231, 255, 255, 219, 219, 195, 195, 195, 195],
  E: [127, 127, 96, 96, 126, 126, 96, 96, 127, 127],
  R: [126, 127, 99, 99, 127, 126, 108, 110, 103, 99],
  G: [62, 127, 99, 96, 111, 111, 99, 99, 127, 62],
  K: [99, 103, 110, 124, 120, 124, 110, 103, 99, 99],
  I: [31, 31, 14, 14, 14, 14, 14, 14, 31, 31],
  N: [99, 115, 115, 123, 123, 111, 111, 103, 103, 99],
  D: [124, 126, 103, 99, 99, 99, 99, 103, 126, 124],
  O: [62, 127, 99, 99, 99, 99, 99, 99, 127, 62],
}
export function logo() {
  const p = new Pixels(274, 40)
  const face = new Pixels(274, 40)
  let x = 0
  const locs: { rows: number[]; width: number; x: number }[] = []
  for (const ch of 'MERGE KINGDOM') {
    if (ch === ' ') {
      x += 10
      continue
    }
    const rows = letters[ch],
      width = Math.max(...rows).toString(2).length
    locs.push({ rows, width, x })
    x += width * 2 + 3
  }
  for (const letter of locs) {
    const { rows, width } = letter
    const start = Math.floor((277 - x) / 2) + letter.x
    const y = 10
    const on = (i: number, j: number) => !!(rows[j] & (1 << (width - 1 - i)))
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < width; i++)
        if (on(i, j)) {
          const X = start + 2 * i,
            Y = y + 2 * j
          const color = [
            '#fffbbc',
            '#fff497',
            '#ffeb76',
            '#ffe363',
            '#ffdc4e',
            '#ffca37',
            '#ffba30',
            '#ffad22',
            '#ff9e17',
            '#ff9416',
          ][j]
          face.rect(X, Y, 2, 2, color)
          if (!on(i, j - 1)) face.rect(X, Y, 2, 1, '#ffffe3')
          if (!on(i - 1, j)) face.rect(X, Y, 1, 2, j < 5 ? '#fffdd6' : '#ffe160')
          if (!on(i, j + 1)) face.rect(X, Y + 1, 2, 1, '#f97a14')
        }
  }
  const depth = new Pixels(274, 40)
  for (let j = 0; j <= 4; j++) depth.put(face, 0, j)
  depth.ctx.globalCompositeOperation = 'source-in'
  depth.rect(0, 0, 274, 40, '#a93d20')
  depth.ctx.globalCompositeOperation = 'source-over'
  depth.put(face.edge('#622426'), 0, 0)
  depth.edge('#21172e', 2)
  p.put(depth, 0, 1)
  p.put(depth, 0, 0)
  for (const i of [0, 1]) {
    const x = i ? 260 : 13
    const spark = new Pixels(24, 28)
    glint(spark, 10, 14, 4, '#ffce35')
    glint(spark, i ? 19 : 1, 5, 1, '#fff8cd')
    glint(spark, i ? 18 : 2, 23, 1, '#ffe783')
    p.put(spark.edge('#422036'), x - 10, 8)
  }
  glint(p, locs[0].x + 32, 10, 3, 'white')
  glint(p, 197, 12, 2, 'white')
  return p
}
