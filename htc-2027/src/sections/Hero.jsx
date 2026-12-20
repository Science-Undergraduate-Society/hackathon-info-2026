import { Fragment, useEffect, useRef, useState } from 'react'
import { startRipple } from './ripple.js'
import './Hero.css'

// The title's letters are separate elements so they can roll in like a wave
// (see Hero.css). Each word stays one unbreakable piece.
const TITLE = 'Hack The Coast'
const titleLetters = TITLE.split(' ').map((word, w, words) => {
  const firstLetter = words.slice(0, w).join('').length
  return (
    <Fragment key={word}>
      {w > 0 && ' '}
      <span className="hero__word">
        {[...word].map((letter, i) => (
          <span
            key={i}
            className={letter === 's' ? 'hero__letter hero__letter--s' : 'hero__letter'}
            style={{ '--letter': firstLetter + i }}
          >
            {letter}
          </span>
        ))}
      </span>
    </Fragment>
  )
})

export default function Hero() {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const [rippleReady, setRippleReady] = useState(false)

  useEffect(() => {
    // Motion-sensitive visitors keep the still painting.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The painting's horizon is row 729 of 1080, and the sun sits centered
    // just above it.
    return startRipple(canvasRef.current, heroRef.current, '/images/hero.jpg', {
      waterFrom: 729 / 1080,
      sunX: 0.5,
      sunY: 0.592,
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
        <p className="hero__presenter">UBC’s Science Undergraduate Society presents</p>
        {/* Drawn twice in the same place, like the card art's lettering: a
            navy copy behind for the outline, and the white letters on top. */}
        <h1 className="hero__title" aria-label={TITLE}>
          <span className="hero__title-outline" aria-hidden="true">
            {titleLetters}
          </span>
          <span className="hero__title-fill" aria-hidden="true">
            {titleLetters}
          </span>
        </h1>
        {/* The Hack the Coast logo; the title above it already names it. */}
        <span className="hero__logo" aria-hidden="true" />
        <p className="hero__date">February 27-28, 2027</p>
      </div>
    </section>
  )
}
