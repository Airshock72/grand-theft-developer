import { useEffect, useState } from 'react'
import { navbar } from '../content'
import { startMusic, stopMusic } from '../music'
import { SoundIcon } from './Icons'

function MusicButton() {
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const update = () => {
      if (document.hidden) stopMusic()
      else startMusic()
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
      stopMusic()
    }
  }, [playing])

  return (
    <button type='button' className='music-button' aria-label={navbar.music} aria-pressed={playing} title={navbar.music} onClick={() => setPlaying(!playing)}>
      <SoundIcon on={playing} />
    </button>
  )
}

export default MusicButton
