import { useLayoutEffect, useState } from 'react'
import { LINKS, navbar } from '../content'
import { newTab } from '../links'
import { PILL_EVENT } from '../scroll'
import MusicButton from './MusicButton'

function Navbar() {
  const [pastHero, setPastHero] = useState(false)

  useLayoutEffect(() => {
    const update = (event: Event) => setPastHero((event as CustomEvent<boolean>).detail)
    window.addEventListener(PILL_EVENT, update)
    return () => window.removeEventListener(PILL_EVENT, update)
  }, [])

  return (
    <header className='navbar'>
      <a href={LINKS.top} className='monogram' aria-label='GTD, back to top'>{navbar.monogram}</a>
      <div className='navbar-actions'>
        <a href={LINKS.hireMe} className={`pill pill-small ${pastHero ? 'is-shown' : ''}`} {...newTab(LINKS.hireMe)}>{navbar.button}</a>
        <MusicButton />
      </div>
    </header>
  )
}

export default Navbar
