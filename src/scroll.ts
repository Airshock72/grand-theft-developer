import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { FPS, FRAME_COUNT as FRAMES, readFrames } from './videoFrames'

gsap.registerPlugin(ScrollTrigger)

// Distances are in screen heights, measured from the recordings (see Scroll in AGENTS.md).
const PILL_AT = 1.6
const SCENE_SHOWN = 1.5
const DIM_START = 2.3
const DIM_END = 3
const VIDEO_FADE = 0.71
// Wider than first built, so each frame gets more scrolling
const SCRUB_START = 0.3
const SCRUB_END = 1.85
const SMOOTH_MS = 110
const VIDEO_DIM_START = 1.88
const VIDEO_DIM_END = 2.4

export const PILL_EVENT = 'gtd:pill'

const showPill = (shown: boolean) => window.dispatchEvent(new CustomEvent<boolean>(PILL_EVENT, { detail: shown }))

// Follows the scroll position smoothly. Draws frames from memory, blending neighbours while moving and
// resting on a whole frame. Until the frames are ready it seeks the video instead.
function scrubVideo(video: HTMLVideoElement, canvas: HTMLCanvasElement, start: () => number, height: () => number) {
  const context = canvas.getContext('2d')
  const upright = window.matchMedia('(orientation: portrait)')
  let frames: Array<ImageBitmap> = []
  let reading = new AbortController()
  let shown = 0
  let drawn = -1

  const read = async () => {
    reading.abort()
    const control = new AbortController()
    reading = control
    // Only a file already in memory can be read quickly
    if (!context || !video.src.startsWith('blob:')) return
    try {
      const next = await readFrames(video.src, upright.matches, control.signal)
      if (control.signal.aborted) {
        next.forEach((frame) => frame.close())
        return
      }
      frames.forEach((frame) => frame.close())
      frames = next
      canvas.width = frames[0].width
      canvas.height = frames[0].height
      canvas.style.visibility = 'visible'
      drawn = -1
    } catch {
      // The video keeps seeking instead
    }
  }
  const onLoaded = () => void read()

  const draw = () => {
    if (!context || shown === drawn) return
    const index = Math.floor(shown)
    const blend = shown - index
    context.globalAlpha = 1
    context.drawImage(frames[index], 0, 0)
    if (blend > 0 && index + 1 < frames.length) {
      context.globalAlpha = blend
      context.drawImage(frames[index + 1], 0, 0)
    }
    drawn = shown
  }

  const tick = (_time: number, delta: number) => {
    const progress = gsap.utils.clamp(0, 1, (window.scrollY - start() - SCRUB_START * height()) / ((SCRUB_END - SCRUB_START) * height()))
    const target = Math.round(progress * (FRAMES - 1))
    shown += (target - shown) * (1 - Math.exp(-delta / SMOOTH_MS))
    if (Math.abs(target - shown) < 0.02) shown = target
    if (frames.length) {
      draw()
      return
    }
    const time = Math.min((shown + 0.5) / FPS, video.duration - 0.01)
    if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - time) > 0.01) video.currentTime = time
  }
  gsap.ticker.add(tick)
  if (video.readyState >= 2) onLoaded()
  video.addEventListener('loadeddata', onLoaded)
  upright.addEventListener('change', onLoaded)
  // iPhones only draw seeked frames after a play() that follows a touch
  const prime = () => void video.play().then(() => video.pause()).catch(() => undefined)
  window.addEventListener('touchend', prime, { once: true })
  return () => {
    reading.abort()
    frames.forEach((frame) => frame.close())
    canvas.style.visibility = ''
    gsap.ticker.remove(tick)
    video.removeEventListener('loadeddata', onLoaded)
    upright.removeEventListener('change', onLoaded)
    window.removeEventListener('touchend', prime)
  }
}

export function startScroll() {
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: reduce)', () => {
    ScrollTrigger.create({
      trigger: '.hero', start: 'bottom 50%', end: 'max',
      onEnter: () => showPill(true),
      onLeaveBack: () => showPill(false)
    })
  })

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const opening = document.querySelector<HTMLElement>('.opening')!
    const hero = document.querySelector<HTMLElement>('.hero')!
    const stage = document.querySelector<HTMLElement>('.services')!
    const play = document.querySelector<HTMLElement>('.scene-play')!
    const video = document.querySelector<HTMLVideoElement>('video.services-video')!
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.services-video')!
    const backdrop = document.querySelector<HTMLElement>('.services-backdrop')!

    const lenis = new Lenis({ anchors: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Same screen height as the CSS svh unit: does not change when a phone's address bar hides
    const ruler = document.createElement('div')
    ruler.style.cssText = 'position:absolute;top:0;height:100svh;width:0;visibility:hidden'
    document.body.append(ruler)
    const height = () => ruler.offsetHeight
    // A hero taller than the screen scrolls to its end before it is pinned
    const over = () => Math.max(0, hero.offsetHeight - height())
    const setOver = () => opening.style.setProperty('--over', `${over()}px`)
    setOver()
    const resize = new ResizeObserver(() => {
      setOver()
      ScrollTrigger.refresh()
    })
    resize.observe(hero)

    const heroTo = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: opening, start: () => `top+=${over()} top`, end: () => `+=${DIM_END * height()}`, scrub: true, invalidateOnRefresh: true }
    })
    heroTo
      .fromTo('.hero', { scale: 1 }, { scale: 0.9, duration: 0.8 }, 0)
      .fromTo('.hero-logo', { scale: 1 }, { scale: 0.93, duration: 0.8 }, 0)
      .fromTo('.hero-art, .hero-row, .hero-foot', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 0.2)
      .fromTo('.hero-logo', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 0.42)
      .fromTo('.scene', { opacity: 0 }, { opacity: 1, duration: 0.65, immediateRender: true }, 0.8)
      .fromTo('.scene-heading', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.1)
      .fromTo('.scene-heading', { scale: 1.06 }, { scale: 0.95, duration: 1.9 }, 1.1)
      .fromTo(play, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.2)
      .to(play, { opacity: 0, duration: 0.35 }, DIM_START)
      .to('.scene', { opacity: 0, duration: DIM_END - DIM_START }, DIM_START)

    ScrollTrigger.create({
      trigger: opening, start: () => `top+=${over() + PILL_AT * height()} top`, end: 'max',
      onEnter: () => showPill(true),
      onLeaveBack: () => showPill(false)
    })
    // The play button can only be clicked while it shows
    ScrollTrigger.create({
      trigger: opening, start: () => `top+=${over() + 1.2 * height()} top`, end: () => `+=${1.4 * height()}`,
      onToggle: ({ isActive }) => play.classList.toggle('is-live', isActive)
    })
    const onFocus = () => {
      const seen = (window.scrollY - over()) / height()
      if (seen < SCENE_SHOWN || seen > DIM_START) lenis.scrollTo(over() + SCENE_SHOWN * height())
    }
    play.addEventListener('focus', onFocus)
    // Lenis can cancel the browser's own jump to a focused card, so bring the card into view here
    const onCardFocus = (event: FocusEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.card') : null
      if (!card) return
      const { top, bottom } = card.getBoundingClientRect()
      if (top < 0 || bottom > window.innerHeight) lenis.scrollTo(card, { offset: -0.12 * height() })
    }
    document.addEventListener('focusin', onCardFocus)

    const start = () => stage.getBoundingClientRect().top + window.scrollY
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: stage, start: 'top top', end: () => `+=${VIDEO_DIM_END * height()}`, scrub: true, invalidateOnRefresh: true }
    })
      .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: VIDEO_FADE }, 0)
      .to(backdrop, { opacity: 0, duration: VIDEO_DIM_END - VIDEO_DIM_START }, VIDEO_DIM_START)
    const stopScrub = scrubVideo(video, canvas, start, height)

    return () => {
      stopScrub()
      play.removeEventListener('focus', onFocus)
      document.removeEventListener('focusin', onCardFocus)
      resize.disconnect()
      ruler.remove()
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  })

  return () => media.revert()
}
