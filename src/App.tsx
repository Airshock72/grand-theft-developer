import { useEffect, useLayoutEffect } from 'react'
import Blog from './components/Blog'
import City from './components/City'
import Clients from './components/Clients'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import Opening from './components/Opening'
import Services from './components/Services'
import { startIntro } from './intro'
import { startScroll } from './scroll'

// Links that have no address yet stay '#': don't let them jump to the top of the page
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
      <Navbar />
      <main>
        <Opening />
        <Services />
        <City />
        <Clients />
        <Blog />
      </main>
      <Footer />
    </>
  )
}

export default App
