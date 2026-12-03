// Usage: node tools/measure.ts <url> <width> [selector ...]
// Prints page colours, fonts, icons and the styles/boxes of each selector.
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const [url, width = '1440', ...selectors] = process.argv.slice(2)
if (!url) throw new Error('Usage: node tools/measure.ts <url> <width> [selector ...]')

mkdirSync('.measure', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } })
  page.on('pageerror', (e) => console.error('page error:', e.message))
  page.on('console', (m) => { if (m.type() === 'error') console.error('console error:', m.text()) })
  const response = await page.goto(url, { waitUntil: 'load', timeout: 60000 })
  await page.waitForTimeout(6000)
  const data = await page.evaluate((list) => {
    const read = (s: string) => [...document.querySelectorAll(s)].slice(0, 5).map((el) => {
      const c = getComputedStyle(el)
      const { x, y, width, height } = el.getBoundingClientRect()
      return {
        selector: s, box: { x, y, width, height },
        background: c.backgroundColor, backgroundImage: c.backgroundImage, color: c.color,
        fontFamily: c.fontFamily, fontSize: c.fontSize, fontWeight: c.fontWeight, lineHeight: c.lineHeight
      }
    })
    return {
      title: document.title,
      icons: [...document.querySelectorAll('link[rel*=icon], link[rel=manifest], meta[name=theme-color]')].map((el) => el.outerHTML),
      fonts: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.style} ${f.status}`),
      overflow: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight,
      elements: ['html', 'body', ...list].flatMap(read)
    }
  }, selectors)
  console.info(JSON.stringify({ status: response?.status(), ...data }, null, 1))
  await page.screenshot({ path: `.measure/${new URL(url).hostname}-${width}.png` })
} finally {
  await browser.close()
}
