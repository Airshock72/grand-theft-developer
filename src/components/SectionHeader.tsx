import { newTab } from '../links'
import { ArrowIcon } from './Icons'

interface SectionHeaderProps {
  id: string
  title: string
  linkText: string
  link: string
}

function SectionHeader({ id, title, linkText, link }: SectionHeaderProps) {
  return (
    <div className='section-header'>
      <h2 id={id}>{title}</h2>
      <a href={link} {...newTab(link)} aria-label={`${linkText}: ${title}`}>{linkText}<ArrowIcon /></a>
    </div>
  )
}

export default SectionHeader
