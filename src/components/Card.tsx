import type { ReactNode } from 'react'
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
  before?: ReactNode
}

// The picture card used by every section
function Card({ className, link, art, mobileArt, eyebrow, title, text, button, before }: CardProps) {
  const outside = link.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
  return (
    <a href={link} className={`card ${className}`} {...outside}>
      <picture>
        {mobileArt && <source media={PHONE} srcSet={mobileArt} />}
        <img src={art} alt='' className='card-art' />
      </picture>
      <span className='card-text'>
        {eyebrow && <span className='eyebrow'>{eyebrow}</span>}
        <span className='card-title'>{title.map((line) => <span key={line} className='block'>{line}</span>)}</span>
        {text && <span className='card-copy'>{text}</span>}
        <span className='card-button'>
          {before}
          {button}
          {!before && <ArrowIcon />}
        </span>
      </span>
    </a>
  )
}

export default Card
