// Usage: node tools/measure-video.ts <cloudinary link> <transformation ...>   ("raw" = no transformation)
// Prints length, size, how much the picture changes from the first frame, and how long a seek takes.
import { chromium } from 'playwright-core'

const [link, ...transformations] = process.argv.slice(2)
if (!link) throw new Error('Usage: node tools/measure-video.ts <link> <transformation ...>')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
for (const t of transformations) {
  const url = t === 'raw' ? link : link.replace('/upload/', `/upload/${t}/`)
  const result = await page.evaluate(async (u) => {
    const v = document.createElement('video')
    v.muted = true
    v.crossOrigin = 'anonymous'
    v.preload = 'auto'
    v.src = u
    const state = await new Promise<string>((done) => {
      v.oncanplaythrough = () => done('ok')
      v.onerror = () => done(v.error?.message ?? 'error')
      setTimeout(() => done('timeout'), 30000)
    })
    if (state !== 'ok') return state
    const c = document.createElement('canvas')
    c.width = 160
    c.height = 90
    const g = c.getContext('2d', { willReadFrequently: true })!
    let first: Uint8ClampedArray | undefined
    const change: Array<string> = []
    const start = performance.now()
    for (let i = 0; i <= 10; i++) {
      await new Promise((done) => {
        v.onseeked = done
        v.currentTime = 0.001 + i / 10 * (v.duration - 0.03)
      })
      g.drawImage(v, 0, 0, 160, 90)
      const d = g.getImageData(0, 0, 160, 90).data
      first ??= d
      let sum = 0
      for (let p = 0; p < d.length; p++) sum += Math.abs(d[p] - first[p])
      change.push((sum / d.length).toFixed(1))
    }
    return `${v.duration}s ${v.videoWidth}x${v.videoHeight}, change ${change.join(' ')}, ${Math.round((performance.now() - start) / 11)}ms per seek`
  }, url)
  console.info(t, '->', result)
}
await browser.close()
