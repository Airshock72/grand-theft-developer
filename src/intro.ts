import gsap from 'gsap'

// Times are in seconds. Slower than 01-hero-intro.mp4 on purpose, so each piece can be seen arriving.
// The look is the same: pieces shrink into place one by one, then the logo, then the text.
const PIECE_START = 0.35
const PIECE_STAGGER = 0.22
const PIECE_DURATION = 1.4
const LOGO_START = PIECE_START + 9 * PIECE_STAGGER + PIECE_DURATION * 0.6
const TEXT_START = LOGO_START + 1
const FRAME_START = TEXT_START + 1.5
const MIN_LOADER_MS = 1600
const MAX_LOADER_MS = 15000

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

const assetsReady = async () => {
  const images = [...document.querySelectorAll<HTMLImageElement>('.hero img')].map((img) => img.decode())
  const fonts = ['500 16px Outfit', '600 16px Outfit', '900 16px "Barlow Condensed"'].map((font) => document.fonts.load(font))
  // allSettled: a broken file must not keep the visitor on the loading screen
  await Promise.allSettled([...images, ...fonts])
  await document.fonts.ready
}

export function startIntro() {
  let cancelled = false
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const loader = document.getElementById('loader')
  const root = document.getElementById('root')
  const loadStart = performance.now()

  const unlock = () => {
    root?.removeAttribute('inert')
    document.documentElement.classList.remove('is-loading')
  }

  document.documentElement.classList.add('is-loading')
  root?.setAttribute('inert', '')

  const context = gsap.context(() => {
    if (reduced) return
    gsap.set('.hero-frame', { opacity: 0 })
    gsap.set('.hero-shard, .hero-vi', { opacity: 0, scale: 2.28 })
    gsap.set('.hero-block', { scale: 1.2 })
    gsap.set('.hero-words', { '--reveal': 0.35 })
    gsap.set('.hero-tagline, .hero .contacts, .hero-disclaimer, .hero .pill, .navbar', { opacity: 0 })
  })

  const play = () => {
    unlock()
    context.add(() => {
      const timeline = gsap.timeline()
      if (reduced) {
        if (loader) timeline.to(loader, { autoAlpha: 0, duration: 0.3, ease: 'none' })
        return
      }
      if (loader) timeline.to(loader, { autoAlpha: 0, duration: 1, ease: 'sine.inOut' }, 0.05)
      timeline.to('.hero-block', { scale: 1, duration: TEXT_START, ease: 'sine.out' }, 0)
      gsap.utils.toArray<HTMLElement>('.hero-shard').forEach((piece, i) => {
        const start = PIECE_START + i * PIECE_STAGGER
        timeline.to(piece, { scale: 1, duration: PIECE_DURATION, ease: 'power2.out' }, start)
        timeline.to(piece, { opacity: 0.85, duration: 0.5, ease: 'sine.out' }, start)
      })
      timeline.to('.hero-vi', { scale: 1, duration: 0.98, ease: 'power3.out' }, LOGO_START)
        .to('.hero-vi', { opacity: 1, duration: 0.7, ease: 'sine.inOut' }, LOGO_START)
        .to('.hero-words', { '--reveal': 1.18, duration: 0.76, ease: 'none' }, LOGO_START + 0.5)
        .to('.hero-shard', { opacity: 1, duration: 1, ease: 'sine.inOut' }, TEXT_START)
        .to('.hero .pill', { opacity: 1, duration: 0.78, ease: 'sine.in' }, TEXT_START)
        .to('.hero-tagline, .hero .contacts, .hero-disclaimer', { opacity: 1, duration: 1.42, ease: 'sine.inOut' }, TEXT_START)
        .to('.navbar', { opacity: 1, duration: 1.5, ease: 'sine.inOut' }, TEXT_START)
        .to('.hero-frame', { opacity: 1, duration: 0.4, ease: 'sine.inOut' }, FRAME_START)
    })
  }

  const run = async () => {
    await Promise.race([assetsReady(), wait(MAX_LOADER_MS)])
    if (!reduced) await wait(Math.max(0, MIN_LOADER_MS - (performance.now() - loadStart)))
    if (!cancelled) play()
  }
  void run()

  return () => {
    cancelled = true
    context.revert()
    unlock()
  }
}
