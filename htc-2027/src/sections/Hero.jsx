import { useEffect, useRef, useState } from 'react'
import { startRipple } from './ripple.js'
import './Hero.css'

export default function Hero() {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const [rippleReady, setRippleReady] = useState(false)

  useEffect(() => {
    // Motion-sensitive visitors keep the still painting.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The painting's horizon is 64% of the way down; the sea's own ripples
    // start a little below it.
    return startRipple(canvasRef.current, heroRef.current, '/images/hero.jpg', {
      onReady: () => setRippleReady(true),
      ambientFrom: 0.68,
    })
  }, [])

  return (
    <section id="top" className="hero" ref={heroRef}>
      <canvas
        ref={canvasRef}
        className={`hero__ripple${rippleReady ? ' hero__ripple--ready' : ''}`}
        aria-hidden="true"
      />
      <div className="hero__text">
        <h1 className="hero__title">Hack The Coast</h1>
        <p className="hero__presenter">UBC’s Science Undergraduate Society presents</p>
        <p className="hero__date">February 27-28, 2027</p>
      </div>
    </section>
  )
}
