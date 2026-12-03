import { useLayoutEffect } from 'react'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import { startIntro } from './intro'

function App() {
  useLayoutEffect(() => startIntro(), [])

  return (
    <>
      <Navbar />
      <main>
        <Hero />
      </main>
    </>
  )
}

export default App
