// Usage: node tools/glow-map.ts <recording> <seconds,...>
// Brightens dark frames 5x and lays them out, so the soft light behind the page can be seen. Prints a 9x5 colour grid.
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { basename } from 'node:path'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const [file, times = '0'] = process.argv.slice(2)
if (!file) throw new Error('Usage: node tools/glow-map.ts <recording> <seconds,...>')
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
const tiles: Array<Buffer> = []
try {
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`)
  await page.waitForFunction(() => document.querySelector('video')!.readyState >= 2)
  for (const time of times.split(',').map(Number)) {
    const out = await page.evaluate((t) => new Promise<{ png: string, grid: Array<string> }>((ok) => {
      const v = document.querySelector('video')!
      v.onseeked = () => {
        const c = document.createElement('canvas')
        c.width = 600
        c.height = Math.round(600 * v.videoHeight / v.videoWidth)
        const g = c.getContext('2d')!
        g.drawImage(v, 0, 0, c.width, c.height)
        const grid: Array<string> = []
        for (let y = 0; y < 5; y++) {
          grid.push(Array.from({ length: 9 }, (_, x) => [...g.getImageData(Math.round((0.03 + x * 0.117) * c.width), Math.round((0.1 + y * 0.2) * c.height), 1, 1).data].slice(0, 3).join(',')).join('  '))
        }
        ok({ png: c.toDataURL('image/png').split(',')[1], grid })
      }
      v.currentTime = t
    }), time)
    console.info(`t=${time}\n${out.grid.join('\n')}`)
    tiles.push(await sharp(Buffer.from(out.png, 'base64')).removeAlpha().linear(5, 0).png().toBuffer())
  }
} finally {
  await browser.close()
  server.close()
}
const { width, height } = await sharp(tiles[0]).metadata()
await sharp({ create: { width: 3 * (width + 6), height: Math.ceil(tiles.length / 3) * (height + 6), channels: 3, background: '#555' } })
  .composite(tiles.map((input, i) => ({ input, left: i % 3 * (width + 6), top: Math.floor(i / 3) * (height + 6) })))
  .png().toFile(`.measure/glow-${basename(file)}.png`)
