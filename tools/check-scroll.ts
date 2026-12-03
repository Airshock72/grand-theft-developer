// Usage: node tools/check-scroll.ts [url] [width] [height] [positions in screen heights, comma separated]
// Scrolls with the mouse wheel, saves a sheet of screenshots to .measure/ and prints the state at each position.
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const [url = 'http://localhost:4173/', w = '1440', h = '900', list = '0,0.3,0.6,0.9,1.2,1.5,1.8,2.2,2.6,3,3.4,3.9,4.4,4.8,5.2,5.6,6,6.4,6.8,7.2,7.6,8'] = process.argv.slice(2)
const [width, height] = [Number(w), Number(h)]
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width, height } })
page.on('pageerror', (e) => console.info('ERROR', e.message))
page.on('console', (m) => { if (m.type() === 'error') console.info('CONSOLE', m.text()) })
await page.goto(url)
await page.waitForTimeout(9000)
const shots: Array<Buffer> = []
for (const n of list.split(',').map(Number)) {
  for (let i = 0; i < 60; i++) {
    const left = n * height - await page.evaluate(() => window.scrollY)
    if (Math.abs(left) < 4) break
    await page.mouse.move(width / 2, height / 2)
    await page.mouse.wheel(0, left)
    await page.waitForTimeout(700)
    const after = n * height - await page.evaluate(() => window.scrollY)
    if (after === left) break
  }
  await page.waitForTimeout(700)
  console.info(n, await page.evaluate(() => {
    const o = (s: string) => Number(getComputedStyle(document.querySelector(s)!).opacity).toFixed(2)
    const top = (s: string) => Math.round(document.querySelector(s)!.getBoundingClientRect().top)
    const v = document.querySelector('video')!
    return `y ${Math.round(scrollY)}/${document.documentElement.scrollHeight} art ${o('.hero-art')} logo ${o('.hero-logo')} scene ${o('.scene')} pill ${o('.pill-small')} video ${o('.services .backdrop')} t ${v.currentTime.toFixed(2)}/${v.duration} featured ${top('.card-featured')} tall ${top('.card-tall')} wide ${document.documentElement.scrollWidth}`
  }))
  shots.push(await sharp(await page.screenshot()).resize({ width: width > height ? 480 : 220 }).png().toBuffer())
}
const size = await sharp(shots[0]).metadata()
const cols = width > height ? 4 : 8
await sharp({ create: { width: cols * (size.width + 6), height: Math.ceil(shots.length / cols) * (size.height + 6), channels: 3, background: '#555' } })
  .composite(shots.map((input, i) => ({ input, left: i % cols * (size.width + 6), top: Math.floor(i / cols) * (size.height + 6) })))
  .png().toFile(`.measure/scroll-${width}.png`)
await browser.close()
