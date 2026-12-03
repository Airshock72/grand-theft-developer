// Usage: node tools/frames.ts <video file> <seconds,seconds,...>
// Saves frames to .measure/ and prints the colour of 5 points: 4 corners + centre.
import { createReadStream, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { basename } from 'node:path'
import { chromium } from 'playwright-core'

interface VideoInfo {
  duration: number
  width: number
  height: number
}

interface Frame {
  colors: Array<string>
  jpg: string
}

const [file, times = '0'] = process.argv.slice(2)
if (!file) throw new Error('Usage: node tools/frames.ts <video file> <seconds,...>')
mkdirSync('.measure', { recursive: true })
const { size } = statSync(file)
const server = createServer((req, res) => {
  if (req.url !== '/v') {
    res.setHeader('Content-Type', 'text/html').end('<!doctype html><body>')
    return
  }
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '')
  const from = range?.[1] ?? '0'
  const to = range?.[2]
  const start = Number(from)
  const end = to ? Number(to) : size - 1
  res.writeHead(206, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}` })
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res)
})
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
const { port } = server.address() as AddressInfo
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${port}/`)
  console.info(await page.evaluate(() => new Promise<VideoInfo>((ok, no) => {
    const v = document.createElement('video')
    document.body.append(v)
    v.muted = true
    v.preload = 'auto'
    v.onloadeddata = () => ok({ duration: v.duration, width: v.videoWidth, height: v.videoHeight })
    v.onerror = () => no(new Error(v.error?.message))
    v.src = '/v'
  })))
  for (const t of times.split(',').map(Number)) {
    const out = await page.evaluate((time) => new Promise<Frame>((ok) => {
      const v = document.querySelector('video')!
      v.onseeked = () => {
        const c = document.createElement('canvas')
        c.width = v.videoWidth
        c.height = v.videoHeight
        const g = c.getContext('2d')!
        g.drawImage(v, 0, 0)
        const points = [[.02, .04], [.98, .04], [.02, .96], [.98, .96], [.5, .5]]
        ok({
          colors: points.map(([x, y]) => [...g.getImageData(c.width * x | 0, c.height * y | 0, 1, 1).data].slice(0, 3).join(',')),
          jpg: c.toDataURL('image/jpeg', .8).split(',')[1]
        })
      }
      v.currentTime = time
    }), t)
    console.info(t, out.colors.join(' | '))
    writeFileSync(`.measure/${basename(file)}-${t}.jpg`, Buffer.from(out.jpg, 'base64'))
  }
} finally {
  await browser.close()
  server.close()
}
