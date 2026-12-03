import { useEffect, useRef, useState } from 'react'
import { backToTop, LINKS } from '../content'

function BackToTop() {
  const [shown, setShown] = useState(false)
  const ring = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const update = () => {
      const length = document.documentElement.scrollHeight - window.innerHeight
      const progress = length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0
      setShown(window.scrollY > window.innerHeight * 0.6)
      if (ring.current) ring.current.style.strokeDashoffset = String(1 - progress)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <a href={LINKS.top} className={`back-to-top ${shown ? 'is-shown' : ''}`} aria-label={backToTop}>
      <svg viewBox='0 0 56 56' aria-hidden='true' className='back-to-top-ring'>
        <circle cx='28' cy='28' r='26' className='back-to-top-track' />
        <circle ref={ring} cx='28' cy='28' r='26' pathLength='1' className='back-to-top-progress' />
      </svg>
      <svg viewBox='0 0 16 16' aria-hidden='true' className='back-to-top-arrow'>
        <path d='M8 13.500V3M3.500 7.200 8 2.700l4.500 4.500' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
      </svg>
    </a>
  )
}

export default BackToTop
