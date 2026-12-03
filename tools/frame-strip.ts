// Usage: node tools/frame-strip.ts <video file> <start> <end> <step> [columns] [brightness]
// Saves one labelled sheet of frames to .measure/ (times in seconds).
import { createReadStream, mkdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { basename } from 'node:path'
import { chromium } from 'playwright-core'

const [file, start, end, step, columns = '4', brightness = '1.4'] = process.argv.slice(2)
if (!step) throw new Error('Usage: node tools/frame-strip.ts <video file> <start> <end> <step> [columns] [brightness]')
mkdirSync('.measure', { recursive: true })
const { size } = statSync(file)
const server = createServer((req, res) => {
  if (req.url !== '/v') {
    res.setHeader('Content-Type', 'text/html').end('<!doctype html><body>')
    return
  }
  const range = /bytes=([0-9]+)-([0-9]*)/.exec(req.headers.range ?? '')
  const from = Number(range?.[1] ?? 0)
  const to = range?.[2] ? Number(range[2]) : size - 1
  res.writeHead(206, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1, 'Content-Range': `bytes ${from}-${to}/${size}` })
  createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res)
})
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
const { port } = server.address() as AddressInfo
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 900 } })
  await page.goto(`http://127.0.0.1:${port}/`)
  await page.addStyleTag({ content: `body{margin:0;background:#555;color:#fff;font:14px sans-serif;display:grid;gap:4px;grid-template-columns:repeat(${columns},1fr)}figure{margin:0}canvas{width:100%;display:block;filter:brightness(${brightness})}` })
  await page.evaluate(() => new Promise<void>((ok, no) => {
    const v = document.createElement('video')
    v.muted = true
    v.preload = 'auto'
    v.style.display = 'none'
    v.onloadeddata = () => ok()
    v.onerror = () => no(new Error(v.error?.message))
    v.src = '/v'
    document.body.append(v)
  }))
  for (let t = Number(start); t <= Number(end) + 1e-6; t += Number(step)) {
    await page.evaluate((time) => new Promise<void>((ok) => {
      const v = document.querySelector('video')!
      v.onseeked = () => {
        const c = document.createElement('canvas')
        c.width = 960
        c.height = Math.round(960 * v.videoHeight / v.videoWidth)
        c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height)
        const f = document.createElement('figure')
        f.append(c, time.toFixed(3))
        document.body.append(f)
        ok()
      }
      v.currentTime = time
    }), t)
  }
  const path = `.measure/strip-${basename(file)}-${start}-${end}.png`
  await page.screenshot({ path, fullPage: true })
  console.info(path)
} finally {
  await browser.close()
  server.close()
}
