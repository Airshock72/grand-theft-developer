// Usage: node tools/contact-sheet.ts <folder> [columns]
// Prints the size of every image under a folder and saves a labelled preview sheet to .measure/.
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { extname, join, sep } from 'node:path'
import { chromium } from 'playwright-core'

const [folder, columns = '4'] = process.argv.slice(2)
if (!folder) throw new Error('Usage: node tools/contact-sheet.ts <folder> [columns]')

const mime: Record<string, string> = { '.png': 'image/png', '.avif': 'image/avif', '.svg': 'image/svg+xml' }
const files = readdirSync(folder, { recursive: true, encoding: 'utf8' })
  .filter((f) => extname(f) in mime)
  .map((f) => f.split(sep).join('/'))
  .sort()

mkdirSync('.measure', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1800, height: 900 } })
  await page.setContent(`<style>body{margin:8px;background:#777;font:16px sans-serif;display:grid;gap:8px;grid-template-columns:repeat(${columns},1fr)}figure{margin:0}img{width:100%;height:280px;object-fit:contain}</style>`)
  for (const file of files) {
    const url = `data:${mime[extname(file)]};base64,${readFileSync(join(folder, file), 'base64')}`
    const size = await page.evaluate(async ({ src, name }) => {
      const figure = document.createElement('figure')
      const img = new Image()
      img.src = src
      await img.decode()
      const label = `${name} ${img.naturalWidth}x${img.naturalHeight}`
      figure.append(img, label)
      document.body.append(figure)
      return label
    }, { src: url, name: file })
    console.info(size)
  }
  await page.screenshot({ path: `.measure/sheet-${folder.replace(/[^a-z0-9]+/gi, '-')}.png`, fullPage: true })
} finally {
  await browser.close()
}
