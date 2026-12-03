// Usage: node tools/cut-sections.ts
// Cuts the Meet the Developer and Services art from the originals. Only the scene is enlarged
// (2x and sharpened, at the user's request, because its original is small). For the rest,
// where a slot is bigger than the art, the rest is a blurred, darkened copy of it.
import sharp, { type Sharp } from 'sharp'

interface Cut {
  from: string
  to: string
  crop?: { left: number, top: number, width: number, height: number }
  width: number
  height: number
  // Side the blurred part is added to
  side: 'bottom' | 'right' | 'top'
  feather: number
  enlarge?: boolean
  flop?: boolean
}

const SOURCE = 'src/assets/source/'
const SITE = 'src/assets/site/'
// Doubles the size and sharpens the edges
const sharper = (image: Sharp) => image.resize({ width: 2730, kernel: 'lanczos3' }).sharpen({ sigma: 1.2, m1: 0.6, m2: 2.2 })

const project = (file: string, n: number): Cut => ({ from: `projects/${file}.jpg`, to: `meet-the-developer/card-${n}`, width: 1024, height: 1392, side: 'bottom', feather: 90 })

const cuts: Array<Cut> = [
  project('vertex', 1),
  project('mojito-cocktails', 2),
  project('zentrum', 3),
  project('xora', 4),
  { from: 'scenes/projects-developer-supercar.png', to: 'meet-the-developer/scene-mobile', width: 2730, height: 1816, side: 'top', feather: 120, enlarge: true },
  { from: 'scenes/rooftop-full-stack.png', to: 'services/card-short', width: 1920, height: 768, side: 'right', feather: 260 },
  { from: 'scenes/rooftop-full-stack.png', to: 'services/card-short-mobile', crop: { left: 340, top: 0, width: 700, height: 768 }, width: 700, height: 1200, side: 'bottom', feather: 120 },
  { from: 'scenes/site-glow-hotel-sign.png', to: 'services/card-tall-mobile', crop: { left: 0, top: 0, width: 960, height: 887 }, width: 960, height: 1500, side: 'bottom', feather: 140 },
  { from: 'banners/sunset-coast.png', to: 'highlights/open-to-work-mobile', crop: { left: 820, top: 0, width: 800, height: 793 }, width: 800, height: 1260, side: 'bottom', feather: 120 },
  // Moved left so its text has room on the right
  { from: 'banners/vault-heist.png', to: 'highlights/the-heist', crop: { left: 560, top: 0, width: 1423, height: 793 }, width: 1983, height: 793, side: 'right', feather: 160 },
  { from: 'banners/vault-heist.png', to: 'highlights/the-heist-mobile', crop: { left: 830, top: 0, width: 800, height: 793 }, width: 800, height: 1260, side: 'bottom', feather: 120 },
  // Mirrored so its text has room on the left
  { from: 'banners/alligator-float.png', to: 'highlights/off-the-clock', crop: { left: 0, top: 89, width: 1774, height: 709 }, flop: true, width: 1774, height: 709, side: 'bottom', feather: 0 },
  { from: 'banners/alligator-float.png', to: 'highlights/off-the-clock-mobile', crop: { left: 0, top: 0, width: 900, height: 887 }, flop: true, width: 900, height: 1420, side: 'bottom', feather: 130 }
]

for (const cut of cuts) {
  const input = sharp(SOURCE + cut.from)
  const cropped = await (cut.enlarge ? sharper(input) : cut.crop ? input.extract(cut.crop) : input).removeAlpha().png().toBuffer()
  const art = cut.flop ? await sharp(cropped).flop().png().toBuffer() : cropped
  const { width, height } = await sharp(art).metadata()
  const fade = { right: 'x2="1" y2="0"', bottom: 'x2="0" y2="1"', top: 'x1="0" x2="0" y1="1" y2="0"' }[cut.side]
  const solid = cut.feather ? 1 - cut.feather / (cut.side === 'right' ? width : height) : 1
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" ${fade}><stop offset="${solid}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${cut.feather ? 0 : 1}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)
  const top = await sharp(art).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  // Above a scene, continue its sky: stretch the top strip. Otherwise blur the whole picture.
  const base = cut.side === 'top' ? sharp(art).extract({ left: 0, top: 0, width, height: cut.enlarge ? 80 : 40 }) : sharp(art)
  const back = await base.resize(cut.width, cut.height, { fit: 'fill' }).blur(cut.enlarge ? 140 : 70).modulate({ brightness: cut.side === 'top' ? 0.8 : 0.55 }).png().toBuffer()
  await sharp(back).composite([{ input: top, left: 0, top: cut.side === 'top' ? cut.height - height : 0 }]).avif({ quality: cut.enlarge ? 80 : 68 }).toFile(`${SITE}${cut.to}.avif`)
  console.info(cut.to, cut.width, cut.height)
}

// Wide scene: the whole picture, with mirrored, softened sides for windows wider than 16:9
const SIDE = 500
const FEATHER = 100
const scene = await sharper(sharp(`${SOURCE}scenes/projects-developer-supercar.png`)).removeAlpha().png().toBuffer()
const { width: sceneWidth, height: sceneHeight } = await sharp(scene).metadata()
const edge = FEATHER / sceneWidth
const sceneMask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${sceneWidth}" height="${sceneHeight}"><defs><linearGradient id="g"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${edge}" stop-color="#fff"/><stop offset="${1 - edge}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)
const sceneArt = await sharp(scene).ensureAlpha().composite([{ input: sceneMask, blend: 'dest-in' }]).png().toBuffer()
const mirrored = await sharp(scene).extend({ left: SIDE, right: SIDE, extendWith: 'mirror' }).png().toBuffer()
const sides = await sharp(mirrored).blur(18).png().toBuffer()
await sharp(sides).composite([{ input: sceneArt, left: SIDE, top: 0 }]).avif({ quality: 80 }).toFile(`${SITE}meet-the-developer/scene.avif`)
console.info('meet-the-developer/scene', sceneWidth + SIDE * 2, sceneHeight)
