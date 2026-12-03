import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { startGlow } from './glow'
import { FPS, FRAME_COUNT, readFrames } from './videoFrames'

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
const CITY_FRAMES = 149
const VIDEO_DIM_START = 1.88
const VIDEO_DIM_END = 2.4

export const PILL_EVENT = 'gtd:pill'

const showPill = (shown: boolean) => window.dispatchEvent(new CustomEvent<boolean>(PILL_EVENT, { detail: shown }))

// Where the rider is in the city clip (share of its width), from start to end
const RIDER = [0.73, 0.675, 0.63, 0.6, 0.575, 0.57, 0.567]

// Keeps the rider in view where the window is narrower than the clip
function followRider(video: HTMLVideoElement, progress: number) {
  const { clientWidth, clientHeight } = video
  const spare = clientHeight * 16 / 9 - clientWidth
  if (spare <= 0) return
  const place = progress * (RIDER.length - 1)
  const index = Math.min(Math.floor(place), RIDER.length - 2)
  const center = gsap.utils.interpolate(RIDER[index], RIDER[index + 1], place - index)
  const position = gsap.utils.clamp(0, 1, (center * clientHeight * 16 / 9 - clientWidth / 2) / spare)
  video.style.objectPosition = `${(position * 100).toFixed(2)}% 50%`
}

// Follows the scroll position smoothly. Draws frames from memory, blending neighbours while moving and
// resting on a whole frame. Until the frames are ready it seeks the video instead.
// The city clip is too long to keep in memory (about 550 MB), but its version has fast jumps, so it always seeks.
function scrubVideo(section: HTMLElement, frameCount: number, inMemory: boolean, height: () => number) {
  const video = section.querySelector<HTMLVideoElement>('video')!
  const canvas = section.querySelector<HTMLCanvasElement>('canvas')!
  const start = () => section.getBoundingClientRect().top + window.scrollY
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
    if (!inMemory || !context || !video.src.startsWith('blob:')) return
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
    const target = Math.round(progress * (frameCount - 1))
    shown += (target - shown) * (1 - Math.exp(-delta / SMOOTH_MS))
    if (Math.abs(target - shown) < 0.02) shown = target
    if (!inMemory) followRider(video, shown / (frameCount - 1))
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
    const button = document.querySelector<HTMLElement>('.scene-actions')!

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
      .fromTo(button, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.2)
      .to(button, { opacity: 0, duration: 0.35 }, DIM_START)
      .to('.scene', { opacity: 0, duration: DIM_END - DIM_START }, DIM_START)

    ScrollTrigger.create({
      trigger: opening, start: () => `top+=${over() + PILL_AT * height()} top`, end: 'max',
      onEnter: () => showPill(true),
      onLeaveBack: () => showPill(false)
    })
    // The repository button and contacts can only be clicked while it shows
    ScrollTrigger.create({
      trigger: opening, start: () => `top+=${over() + 1.2 * height()} top`, end: () => `+=${1.4 * height()}`,
      onToggle: ({ isActive }) => button.classList.toggle('is-live', isActive)
    })
    const onFocus = () => {
      const seen = (window.scrollY - over()) / height()
      if (seen < SCENE_SHOWN || seen > DIM_START) lenis.scrollTo(over() + SCENE_SHOWN * height())
    }
    button.addEventListener('focusin', onFocus)
    // Lenis can cancel the browser's own jump to a focused card, so bring the card into view here
    const onCardFocus = (event: FocusEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.card, .section-header, .footer a') : null
      if (!card) return
      const { top, bottom } = card.getBoundingClientRect()
      // A scroll still on its way to an older target would otherwise move the card out of view again
      if (lenis.isScrolling || top < 0 || bottom > window.innerHeight) lenis.scrollTo(top + window.scrollY - 0.12 * height())
    }
    document.addEventListener('focusin', onCardFocus)

    const pin = (selector: string, frameCount: number, inMemory: boolean) => {
      const section = document.querySelector<HTMLElement>(selector)!
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${VIDEO_DIM_END * height()}`, scrub: true, invalidateOnRefresh: true }
      })
        .fromTo(section.querySelector('.backdrop'), { opacity: 0 }, { opacity: 1, duration: VIDEO_FADE }, 0)
        .to(section.querySelector('.backdrop'), { opacity: 0, duration: VIDEO_DIM_END - VIDEO_DIM_START }, VIDEO_DIM_START)
      return scrubVideo(section, frameCount, inMemory, height)
    }
    const stopGlow = startGlow()
    const stopServices = pin('.services', FRAME_COUNT, true)
    const stopCity = pin('.city', CITY_FRAMES, false)

    // The text's colours stay still on the screen while the text scrolls through them
    const cityText = document.querySelector<HTMLElement>('.city-text')!
    const moveColors = () => cityText.style.setProperty('--shift', `${-cityText.getBoundingClientRect().top}px`)
    ScrollTrigger.create({ trigger: cityText, start: 'top bottom', end: 'bottom top', onUpdate: moveColors, onRefresh: moveColors })

    return () => {
      stopGlow()
      stopServices()
      stopCity()
      cityText.style.removeProperty('--shift')
      button.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusin', onCardFocus)
      resize.disconnect()
      ruler.remove()
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  })

  return () => media.revert()
}
