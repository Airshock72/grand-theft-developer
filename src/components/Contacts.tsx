import { contacts } from '../content'
import { newTab } from '../links'
import { SocialIcon } from './Icons'

function Contacts({ iconsOnly = false }: { iconsOnly?: boolean }) {
  return (
    <ul className={`contacts ${iconsOnly ? 'contacts-icons' : ''}`} aria-label='Contact me'>
      {contacts.map(({ name, text, link }) => (
        <li key={name}>
          <a href={link} aria-label={`${name}: ${text}`} {...newTab(link)}>
            <SocialIcon name={name} />
            {!iconsOnly && <span>{text}</span>}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default Contacts
