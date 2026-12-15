import ot from 'opentype.js'

// A nine-row pixel face. Each hex pair is one horizontal scan line.
const glyphs = {
  A: '0e11111f111111',
  B: '1e11111e11111e',
  C: '0f10101010100f',
  D: '1e11111111111e',
  E: '1f10101e10101f',
  F: '1f10101e101010',
  G: '0f10101711110f',
  H: '1111111f111111',
  I: '07020202020207',
  J: '0702020202120c',
  K: '11121418141211',
  L: '1010101010101f',
  M: '111b1515111111',
  N: '11191915131311',
  O: '0e11111111110e',
  P: '1e11111e101010',
  Q: '0e11111115120d',
  R: '1e11111e141211',
  S: '0f10100e01011e',
  T: '1f040404040404',
  U: '1111111111110e',
  V: '11111111110a04',
  W: '1111111515150a',
  X: '11110a040a1111',
  Y: '11110a04040404',
  Z: '1f01020408101f',
  a: '00000e010f110f',
  b: '10101e1111111e',
  c: '00000708080807',
  d: '01010f1111110f',
  e: '00000e111f100e',
  f: '0304040e040404',
  g: '00000f1111110f010e',
  h: '10101e11111111',
  i: '01000101010101',
  j: '010001010101010106',
  k: '0808090a0c0a09',
  l: '02020202020201',
  m: '00001a15151515',
  n: '00001e11111111',
  o: '00000e1111110e',
  p: '00001e1111111e1010',
  q: '00000f1111110f0101',
  r: '00000b0c080808',
  s: '0000070806010e',
  t: '04040f04040403',
  u: '0000111111110f',
  v: '00001111110a04',
  w: '0000111115150a',
  x: '0000110a040a11',
  y: '0000111111110f010e',
  z: '00001f0204081f',
  0: '0e11111319110e',
  1: '02060202020207',
  2: '0e11010204081f',
  3: '1e01010e01011e',
  4: '02060a121f0202',
  5: '1f10101e01011e',
  6: '0e10101e11110e',
  7: '1f010102040808',
  8: '0e11110e11110e',
  9: '0e11110f01010e',
  ' ': '00',
  '/': '01010202040408',
  '+': '0004041f040400',
  '!': '01010101010001',
  '?': '0e110102040004',
  '-': '00000007000000',
  '.': '00000000000001',
  ',': '000000000000010102',
  ':': '00000100000100',
  "'": '01010000000000',
}

export function makeFont() {
  const list = [new ot.Glyph({ name: '.notdef', advanceWidth: 600, path: new ot.Path() })]
  for (const [ch, hex] of Object.entries(glyphs)) {
    const rows = hex.match(/../g).map((n) => parseInt(n, 16))
    const width = ch === ' ' ? 3 : Math.max(...rows).toString(2).length
    const path = new ot.Path()
    for (const [row, bits] of rows.entries()) {
      for (let col = 0; col < width; col++) {
        if (!(bits & (1 << (width - col - 1)))) continue
        const x = col * 100,
          y = 600 - row * 100
        path.moveTo(x, y)
        path.lineTo(x + 124, y)
        path.lineTo(x + 124, y + 108)
        path.lineTo(x, y + 108)
        path.close()
      }
    }
    const code = ch.charCodeAt(0)
    list.push(
      new ot.Glyph({
        name: 'uni' + code.toString(16).padStart(4, '0'),
        unicode: code,
        advanceWidth: (width + 1) * 100 + 22,
        path,
      }),
    )
  }
  const font = new ot.Font({
    familyName: 'Vale',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 855,
    descender: -245,
    glyphs: list,
    createdTimestamp: 1700000000,
  })
  // Pin the generated head table's modification time to its creation time
  // so the standalone HTML can be compared byte for byte in CI.
  const buffer = font.toArrayBuffer()
  const data = new DataView(buffer)
  function sum(offset, length) {
    let total = 0
    for (let i = 0; i < length; i += 4) total = (total + data.getUint32(offset + i)) >>> 0
    return total
  }
  for (let i = 0; i < data.getUint16(4); i++) {
    const entry = 12 + 16 * i
    if (data.getUint32(entry) !== 0x68656164) continue
    const offset = data.getUint32(entry + 8)
    data.setUint32(offset + 32, data.getUint32(offset + 24))
    data.setUint32(offset + 8, 0)
    data.setUint32(entry + 4, sum(offset, data.getUint32(entry + 12)))
    data.setUint32(offset + 8, 0xb1b0afba - sum(0, buffer.byteLength))
  }
  return buffer
}
