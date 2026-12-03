import featuredDesktop from '../assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobile from '../assets/site/meet-the-developer/featured-mobile.avif'
import sceneMobile from '../assets/site/meet-the-developer/scene-mobile.avif'
import scene from '../assets/site/meet-the-developer/scene.avif'
import { LINKS, meet, stack } from '../content'
import { newTab } from '../links'
import Contacts from './Contacts'
import Hero from './Hero'
import { ArrowIcon, SocialIcon } from './Icons'

const art = import.meta.glob<string>('../assets/site/meet-the-developer/card-*.avif', { eager: true, import: 'default' })

const LAST_WORD = meet.scene.title.split(' ').at(-1) ?? ''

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
            <h2 id='meet-title'>
              {meet.scene.title.slice(0, -LAST_WORD.length)}
              <span>{LAST_WORD}</span>
            </h2>
          </div>
          <div className='scene-actions'>
            <a href={LINKS.repository} className='scene-button' {...newTab(LINKS.repository)}>
              <SocialIcon name='GitHub' />
              {meet.scene.button}
              <ArrowIcon />
            </a>
            <Contacts iconsOnly />
          </div>
        </section>
      </div>
      <div className='cards meet-cards'>
        <div className='card card-featured'>
          <picture>
            <source media='(max-width: 767px) and (orientation: portrait)' srcSet={featuredMobile} />
            <img src={featuredDesktop} alt='' loading='lazy' className='card-art' />
          </picture>
          <div className='card-text'>
            <h3 className='card-title'>{meet.featured.title}</h3>
            <ul className='stack' aria-label={stack.label}>
              {stack.tags.map((tag, i) => <li key={tag} style={{ animationDelay: `${i * 0.22}s` }}>{tag}</li>)}
            </ul>
          </div>
        </div>
        <ul className='projects'>
          {meet.projects.map(({ eyebrow, title, link }, i) => {
            const image = art[`../assets/site/meet-the-developer/card-${i + 1}.avif`]
            return (
              <li key={eyebrow}>
                <a href={link} {...newTab(link)} className='card card-project'>
                  {image && <img src={image} alt='' loading='lazy' className='card-art' />}
                  <span className='project-overlay'>
                    <span className='project-button'>
                      {meet.projectButton}
                      <ArrowIcon />
                    </span>
                  </span>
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
