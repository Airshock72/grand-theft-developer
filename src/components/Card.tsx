import { newTab } from '../links'
import { ArrowIcon } from './Icons'

const PHONE = '(max-width: 767px) and (orientation: portrait)'

interface CardProps {
  className: string
  link: string
  art: string
  mobileArt?: string
  eyebrow?: string
  title: Array<string>
  text?: string
  button: string
}

function Card({ className, link, art, mobileArt, eyebrow, title, text, button }: CardProps) {
  return (
    <a href={link} className={`card ${className}`} {...newTab(link)}>
      <picture>
        {mobileArt && <source media={PHONE} srcSet={mobileArt} />}
        <img src={art} alt='' loading='lazy' className='card-art' />
      </picture>
      <span className='card-text'>
        {eyebrow && <span className='eyebrow'>{eyebrow}</span>}
        <span className='card-title' role='heading' aria-level={3}>{title.map((line) => <span key={line} className='block'>{line}</span>)}</span>
        {text && <span className='card-copy'>{text}</span>}
        <span className='card-button'>
          {button}
          <ArrowIcon />
        </span>
      </span>
    </a>
  )
}

export default Card
