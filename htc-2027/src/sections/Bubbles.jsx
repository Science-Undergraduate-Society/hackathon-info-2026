import { useEffect, useRef } from 'react'
import { startBubbles } from './bubbles.js'
import './Bubbles.css'

// Rising bubbles over everything below the hero (see bubbles.js). None for
// visitors who ask for less motion.
export default function Bubbles() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return startBubbles(canvasRef.current, document.getElementById('top'))
  }, [])

  return <canvas ref={canvasRef} className="bubbles" aria-hidden="true" />
}
