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
    return startRipple(canvasRef.current, heroRef.current, '/images/hero.jpg', () =>
      setRippleReady(true),
    )
  }, [])

  return (
    <section id="top" className="hero" ref={heroRef}>
      <canvas
        ref={canvasRef}
        className={`hero__ripple${rippleReady ? ' hero__ripple--ready' : ''}`}
        aria-hidden="true"
      />
      <p className="hero__presenter">UBC’s Science Undergraduate Society presents</p>
      <h1 className="hero__title">Hack The Coast</h1>
      <p className="hero__date">February 27-28, 2027</p>
    </section>
  )
}
