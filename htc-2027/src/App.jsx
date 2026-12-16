import { useEffect } from 'react'
import { startReveal } from './reveal.js'
import Nav from './sections/Nav.jsx'
import Hero from './sections/Hero.jsx'
import Waterline from './sections/Waterline.jsx'
import About from './sections/About.jsx'
import WhatToExpect from './sections/WhatToExpect.jsx'
import Schedule from './sections/Schedule.jsx'
import FAQ from './sections/FAQ.jsx'
import Team from './sections/Team.jsx'
import Sponsors from './sections/Sponsors.jsx'
import Footer from './sections/Footer.jsx'
import BackToTop from './sections/BackToTop.jsx'
import Bubbles from './sections/Bubbles.jsx'

export default function App() {
  useEffect(() => startReveal(), [])

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Waterline />
        <About />
        <WhatToExpect />
        <Schedule />
        <FAQ />
        <Team />
        <Sponsors />
      </main>
      <Footer />
      <Bubbles />
      <BackToTop />
    </>
  )
}
