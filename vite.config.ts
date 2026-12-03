import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

const loaderLogo = (): Plugin => ({
  name: 'loader-logo',
  transformIndexHtml: (html) => {
    const svg = readFileSync('src/assets/brand/loader-logo.svg', 'utf8').replace(/ fill="#212020"/, '')
    return html.replace('<!--loader-logo-->', () => svg + svg.replace('<svg ', '<svg class="loader-shine" '))
  }
})

// https://vite.dev/config/
export default defineConfig({
  // Relative addresses work on GitHub Pages, where the site is in a subfolder
  base: './',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve'
  },
  plugins: [react(), tailwindcss(), loaderLogo()]
})
