import { useLayoutEffect, useState } from 'react'
import { LINKS, navbar } from '../content'
import { PILL_EVENT } from '../scroll'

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
        <a href={LINKS.hireMe} className={`pill pill-small ${pastHero ? 'is-shown' : ''}`}>{navbar.button}</a>
        <button type='button' className='menu-button' aria-label={navbar.menu}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}

export default Navbar
