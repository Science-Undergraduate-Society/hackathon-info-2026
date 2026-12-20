// Bubbles rising through the underwater part of the page. A few drift up on
// their own, a trail follows the mouse, and a click or tap lets out a burst.
// They live on one fixed canvas over the page that ignores the pointer, are
// placed in page coordinates (so they scroll with the water), and pop with a
// little ring when they reach the surface: the wave drawn by waterline.js,
// which rolls along just above the bottom edge of `surface`.

import { waveY } from './waterline.js'

const MAX_BUBBLES = 70
const AMBIENT_EVERY_MS = 700 // one new bubble rises from below the screen this often
const TRAIL_SPACING_PX = 40 // the mouse lets out a bubble each time it moves this far
const BURST_COUNT = 9 // bubbles per click or tap
const POP_MS = 400 // how long the ring of a popped bubble lasts

export function startBubbles(canvas, surface) {
  const ctx = canvas.getContext('2d')
  let bubbles = []
  let pops = []
  let width = 0
  let height = 0
  let surfaceY = 0 // page y of the seam the surface rolls along
  let frame = 0
  let lastTime = 0
  let sinceAmbient = 0
  let lastTrail = null
  let drewLastFrame = false

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    surfaceY = surface.getBoundingClientRect().bottom + window.scrollY
  }

  function add(x, y, radius, speed) {
    if (y - radius <= surfaceY) return
    if (bubbles.length >= MAX_BUBBLES) bubbles.shift()
    bubbles.push({
      x,
      y,
      radius,
      speed, // px per second, upward
      sway: 4 + Math.random() * 8, // side-to-side wobble, px
      phase: Math.random() * Math.PI * 2,
      age: 0,
    })
  }

  function drawBubble(x, y, r) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = 'rgb(255 255 255 / 0.08)'
    ctx.fill()
    ctx.lineWidth = 1.2
    ctx.strokeStyle = 'rgb(255 255 255 / 0.55)'
    ctx.stroke()
    // The glint of light on its top left.
    ctx.beginPath()
    ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2)
    ctx.fillStyle = 'rgb(255 255 255 / 0.75)'
    ctx.fill()
  }

  function loop(time) {
    frame = 0
    if (document.hidden) return
    const dt = Math.min(0.05, (time - (lastTime || time)) / 1000)
    lastTime = time
    const top = window.scrollY

    // Ambient bubbles start just below the bottom of the screen, as long as
    // that is under water.
    sinceAmbient += dt * 1000
    if (sinceAmbient >= AMBIENT_EVERY_MS) {
      sinceAmbient = 0
      add(Math.random() * width, top + height + 10, 2 + Math.random() * 5, 40 + Math.random() * 50)
    }

    // Update bubbles in place to avoid per-frame array/Set allocations.
    const surfaceAt = (x) => surfaceY + waveY(x, time, width)
    let write = 0
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i]
      b.age += dt
      b.y -= b.speed * dt
      const x = b.x + Math.sin(b.age * 2 + b.phase) * b.sway
      if (b.y - b.radius <= surfaceAt(x)) {
        pops.push({ x, radius: b.radius, age: 0 })
      } else if (b.y + b.radius > top - 20) {
        bubbles[write++] = b
      }
    }
    bubbles.length = write

    let popWrite = 0
    for (let i = 0; i < pops.length; i++) {
      const p = pops[i]
      p.age += dt * 1000
      if (p.age < POP_MS) pops[popWrite++] = p
    }
    pops.length = popWrite

    if (bubbles.length || pops.length || drewLastFrame) {
      ctx.clearRect(0, 0, width, height)
      for (const b of bubbles) {
        const y = b.y - top
        if (y - b.radius > height) continue
        drawBubble(b.x + Math.sin(b.age * 2 + b.phase) * b.sway, y, b.radius)
      }
      for (const p of pops) {
        const t = p.age / POP_MS
        ctx.beginPath()
        ctx.ellipse(p.x, surfaceAt(p.x) - top, p.radius * (1 + t * 2.5), p.radius * (0.4 + t), 0, 0, Math.PI * 2)
        ctx.lineWidth = 1
        ctx.strokeStyle = `rgb(255 255 255 / ${0.6 * (1 - t)})`
        ctx.stroke()
      }
      drewLastFrame = bubbles.length > 0 || pops.length > 0
    }
    frame = requestAnimationFrame(loop)
  }

  function onVisibilityChange() {
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
      lastTime = 0
    } else if (!frame) {
      frame = requestAnimationFrame(loop)
    }
  }

  function onPointerMove(event) {
    if (event.pointerType !== 'mouse') return
    const x = event.clientX
    const y = event.clientY + window.scrollY
    if (lastTrail && Math.hypot(x - lastTrail[0], y - lastTrail[1]) < TRAIL_SPACING_PX) return
    lastTrail = [x, y]
    add(x + (Math.random() - 0.5) * 10, y, 1.5 + Math.random() * 3.5, 50 + Math.random() * 40)
  }

  function onPointerDown(event) {
    const x = event.clientX
    const y = event.clientY + window.scrollY
    for (let i = 0; i < BURST_COUNT; i++) {
      add(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 20, 2 + Math.random() * 6, 70 + Math.random() * 90)
    }
  }

  resize()
  window.addEventListener('resize', resize)
  // The hero's height can settle after the first layout (fonts, images).
  const observer = new ResizeObserver(resize)
  observer.observe(surface)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)
  frame = requestAnimationFrame(loop)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
}
