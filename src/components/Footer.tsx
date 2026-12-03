import logo from '../assets/site/footer/logo.avif'
import { DISCLAIMER, footer, hero, LINKS } from '../content'
import { newTab } from '../links'
import { ArrowIcon, SocialIcon } from './Icons'

function Footer() {
  return (
    <footer className='footer'>
      <img src={logo} alt={hero.title} loading='lazy' className='footer-logo' />
      <a href={LINKS.buildYourOwn} className='footer-pill' {...newTab(LINKS.buildYourOwn)}>
        <span className='footer-pill-title'>{footer.pill}<ArrowIcon /></span>
        <span>{footer.pillText}</span>
      </a>
      <ul className='footer-socials'>
        {footer.socials.map(({ name, link }) => <li key={name}><a href={link} aria-label={name} {...newTab(link)}><SocialIcon name={name} /></a></li>)}
      </ul>
      <ul className='footer-links'>
        {footer.links.map(({ name, link }) => <li key={name}><a href={link} {...newTab(link)}>{name}</a></li>)}
      </ul>
      <div className='footer-badge'>
        <span className='footer-badge-mark' aria-hidden='true'>{footer.badge}</span>
        <p>
          <strong>{footer.badgeTitle}</strong>
          <br />
          {footer.badgeText}
        </p>
      </div>
      <p className='footer-legal'>
        {footer.copyright}
        <br />
        {DISCLAIMER}
      </p>
    </footer>
  )
}

export default Footer
