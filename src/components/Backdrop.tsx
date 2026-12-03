import { useEffect, useRef } from 'react'
import { loadVideo } from '../loadVideo'

interface BackdropProps {
  url: string
}

// The pinned, scroll-scrubbed video behind a section. It starts loading when the section is a few screens away.
function Backdrop({ url }: BackdropProps) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const element = video.current
    if (!element) return
    let stop: (() => void) | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      stop = loadVideo(element, url)
    }, { rootMargin: '600% 0px' })
    observer.observe(element)
    return () => {
      observer.disconnect()
      stop?.()
    }
  }, [url])

  return (
    <div className='backdrop-stage'>
      <div className='backdrop'>
        <video className='backdrop-video' ref={video} muted playsInline preload='auto' aria-hidden='true' tabIndex={-1} />
        <canvas className='backdrop-video' aria-hidden='true' />
      </div>
    </div>
  )
}

export default Backdrop
