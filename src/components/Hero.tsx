import posterLogo from '../assets/site/hero/desktop/poster-logo.avif'
import poster from '../assets/site/hero/desktop/poster.avif'
import posterLogoMobile from '../assets/site/hero/mobile/poster-logo.avif'
import posterMobile from '../assets/site/hero/mobile/poster.avif'
import { DISCLAIMER, hero, LINKS } from '../content'

const PHONE = '(max-width: 767px) and (orientation: portrait)'

function Hero() {
  return (
    <section id='top' className='hero'>
      <h1 className='sr-only top-0'>{hero.title}</h1>
      <div className='hero-block'>
        <div className='hero-poster'>
          <picture>
            <source media={PHONE} srcSet={posterMobile} />
            <img src={poster} alt='' />
          </picture>
          <picture>
            <source media={PHONE} srcSet={posterLogoMobile} />
            <img src={posterLogo} alt='' />
          </picture>
        </div>
        <div className='hero-row'>
          <p className='hero-tagline'>
            {hero.tagline[0]}
            <br />
            {hero.tagline[1]}
          </p>
          <a href={LINKS.hireMe} className='pill'>{hero.button}</a>
          <ul className='hero-tags'>
            {hero.tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        </div>
      </div>
      <p className='hero-disclaimer'>{DISCLAIMER}</p>
    </section>
  )
}

export default Hero
