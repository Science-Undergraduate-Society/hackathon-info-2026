import { useEffect, useRef } from 'react'
import { startWaterline } from './waterline.js'
import './Waterline.css'

// The water's surface between the hero and the underwater page (see
// waterline.js). Visitors who ask for less motion get it still.
export default function Waterline() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return startWaterline(canvasRef.current, { animate })
  }, [])

  return (
    <div className="waterline" aria-hidden="true">
      <canvas ref={canvasRef} className="waterline__canvas" />
    </div>
  )
}
