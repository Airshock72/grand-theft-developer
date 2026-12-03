import { useEffect, useLayoutEffect } from 'react'
import BackToTop from './components/BackToTop'
import City from './components/City'
import Footer from './components/Footer'
import Missions from './components/Missions'
import Navbar from './components/Navbar'
import Opening from './components/Opening'
import Services from './components/Services'
import Wanted from './components/Wanted'
import { startIntro } from './intro'
import { startScroll } from './scroll'

const ignoreEmptyLink = (event: MouseEvent) => {
  if (event.target instanceof Element && event.target.closest('a[href="#"]')) event.preventDefault()
}

function App() {
  useLayoutEffect(() => startIntro(), [])
  useLayoutEffect(() => startScroll(), [])
  useEffect(() => {
    document.addEventListener('click', ignoreEmptyLink)
    return () => document.removeEventListener('click', ignoreEmptyLink)
  }, [])

  return (
    <>
      <div className='glow' aria-hidden='true' />
      <Navbar />
      <main>
        <Opening />
        <Services />
        <City />
        <Missions />
        <Wanted />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}

export default App
