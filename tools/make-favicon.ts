// Usage: node tools/make-favicon.ts
// Cuts the favicon files in public/ from our own logo.
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

interface Icon {
  name: string
  size: number
  background: string | null
}

const icons: Array<Icon> = [
  { name: 'favicon', size: 64, background: null },
  { name: 'apple-touch-icon', size: 180, background: '#080914' }
]

const src = `data:image/png;base64,${readFileSync('src/assets/brand/logo-poster.png', 'base64')}`
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  for (const { name, size, background } of icons) {
    const data = await page.evaluate(async ({ url, px, bg }) => {
      const img = new Image()
      img.src = url
      await img.decode()
      const c = document.createElement('canvas')
      c.width = c.height = px
      const g = c.getContext('2d')!
      g.imageSmoothingQuality = 'high'
      if (bg) {
        g.fillStyle = bg
        g.fillRect(0, 0, px, px)
      }
      const h = px * img.height / img.width
      g.drawImage(img, 0, (px - h) / 2, px, h)
      return c.toDataURL().split(',')[1]
    }, { url: src, px: size, bg: background })
    writeFileSync(`public/${name}.png`, Buffer.from(data, 'base64'))
  }
} finally {
  await browser.close()
}
