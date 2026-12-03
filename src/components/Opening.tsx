import featuredDesktop from '../assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobile from '../assets/site/meet-the-developer/featured-mobile.avif'
import sceneMobile from '../assets/site/meet-the-developer/scene-mobile.avif'
import scene from '../assets/site/meet-the-developer/scene.avif'
import { LINKS, meet } from '../content'
import Hero from './Hero'
import { PlayIcon } from './Icons'

const art = import.meta.glob<string>('../assets/site/meet-the-developer/card-*.avif', { eager: true, import: 'default' })

const LAST_WORD = meet.scene.title.split(' ').at(-1) ?? ''

// The hero and the Meet the Developer scene share one pinned stage: the scene appears behind the hero
function Opening() {
  return (
    <div id='top' className='opening'>
      <div className='opening-stage'>
        <Hero />
        <section className='scene' aria-labelledby='meet-title'>
          <picture>
            <source media='(orientation: portrait)' srcSet={sceneMobile} />
            <img src={scene} alt='' className='scene-art' />
          </picture>
          <div className='scene-heading'>
            <p className='eyebrow'>{meet.scene.eyebrow}</p>
            <h2 id='meet-title'>
              {meet.scene.title.slice(0, -LAST_WORD.length)}
              <span>{LAST_WORD}</span>
            </h2>
          </div>
          <a href={LINKS.watchScene} className='play scene-play' aria-label={`${meet.scene.eyebrow}: ${meet.scene.title}`}><PlayIcon /></a>
        </section>
      </div>
      <div className='cards meet-cards'>
        <a href={LINKS.watchFeatured} className='card card-featured'>
          <picture>
            <source media='(max-width: 767px) and (orientation: portrait)' srcSet={featuredMobile} />
            <img src={featuredDesktop} alt='' className='card-art' />
          </picture>
          <span className='card-text'>
            <span className='eyebrow'>{meet.featured.eyebrow}</span>
            <span className='card-title'>{meet.featured.title}</span>
            <span className='card-button'><PlayIcon />{meet.featured.button}</span>
          </span>
        </a>
        <ul className='projects'>
          {meet.projects.map(({ eyebrow, title, link }, i) => {
            const image = art[`../assets/site/meet-the-developer/card-${i + 1}.avif`]
            return (
              <li key={eyebrow}>
                <a href={link} target='_blank' rel='noreferrer' className='card card-project'>
                  {image && <img src={image} alt='' className='card-art' />}
                  <span className='play'><PlayIcon /></span>
                  <span className='card-text'>
                    <span className='eyebrow'>{eyebrow}</span>
                    <span className='card-title'>{title}</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default Opening
