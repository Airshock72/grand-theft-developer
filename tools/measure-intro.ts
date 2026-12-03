// Usage: node tools/measure-intro.ts <video> <start> <end> <rest time> <poster x,y,w,h in css px> [video px per css px]
// Follows every hero piece through a recording. For each frame prints scale (about the poster centre)
// and gain (brightness against the rest frame) for each piece, plus the gain of other areas.
import { createReadStream, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { chromium } from 'playwright-core'

const [file, start, end, rest, box, ratio = '2'] = process.argv.slice(2)
if (!box) throw new Error('Usage: node tools/measure-intro.ts <video> <start> <end> <rest> <x,y,w,h> [ratio]')
const [px, py, pw, ph] = box.split(',').map(Number)
const { size } = statSync(file)
const masks = Array.from({ length: 10 }, (_, i) => `data:image/png;base64,${readFileSync(`src/assets/source/hero-masks/desktop/shard-${String(i + 1).padStart(2, '0')}.png`, 'base64')}`)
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
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${port}/`)
  const rows = await page.evaluate(async (o) => {
    const v = document.createElement('video')
    v.muted = true
    v.preload = 'auto'
    v.src = '/v'
    await new Promise((ok) => { v.onloadeddata = ok })
    const W = Math.round(v.videoWidth / o.ratio)
    const H = Math.round(v.videoHeight / o.ratio)
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d', { willReadFrequently: true })!
    const gray = async (t: number) => {
      await new Promise((ok) => { v.onseeked = ok; v.currentTime = t })
      g.drawImage(v, 0, 0, W, H)
      const d = g.getImageData(0, 0, W, H).data
      const out = new Float32Array(W * H)
      for (let i = 0; i < out.length; i++) out[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3
      return out
    }
    const cx = o.px + o.pw / 2
    const cy = o.py + o.ph / 2
    const still = await gray(o.rest)
    const pieces: Array<Array<[number, number, number]>> = []
    // Points hidden by the logo are skipped, they would follow the logo instead of the piece
    const logo = [cx - o.pw * 0.2, o.py + o.ph * 0.3, cx + o.pw * 0.16, o.py + o.ph * 0.8]
    for (const url of o.masks) {
      const img = new Image()
      img.src = url
      await img.decode()
      const m = document.createElement('canvas')
      m.width = Math.round(o.pw)
      m.height = Math.round(o.ph)
      const mg = m.getContext('2d')!
      mg.drawImage(img, 0, 0, m.width, m.height)
      const d = mg.getImageData(0, 0, m.width, m.height).data
      const pts: Array<[number, number, number]> = []
      for (let y = 0; y < m.height; y += 3) for (let x = 0; x < m.width; x += 3) {
        if (d[(y * m.width + x) * 4] < 250) continue
        const X = o.px + x
        const Y = o.py + y
        if (X > logo[0] && X < logo[2] && Y > logo[1] && Y < logo[3]) continue
        pts.push([X - cx, Y - cy, still[Math.round(Y) * W + Math.round(X)]])
      }
      pieces.push(pts)
    }
    // Entry 11: the VI, read only where the wordmark never covers it
    const vi: Array<[number, number, number]> = []
    for (const [u0, v0, u1, v1] of [[0.315, 0.32, 0.635, 0.375], [0.55, 0.7, 0.645, 0.775], [0.4, 0.7, 0.46, 0.78]]) {
      for (let y = o.ph * v0; y < o.ph * v1; y += 2) for (let x = o.pw * u0; x < o.pw * u1; x += 2) {
        const X = Math.round(o.px + x)
        const Y = Math.round(o.py + y)
        vi.push([X - cx, Y - cy, still[Y * W + X]])
      }
    }
    pieces.push(vi)
    const fit = (f: Float32Array, pts: Array<[number, number, number]>, s: number, mx: number, my: number) => {
      let [n, a, b, aa, bb, ab] = [0, 0, 0, 0, 0, 0]
      for (const [dx, dy, ref] of pts) {
        const X = Math.round(cx + mx + dx * s)
        const Y = Math.round(cy + my + dy * s)
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue
        const val = f[Y * W + X]
        n++
        a += val
        b += ref
        aa += val * val
        bb += ref * ref
        ab += val * ref
      }
      if (n < 120) return { r: -1, k: 0 }
      const cov = ab / n - a / n * b / n
      const va = aa / n - (a / n) ** 2
      const vb = bb / n - (b / n) ** 2
      return { r: cov / Math.sqrt(va * vb + 1e-9), k: cov / vb }
    }
    const area = (f: Float32Array, x0: number, y0: number, x1: number, y1: number) => {
      let m = 0
      let k = 0
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { m += f[y * W + x]; k++ }
      return m / k
    }
    const result: Array<Record<string, unknown>> = []
    const track = pieces.map(() => ({ s: 1, x: 0, y: 0, r: 1, k: 1, lost: false }))
    for (let t = o.end; t >= o.start - 1e-6; t -= 1 / 60) {
      const f = await gray(t)
      const p = pieces.map((pts, i) => {
        const seed = track[i]
        let best = { ...seed, r: -2 }
        // Going back in time, so the piece can only be the same size or larger
        for (const [reach, ds, dm] of [[12, 0.012, 4], [4, 0.004, 1.5], [3, 0.0015, 0.5]]) {
          const b = { ...best }
          const from = reach === 12 ? -1 : -reach
          for (let q = from; q <= reach; q++) for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) {
            const trial = { s: b.s * (1 + q * ds), x: b.x + u * dm, y: b.y + w * dm }
            const m = fit(f, pts, trial.s, trial.x, trial.y)
            if (m.r > best.r) best = { ...best, ...trial, ...m }
          }
        }
        if (best.r > 0.6) track[i] = best
        return [best.s, best.k, best.r, best.x, best.y].map((n) => Math.round(n * 1000) / 1000)
      })
      const gridX = (u: number) => Math.round(o.px + o.pw * u)
      const gridY = (u: number) => Math.round(o.py + o.ph * u)
      result.push({
        t: Math.round(t * 1000) / 1000, p,
        menu: area(f, 1437, 50, 1463, 54), btn: area(f, 690, 715, 730, 745), tag: area(f, 248, 711, 460, 756),
        border: area(f, gridX(0.3), gridY(0.004), gridX(0.7), gridY(0.02)), sky: area(f, 600, 10, 900, 30), foot: area(f, 600, 800, 900, 825),
        words: [0.35, 0.39, 0.43, 0.47, 0.51, 0.55, 0.59, 0.63, 0.67, 0.71].map((u) => Math.round(area(f, gridX(0.40), gridY(u), gridX(0.62), gridY(u) + 4)))
      })
    }
    return result.reverse()
  }, { start: Number(start), end: Number(end), rest: Number(rest), ratio: Number(ratio), px, py, pw, ph, masks })
  mkdirSync('.measure', { recursive: true })
  writeFileSync('.measure/intro.json', JSON.stringify(rows))
  console.info(`${rows.length} frames -> .measure/intro.json`)
} finally {
  await browser.close()
  server.close()
}
