import media from '../assets/hosted-media.json'
import heist from '../assets/site/highlights/the-heist.avif'
import heistMobile from '../assets/site/highlights/the-heist-mobile.avif'
import off from '../assets/site/highlights/off-the-clock.avif'
import offMobile from '../assets/site/highlights/off-the-clock-mobile.avif'
import work from '../assets/site/highlights/open-to-work.avif'
import workMobile from '../assets/site/highlights/open-to-work-mobile.avif'
import { city, highlights, LINKS } from '../content'
import Backdrop from './Backdrop'
import Card from './Card'

// A keyframe every 3 frames makes each jump quick. Checked against the original: same length and motion.
const VIDEO = media.city.video.replace('/upload/', '/upload/ac_none,q_auto:good,vc_h264,ki_0.125/')

function City() {
  return (
    <section className='pinned city' aria-labelledby='city-title'>
      <Backdrop url={VIDEO} />
      <div className='cards pinned-cards'>
        <div className='city-text'>
          <h2 id='city-title'>{city.title}</h2>
          <p>{city.bio}</p>
        </div>
        <Card className='card-service card-short text-left-side' link={LINKS.hireMe} art={work} mobileArt={workMobile} {...highlights.work} />
        <Card className='card-service card-short' link={LINKS.caseStudy} art={heist} mobileArt={heistMobile} {...highlights.heist} />
        <Card className='card-service card-short text-left-side' link={LINKS.about} art={off} mobileArt={offMobile} {...highlights.off} />
      </div>
    </section>
  )
}

export default City
