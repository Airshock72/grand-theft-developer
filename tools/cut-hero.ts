// Usage: node tools/cut-hero.ts [source folder] [output folder]
// Re-cuts hero pieces from the original art, then rebuilds both posters from all the pieces.
// Add a row to `pieces` to re-cut another piece: `width`/`height` is the art's size on the canvas,
// `left`/`top` is where the piece starts inside it.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

type Layout = 'desktop' | 'mobile'

interface Piece {
  layout: Layout
  shard: string
  art: string
  width: number
  height: number
  left: number
  top: number
}

const HERO = 'src/assets/site/hero'
const MASKS = 'src/assets/source/hero-masks'
const [source = 'src/assets/source', output = HERO] = process.argv.slice(2)

const posterSize: Record<Layout, number> = { desktop: 2560, mobile: 640 }

const pieces: Array<Piece> = [
  { layout: 'desktop', shard: '03', art: 'scenes/code-master-supercar.png', width: 990, height: 557, left: 88, top: 1 },
  { layout: 'desktop', shard: '06', art: 'squares/supercar-tech-stack.png', width: 598, height: 598, left: 55, top: 0 },
  { layout: 'desktop', shard: '09', art: 'squares/achievements.png', width: 587, height: 642, left: 90, top: 0 },
  { layout: 'desktop', shard: '10', art: 'scenes/rooftop-full-stack.png', width: 387, height: 218, left: 0, top: 1 },
  { layout: 'mobile', shard: '02', art: 'scenes/code-master-supercar.png', width: 799, height: 450, left: 96, top: 1 },
  { layout: 'mobile', shard: '03', art: 'squares/supercar-tech-stack.png', width: 407, height: 407, left: 36, top: 1 },
  { layout: 'mobile', shard: '06', art: 'scenes/rooftop-full-stack.png', width: 224, height: 126, left: 0, top: 15 },
  { layout: 'mobile', shard: '09', art: 'squares/supercar-projects-tower.png', width: 424, height: 424, left: 1, top: 121 },
  { layout: 'mobile', shard: '10', art: 'squares/achievements.png', width: 408, height: 446, left: 0, top: 10 }
]

const cut = async (piece: Piece) => {
  const mask = await sharp(join(MASKS, piece.layout, `shard-${piece.shard}.png`)).toColourspace('b-w').extractChannel(0).raw().toBuffer({ resolveWithObject: true })
  const { width, height } = mask.info
  let [x0, y0, x1, y1] = [width, height, 0, 0]
  mask.data.forEach((value, i) => {
    if (value <= 128) return
    const x = i % width
    const y = Math.floor(i / width)
    x0 = Math.min(x0, x)
    y0 = Math.min(y0, y)
    x1 = Math.max(x1, x)
    y1 = Math.max(y1, y)
  })
  const art = await sharp(join(source, piece.art)).removeAlpha().resize(piece.width, piece.height, { fit: 'fill' }).png().toBuffer()
  const base = await sharp({ create: { width, height, channels: 3, background: '#000' } })
    .composite([{ input: art, left: x0 - piece.left, top: y0 - piece.top }]).removeAlpha().raw().toBuffer()
  const rgba = Buffer.alloc(width * height * 4)
  mask.data.forEach((alpha, i) => {
    base.copy(rgba, i * 4, i * 3, i * 3 + 3)
    rgba[i * 4 + 3] = alpha
  })
  return sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer()
}

for (const layout of ['desktop', 'mobile'] as const) {
  const folder = join(output, layout)
  mkdirSync(folder, { recursive: true })
  const fresh = new Map<string, Buffer>()
  for (const piece of pieces.filter((p) => p.layout === layout)) {
    const png = await cut(piece)
    fresh.set(`shard-${piece.shard}.avif`, png)
  }
  const names = readdirSync(join(HERO, layout)).filter((f) => f.startsWith('shard-')).sort()
  const layers: Array<Buffer> = []
  for (const name of names) layers.push(fresh.get(name) ?? await sharp(join(HERO, layout, name)).png().toBuffer())

  const poster = sharp(join(HERO, layout, 'poster.avif'))
  const [red, green, blue] = await poster.extract({ left: 2, top: 2, width: 1, height: 1 }).raw().toBuffer()
  const { width, height } = await sharp(layers[0]).metadata()
  const full = await sharp({ create: { width, height, channels: 3, background: { r: red, g: green, b: blue } } })
    .composite(layers.map((input) => ({ input }))).png().toBuffer()
  const posterBytes = await sharp(full).resize(posterSize[layout]).avif({ quality: 70 }).toBuffer()

  for (const [name, png] of fresh) await sharp(png).avif({ quality: 70 }).toFile(join(folder, name))
  writeFileSync(join(folder, 'poster.avif'), posterBytes)
  console.info(layout, [...fresh.keys()].join(' '), 'poster.avif')
}
