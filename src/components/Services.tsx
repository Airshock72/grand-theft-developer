import media from '../assets/hosted-media.json'
import shortDesktop from '../assets/site/services/card-short.avif'
import shortMobile from '../assets/site/services/card-short-mobile.avif'
import tallDesktop from '../assets/site/services/card-tall-desktop.avif'
import tallMobile from '../assets/site/services/card-tall-mobile.avif'
import { LINKS, services } from '../content'
import Backdrop from './Backdrop'
import Card from './Card'

function Services() {
  return (
    <section className='pinned services' aria-labelledby='services-title'>
      <h2 id='services-title' className='sr-only top-0'>{services.heading}</h2>
      <Backdrop url={media.services.video} />
      <div className='cards pinned-cards'>
        <Card className='card-service card-tall' link={LINKS.codeRescue} art={tallDesktop} mobileArt={tallMobile} {...services.rescue} title={[services.rescue.title]} />
        <Card className='card-service card-short' link={LINKS.startProject} art={shortDesktop} mobileArt={shortMobile} {...services.builds} />
      </div>
    </section>
  )
}

export default Services
