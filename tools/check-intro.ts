// Usage: node tools/check-intro.ts   (run `npm run build` and tools/measure-intro.ts first)
// Compares the built intro with the recording data in .measure/intro-pieces.json, and tests loading cases.
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import type { Page } from 'playwright-core'
import sharp from 'sharp'
import { preview } from 'vite'

interface Frame { t: number, p: Array<Array<number>> }
interface Sample { t: number, scale: Array<number>, opacity: Array<number>, loader: number, vi: number }

const ZERO = 4.65
const URL = 'http://localhost:4189/'
const server = await preview({ preview: { port: 4189, strictPort: true } })
const browser = await chromium.launch({ channel: 'chrome' })
const loaderOpacity = (page: Page) => page.evaluate(() => {
  const c = getComputedStyle(document.getElementById('loader')!)
  return c.visibility === 'hidden' ? 0 : Number(c.opacity)
})
const spread = async (shot: Buffer) => Math.max(...(await sharp(shot).removeAlpha().stats()).channels.map((c) => c.stdev))
try {
  const page = await browser.newPage({ viewport: { width: 1508, height: 847 } })
  const errors: Array<string> = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => {
    const list: Array<unknown> = []
    Object.assign(window, { samples: list })
    const tick = () => {
      const poster = document.querySelector('.hero-poster')
      const loader = document.getElementById('loader')
      if (poster && loader) {
        const full = (poster as HTMLElement).offsetWidth
        const shards = [...document.querySelectorAll('.hero-shard')]
        list.push({
          t: performance.now() / 1000,
          scale: shards.map((s) => s.getBoundingClientRect().width / full),
          opacity: shards.map((s) => Number(getComputedStyle(s).opacity)),
          loader: Number(getComputedStyle(loader).opacity),
          vi: document.querySelector('.hero-vi')!.getBoundingClientRect().width / full
        })
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.goto(URL)
  await page.waitForTimeout(6500)
  const samples = await page.evaluate(() => (window as unknown as { samples: Array<Sample> }).samples)
  const first = samples.findIndex((s) => s.scale[0] < 2.28 * 1.55 - 0.02)
  const zero = samples[first - 1].t
  const rec: Array<Frame> = JSON.parse(readFileSync('.measure/intro-pieces.json', 'utf8'))
  const diffs = Array.from({ length: 9 }, () => ({ scale: [] as Array<number>, gain: [] as Array<number> }))
  for (const f of rec) {
    const s = samples.find((x) => x.t - zero >= f.t - ZERO)
    if (s) f.p.slice(0, 9).forEach((q, k) => {
      if (q[2] < 0.8) return
      diffs[k].scale.push(Math.abs(q[0] / s.scale[k] - 1))
      diffs[k].gain.push(Math.abs(q[1] - s.opacity[k]))
    })
  }
  const pct = (v: Array<number>) => `${(100 * v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)}% (worst ${(100 * Math.max(...v)).toFixed(1)}%)`
  diffs.forEach((d, k) => console.info(`piece ${k + 1}: size diff ${pct(d.scale)}, brightness diff ${pct(d.gain)}, ${d.scale.length} frames`))
  console.info('loader gone at', (samples.find((s) => s.loader === 0)!.t - zero).toFixed(2), '(expected 1.05)')
  console.info('errors', errors)
  await page.close()

  for (const [w, h] of [[1440, 900], [375, 812], [844, 390]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h } })
    await p.goto(URL)
    let last = 0
    const start = Date.now()
    const low: Array<string> = []
    while (Date.now() - start < 6500) {
      const s = await spread(await p.screenshot())
      if (s < 3) low.push(`${Date.now() - start}ms:${s.toFixed(1)}`)
      last++
    }
    const a = await p.screenshot()
    // Layers shown again in place of the finished poster: both must look the same
    const layers = await p.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('.hero-poster-logo')) el.style.visibility = 'hidden'
      for (const el of document.querySelectorAll<HTMLElement>('.hero-vi, .hero-words')) Object.assign(el.style, { visibility: 'visible', opacity: '1' })
      return [document.documentElement.scrollWidth, document.documentElement.scrollHeight]
    })
    const b = await p.screenshot()
    const [x, y] = await Promise.all([a, b].map((s) => sharp(s).removeAlpha().raw().toBuffer()))
    let worst = 0
    let changed = 0
    for (let i = 0; i < x.length; i++) {
      worst = Math.max(worst, Math.abs(x[i] - y[i]))
      if (Math.abs(x[i] - y[i]) > 24) changed++
    }
    console.info(`${w}x${h}`, `${last} shots, flat ones:`, low, 'logo swap worst', worst, 'changed values >24:', changed, 'page', layers)
    await p.close()
  }

  const slow = await browser.newPage()
  let release = () => undefined as void
  const gate = new Promise<void>((ok) => { release = ok })
  await slow.route('**/shard-05*', async (r) => { await gate; await r.continue() })
  await slow.goto(URL, { waitUntil: 'commit' })
  await slow.waitForTimeout(5000)
  console.info('slow image: loader at 5s', await loaderOpacity(slow), 'picture spread', (await spread(await slow.screenshot())).toFixed(1))
  release()
  await slow.waitForTimeout(2500)
  console.info('  after it arrives', await loaderOpacity(slow))
  const font = await browser.newPage()
  let releaseFont = () => undefined as void
  const fontGate = new Promise<void>((ok) => { releaseFont = ok })
  await font.route('**/*outfit*', async (r) => { await fontGate; await r.continue() })
  await font.goto(URL, { waitUntil: 'commit' })
  await font.waitForTimeout(4000)
  console.info('slow font: loader at 4s', await loaderOpacity(font))
  releaseFont()
  await font.waitForTimeout(2500)
  console.info('  after it arrives', await loaderOpacity(font))
  const broken = await browser.newPage()
  await broken.route('**/shard-05*', (r) => r.abort())
  await broken.goto(URL)
  await broken.waitForTimeout(5000)
  console.info('broken image: loader at 5s', await loaderOpacity(broken))
  const still = await browser.newPage({ reducedMotion: 'reduce' })
  await still.goto(URL)
  await still.waitForTimeout(1500)
  console.info('reduced motion: loader', await loaderOpacity(still), 'poster', await still.evaluate(() => getComputedStyle(document.querySelector('.hero-poster-logo')!).visibility), 'inert', await still.evaluate(() => document.getElementById('root')!.hasAttribute('inert')))
} finally {
  await browser.close()
  await server.close()
}
