// Usage: node tools/make-preview.ts
// Makes public/preview.jpg, the picture shown when the site is shared, from our own hero art.
import sharp from 'sharp'

const HERO = 'src/assets/site/hero/desktop/'
const poster = await sharp(`${HERO}poster.avif`).composite([{ input: `${HERO}poster-logo.avif` }]).png().toBuffer()
await sharp(poster).resize(1200, 630).jpeg({ quality: 82, mozjpeg: true }).toFile('public/preview.jpg')
