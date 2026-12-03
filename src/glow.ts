import gsap from 'gsap'

// Colours from recordings 03, 05 and 06, brightened by 255/185 because the recordings show white as 185.
// `base` is the page background, `light` the middle of the glow.
interface Tone {
  selector: string
  base: string
  light: string
}

const NIGHT = 'rgb(8 9 20)'
const TONES: Array<Tone> = [
  { selector: '.meet-cards', base: NIGHT, light: 'rgb(27 27 49)' },
  { selector: '.services .pinned-cards', base: NIGHT, light: 'rgb(27 27 52)' },
  { selector: '.city-text', base: 'rgb(11 8 22)', light: 'rgb(36 26 46)' },
  { selector: '.card-work', base: 'rgb(11 8 22)', light: 'rgb(36 26 46)' },
  { selector: '.card-heist', base: 'rgb(6 11 13)', light: 'rgb(15 39 32)' },
  { selector: '.card-off', base: 'rgb(10 9 21)', light: 'rgb(19 28 58)' },
  { selector: '.missions', base: 'rgb(25 19 35)', light: 'rgb(35 25 46)' },
  { selector: '.wanted', base: NIGHT, light: 'rgb(29 29 53)' },
  { selector: '.footer', base: NIGHT, light: 'rgb(29 29 53)' }
]
// Seconds to catch up with the pointer (06, 12.4s to 12.9s)
const FOLLOW = 0.5
// What stays when the pointer leaves the window (06, 13s)
const AWAY = 0.5

// Mouse only: the recordings have no touch version
export function startGlow() {
  const glow = document.querySelector<HTMLElement>('.glow')!
  const cards = document.querySelector<HTMLElement>('.meet-cards')!
  const page = document.documentElement
  let pointer = 0
  let opacity = -1

  const moveX = gsap.quickTo(glow, 'x', { duration: FOLLOW, ease: 'power3.out' })
  const moveY = gsap.quickTo(glow, 'y', { duration: FOLLOW, ease: 'power3.out' })

  const update = () => {
    // Off in the hero and its scene; returns as the first cards cover the scene
    const { top } = cards.getBoundingClientRect()
    const shown = gsap.utils.clamp(0, 1, (0.85 - top / window.innerHeight) / 0.5)
    const next = shown * pointer
    if (next === opacity) return
    opacity = next
    gsap.to(glow, { opacity, duration: 0.6, ease: 'sine.out', overwrite: 'auto' })
  }
  const setTone = (next?: Tone) => {
    page.style.setProperty('--page', next?.base ?? NIGHT)
    if (next) glow.style.setProperty('--light', next.light)
    update()
  }
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const first = pointer === 0
    pointer = 1
    if (first) {
      // Start where the pointer is, not from the corner
      moveX(event.clientX, event.clientX)
      moveY(event.clientY, event.clientY)
    } else {
      moveX(event.clientX)
      moveY(event.clientY)
    }
    update()
  }
  const onLeave = () => {
    if (pointer) pointer = AWAY
    update()
  }

  const items = TONES.map((item) => ({ item, element: document.querySelector(item.selector) }))
  // The section crossing the middle of the screen sets the colour
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const found = items.find(({ element }) => element === entry.target)
      if (!found) return
      if (entry.isIntersecting) setTone(found.item)
      else if (found.item === TONES[0] && entry.boundingClientRect.top > 0) setTone()
    })
  }, { rootMargin: '-50% 0px -50% 0px' })
  items.forEach(({ element }) => element && observer.observe(element))
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', update, { passive: true })
  page.addEventListener('pointerleave', onLeave)

  return () => {
    observer.disconnect()
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', update)
    page.removeEventListener('pointerleave', onLeave)
    gsap.killTweensOf(glow)
    gsap.set(glow, { clearProps: 'all' })
    page.style.removeProperty('--page')
  }
}
