import { useEffect, useRef, useState } from 'react'
import { team } from '../data/team.js'
import './Team.css'

const SECONDS_PER_CLAM = 5
const RESUME_DELAY_MS = 1500

export default function Team() {
  // The list is rendered twice so scrolling can loop without a gap: once
  // past one copy's width, scrollLeft wraps silently back to the start.
  const clams = [...team, ...team]
  const rowRef = useRef(null)
  const trackRef = useRef(null)
  const dragRef = useRef(null)
  const pauseUntilRef = useRef(0)
  const hoveringRef = useRef(false)
  const focusingRef = useRef(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const row = rowRef.current
    const track = trackRef.current
    if (!row || !track) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let lastTime = 0
    let visible = false
    let pos = row.scrollLeft
    let lastWritten = pos

    const pauseBriefly = () => {
      pauseUntilRef.current = Date.now() + RESUME_DELAY_MS
    }

    const onScroll = () => {
      if (Math.abs(row.scrollLeft - lastWritten) <= 2) return
      pos = row.scrollLeft
      lastWritten = pos
      if (!dragRef.current) pauseBriefly()
    }

    const loop = (time) => {
      frame = 0
      if (!visible || document.hidden) {
        lastTime = 0
        return
      }
      const dt = Math.min(0.05, (time - (lastTime || time)) / 1000)
      lastTime = time

      const paused =
        dragRef.current ||
        hoveringRef.current ||
        focusingRef.current ||
        Date.now() < pauseUntilRef.current

      if (!paused) {
        const half = track.scrollWidth / 2
        if (half > 0) {
          const speed = half / (team.length * SECONDS_PER_CLAM)
          pos += speed * dt
          if (pos >= half) pos -= half
          row.scrollLeft = pos
          lastWritten = row.scrollLeft
        }
      }

      frame = requestAnimationFrame(loop)
    }

    const wake = () => {
      if (visible && !document.hidden && !frame) {
        frame = requestAnimationFrame(loop)
      }
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) lastTime = 0
      wake()
    })
    io.observe(row)
    row.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', wake)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      row.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])

  function onPointerDown(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const row = rowRef.current
    if (!row) return
    dragRef.current = { x: event.clientX, scrollLeft: row.scrollLeft }
    row.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  function onPointerMove(event) {
    const drag = dragRef.current
    const row = rowRef.current
    if (!drag || !row) return
    row.scrollLeft = drag.scrollLeft - (event.clientX - drag.x)
  }

  function endDrag(event) {
    if (!dragRef.current) return
    dragRef.current = null
    pauseUntilRef.current = Date.now() + RESUME_DELAY_MS
    rowRef.current?.releasePointerCapture?.(event.pointerId)
    setDragging(false)
  }

  return (
    <section className="team">
      <img className="team__reef" src="/images/reef.jpg" width="1440" height="1030" loading="lazy" decoding="async" alt="" />
      <img className="team__seal" src="/images/mascot-seal.png" width="560" height="491" loading="lazy" decoding="async" alt="" />
      <img className="team__orca" src="/images/mascot-orca.png" width="420" height="540" loading="lazy" decoding="async" alt="" />
      <div id="team" className="team__intro">
        <h2 className="team__heading" data-reveal>
          Meet the Team
        </h2>
        <p className="team__text" data-reveal>
          These are the organizers behind the hackathon!
        </p>
      </div>
      <div
        ref={rowRef}
        className={dragging ? 'team__row team__row--dragging' : 'team__row'}
        onPointerEnter={() => {
          hoveringRef.current = true
        }}
        onPointerLeave={() => {
          hoveringRef.current = false
        }}
        onFocus={() => {
          focusingRef.current = true
        }}
        onBlur={() => {
          focusingRef.current = false
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <ul ref={trackRef} className="team__track">
          {clams.map((member, i) => {
            const isCopy = i >= team.length
            return (
              <li
                key={i}
                className={isCopy ? 'clam clam--copy' : 'clam'}
                aria-hidden={isCopy || undefined}
                tabIndex={isCopy ? -1 : 0}
              >
                <img className="clam__shell" src="/images/clam.png" decoding="async" draggable={false} alt="" />
                <img className="clam__photo" src={member.photo} decoding="async" draggable={false} alt="" />
                <p className="clam__caption">
                  {member.name}
                  <br />
                  {member.role}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
