import clientsArt from '../assets/site/clients/clients.avif'
import reviewArt from '../assets/site/clients/testimonial.avif'
import { clients, LINKS } from '../content'
import Card from './Card'
import SectionHeader from './SectionHeader'

function Clients() {
  return (
    <section className='cards plain-section clients' aria-labelledby='clients-title'>
      <SectionHeader id='clients-title' title={clients.heading} linkText={clients.link} link={LINKS.clients} />
      <div className='client-row'>
        <Card className='card-client' link={LINKS.clients} art={clientsArt} {...clients.list} />
        <Card className='card-client card-review' link={LINKS.review} art={reviewArt} {...clients.review} />
      </div>
    </section>
  )
}

export default Clients
