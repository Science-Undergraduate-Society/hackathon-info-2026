import { Fragment, useEffect, useRef, useState } from 'react'
import { startRipple } from './ripple.js'
import './Hero.css'

// The title's letters are separate elements so they can roll in like a wave
// (see Hero.css). Each word stays one unbreakable piece.
const TITLE = 'Hack The Coast'
const titleWords = TITLE.split(' ').map((word, i, words) => ({
  word,
  firstLetter: words.slice(0, i).join('').length,
}))

export default function Hero() {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const [rippleReady, setRippleReady] = useState(false)

  useEffect(() => {
    // Motion-sensitive visitors keep the still painting.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The painting's horizon is row 729 of 1080, and the sun sits in the
    // middle above it.
    return startRipple(canvasRef.current, heroRef.current, '/images/hero.jpg', {
      waterFrom: 729 / 1080,
      sunX: 0.5,
      ambient: true,
      onReady: () => setRippleReady(true),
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
        {/* The Hack the Coast logo; the title next to it already names it. */}
        <span className="hero__logo" aria-hidden="true" />
        <h1 className="hero__title" aria-label={TITLE}>
          {titleWords.map(({ word, firstLetter }, w) => (
            <Fragment key={word}>
              {w > 0 && ' '}
              <span className="hero__word" aria-hidden="true">
                {[...word].map((letter, i) => (
                  <span key={i} className="hero__letter" style={{ '--letter': firstLetter + i }}>
                    {letter}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </h1>
        <p className="hero__presenter">UBC’s Science Undergraduate Society presents</p>
        <p className="hero__date">February 27-28, 2027</p>
      </div>
    </section>
  )
}
