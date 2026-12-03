// Usage: node tools/measure-scroll.ts <recording> [from] [to] [step] [scrollbar x, 0-1]
// For each frame: scrollbar thumb (top, height, as % of the frame) and average brightness of 5 bands.
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { chromium } from 'playwright-core'

const [file, from = '0', to = '1', step = '0.1', bar = '0.9936'] = process.argv.slice(2)
if (!file) throw new Error('Usage: node tools/measure-scroll.ts <recording> [from] [to] [step] [bar]')
const { size } = statSync(file)
const server = createServer((req, res) => {
  if (req.url !== '/v') {
    res.setHeader('Content-Type', 'text/html').end('<!doctype html><video src="/v" muted preload="auto"></video>')
    return
  }
  const [a, b] = (req.headers.range ?? 'bytes=0-').replace('bytes=', '').split('-')
  const start = Number(a)
  const end = b ? Number(b) : size - 1
  res.writeHead(206, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}` })
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res)
})
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`)
  await page.waitForFunction(() => document.querySelector('video')!.readyState >= 2)
  for (let t = Number(from); t <= Number(to); t += Number(step)) {
    const out = await page.evaluate(({ time, x }) => new Promise<{ thumb: Array<number>, bands: Array<number> }>((ok) => {
      const v = document.querySelector('video')!
      v.onseeked = () => {
        const c = document.createElement('canvas')
        c.width = 1000
        c.height = 1000
        const g = c.getContext('2d')!
        g.drawImage(v, 0, 0, 1000, 1000)
        const column = g.getImageData(Math.round(x * 1000), 0, 1, 1000).data
        const lit: Array<number> = []
        for (let y = 0; y < 1000; y++) if (column[y * 4] > 55) lit.push(y)
        const bands = [0, 1, 2, 3, 4].map((i) => {
          const d = g.getImageData(0, i * 200, 980, 200).data
          let sum = 0
          for (let p = 0; p < d.length; p += 4) sum += d[p] + d[p + 1] + d[p + 2]
          return Math.round(sum / (d.length / 4) / 3)
        })
        ok({ thumb: [lit[0] ?? -1, lit.length], bands })
      }
      v.currentTime = time
    }), { time: t, x: Number(bar) })
    console.info(t.toFixed(2), 'thumb', out.thumb.map((n) => n / 10).join(' '), 'bands', out.bands.join(' '))
  }
} finally {
  await browser.close()
  server.close()
}
