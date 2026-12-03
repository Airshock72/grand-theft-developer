// Usage: node tools/prerender.ts (runs after vite build, see "build" in package.json)
// Puts the page's text into dist/index.html and writes dist/sitemap.xml.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const SITE = 'https://airshock72.github.io/grand-theft-developer/'
const OUT = 'node_modules/.tmp/prerender'
// A marker, replaced below by the relative address the site uses
const BASE = '/__base__/'

await build({ base: BASE, logLevel: 'warn', build: { ssr: 'src/prerender.tsx', outDir: OUT, emptyOutDir: true, copyPublicDir: false } })
const { render } = await import(pathToFileURL(resolve(OUT, 'prerender.js')).href) as { render: () => string }
const page = render().replaceAll(BASE, './')
const html = readFileSync('dist/index.html', 'utf8')
const root = '<div id="root"></div>'
if (!html.includes(root)) throw new Error('No empty #root in dist/index.html')
writeFileSync('dist/index.html', html.replace(root, () => `<div id="root">${page}</div>`))
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`)
console.info(`Prerendered ${page.length} characters`)
