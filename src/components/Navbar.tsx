import { useEffect, useState } from 'react'
import { LINKS, navbar } from '../content'

function Navbar() {
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting))
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <header className='navbar'>
      <a href={LINKS.top} className='monogram' aria-label='GTD, back to top'>{navbar.monogram}</a>
      <div className='navbar-actions'>
        <a href={LINKS.hireMe} className={`pill pill-small ${pastHero ? '' : 'invisible'}`}>{navbar.button}</a>
        <button type='button' className='menu-button' aria-label={navbar.menu}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}

export default Navbar
