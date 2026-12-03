import { useEffect, useState } from 'react'
import { countdown } from '../content'
import { timeLeft } from '../countdown'

function Countdown() {
  const [left, setLeft] = useState(timeLeft)

  useEffect(() => {
    const timer = setInterval(() => setLeft(timeLeft()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className='countdown' role='timer' aria-label={`${left.year} ${countdown.title} ${left.parts[0]} ${countdown.units[0]}`}>
      <p className='countdown-title' aria-hidden='true'>{`${left.year} ${countdown.title}`}</p>
      <ul aria-hidden='true'>
        {left.parts.map((value, i) => (
          <li key={countdown.units[i]}>
            <strong>{String(value).padStart(2, '0')}</strong>
            <span>{countdown.units[i]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Countdown
