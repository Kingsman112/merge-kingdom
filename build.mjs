import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { makeFont } from './art/font.mjs'

const bundle = await build({
  entryPoints: ['src/app.ts'],
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  legalComments: 'none',
})
const source = await readFile('src/template.html', 'utf8')
const css =
  (await readFile('src/style.css', 'utf8')) + '\n' + (await readFile('src/responsive.css', 'utf8'))
const font = Buffer.from(makeFont()).toString('base64')
const html = source
  .replace('/* styles */', () => css.replace('FONT_DATA', font))
  .replace('/* game */', () => bundle.outputFiles[0].text)
await writeFile('index.html', html)
