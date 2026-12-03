import { useEffect, useRef, useState } from 'react'
import { wanted } from '../content'
import Countdown from './Countdown'
import { StarIcon } from './Icons'

function Wanted() {
  const section = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setLit(true)
      observer.disconnect()
    }, { rootMargin: '0px 0px -25% 0px' })
    if (section.current) observer.observe(section.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={section} className={`cards plain-section wanted ${lit ? 'is-lit' : ''}`} aria-labelledby='wanted-title'>
      <div className='wanted-top'>
        <h2 id='wanted-title'>{wanted.heading}</h2>
        <div className='wanted-stars' aria-hidden='true'>
          {wanted.groups.map(({ name }, i) => <span key={name} style={{ transitionDelay: `${i * 0.28}s` }}><StarIcon /></span>)}
        </div>
      </div>
      <ul className='wanted-groups'>
        {wanted.groups.map(({ name, skills }, i) => (
          <li key={name} style={{ transitionDelay: `${i * 0.28}s` }}>
            <h3><StarIcon />{name}</h3>
            <p>{skills.join(', ')}</p>
          </li>
        ))}
      </ul>
      <Countdown />
    </section>
  )
}

export default Wanted
