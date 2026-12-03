import { useEffect, useRef } from 'react'
import media from '../assets/hosted-media.json'
import shortDesktop from '../assets/site/services/card-short.avif'
import shortMobile from '../assets/site/services/card-short-mobile.avif'
import tallDesktop from '../assets/site/services/card-tall-desktop.avif'
import tallMobile from '../assets/site/services/card-tall-mobile.avif'
import { LINKS, services } from '../content'
import { loadVideo } from '../loadVideo'
import { ArrowIcon } from './Icons'

const PHONE = '(max-width: 767px) and (orientation: portrait)'

// The original file, unchanged: every Cloudinary change compresses it or freezes the picture
function Services() {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (video.current) return loadVideo(video.current, media.services.video)
  }, [])

  return (
    <section className='services' aria-label={services.heading}>
      <div className='services-stage'>
        <div className='services-backdrop'>
          <video className='services-video' ref={video} muted playsInline preload='auto' aria-hidden='true' tabIndex={-1} />
          <canvas className='services-video' aria-hidden='true' />
        </div>
      </div>
      <div className='cards services-cards'>
        <a href={LINKS.codeRescue} className='card card-service card-tall'>
          <picture>
            <source media={PHONE} srcSet={tallMobile} />
            <img src={tallDesktop} alt='' className='card-art' />
          </picture>
          <span className='card-text'>
            <span className='card-title'>{services.rescue.title}</span>
            <span className='card-copy'>{services.rescue.text}</span>
            <span className='card-button'>{services.rescue.button}<ArrowIcon /></span>
          </span>
        </a>
        <a href={LINKS.startProject} className='card card-service card-short'>
          <picture>
            <source media={PHONE} srcSet={shortMobile} />
            <img src={shortDesktop} alt='' className='card-art' />
          </picture>
          <span className='card-text'>
            <span className='eyebrow'>{services.builds.eyebrow}</span>
            <span className='card-title'>
              {services.builds.title[0]}
              <br />
              {services.builds.title[1]}
            </span>
            <span className='card-copy'>{services.builds.text}</span>
            <span className='card-button'>{services.builds.button}<ArrowIcon /></span>
          </span>
        </a>
      </div>
    </section>
  )
}

export default Services
