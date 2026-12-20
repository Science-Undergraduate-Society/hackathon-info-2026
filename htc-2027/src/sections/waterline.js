// The water's surface where the hero's sea meets the underwater page, seen
// from just below it: a gently rolling wave with a bright, shimmering edge
// and a glow of light underneath. Below the wave is the underwater teal, so
// the bottom of the painting is cut off along the wave.
//
// The wave's shape is a pure function of position and time (`waveY`), so
// bubbles.js can pop its bubbles exactly on it without the two sharing state.

const UNDERWATER = '#14aabf' // the top colour of the About section
const MEAN = -12 // the wave's resting height above the seam, px at 1440 wide
// Three sine waves rolling different ways at different speeds, so the
// surface never repeats in an obvious way. px and px per second at 1440 wide.
const WAVES = [
  { amp: 7, length: 620, speed: 22, phase: 0 },
  { amp: 4, length: 340, speed: -31, phase: 1.7 },
  { amp: 2, length: 190, speed: 47, phase: 4.1 },
]
const STEP_PX = 6 // spacing of the points the wave is drawn through
const GLOW_PX = 40 // depth of the light under the surface, at 1440 wide
const RIBBON_PX = [3, 9] // thinnest and thickest the surface's lit underside gets

// Bigger screens get a bigger wave; phones a smaller one.
const scaleFor = (width) => Math.min(Math.max(width / 1440, 0.6), 1.5)

// The surface's height at page x and time (ms, the requestAnimationFrame
// clock): px from the seam, negative is up.
export function waveY(x, time, width) {
  const s = scaleFor(width)
  const t = time / 1000
  let y = MEAN
  for (const w of WAVES) y += w.amp * Math.sin((2 * Math.PI * (x / s - w.speed * t)) / w.length + w.phase)
  return y * s
}

export function startWaterline(canvas, { animate }) {
  const ctx = canvas.getContext('2d')
  let width = 0
  let height = 0
  let seam = 0 // the seam's y on the canvas
  let frame = 0
  let visible = false

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    seam = -canvas.offsetTop // the canvas hangs over the seam by this much
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    draw(animate ? performance.now() : 0)
  }

  function draw(time) {
    const s = scaleFor(width)
    const wavePath = new Path2D()
    const points = []
    for (let x = 0; x <= width + STEP_PX; x += STEP_PX) {
      const y = seam + waveY(x, time, width)
      points.push([x, y])
      if (x === 0) wavePath.moveTo(x, y)
      else wavePath.lineTo(x, y)
    }
    ctx.clearRect(0, 0, width, height)

    // Under the wave: the underwater teal, down to where the section's own
    // background takes over.
    const fillPath = new Path2D(wavePath)
    fillPath.lineTo(width, seam)
    fillPath.lineTo(0, seam)
    fillPath.closePath()
    ctx.fillStyle = UNDERWATER
    ctx.fill(fillPath)

    // A soft shade on the painting just above the surface, so the bright
    // edge stands out from it.
    ctx.lineWidth = 2 * s
    for (let i = 1; i <= 4; i++) {
      ctx.save()
      ctx.translate(0, -i * 1.5 * s)
      ctx.strokeStyle = `rgb(10 70 100 / ${0.07 * (1 - i / 5)})`
      ctx.stroke(wavePath)
      ctx.restore()
    }

    // Light just under the surface, fading with depth: the wave's line drawn
    // again lower and lower, fainter each time. Each copy is twice as thick
    // as the step between them, so they overlap instead of showing stripes.
    const layers = 16
    const step = (GLOW_PX * s) / layers
    ctx.lineWidth = step * 2
    for (let i = 1; i <= layers; i++) {
      ctx.save()
      ctx.translate(0, i * step)
      ctx.strokeStyle = `rgb(205 248 255 / ${0.13 * (1 - i / layers) ** 2})`
      ctx.stroke(wavePath)
      ctx.restore()
    }

    // The surface's underside, lit from above: a ribbon under the edge that
    // thickens and thins as the waves roll.
    const t = time / 1000
    const [thin, thick] = RIBBON_PX
    const ribbonPath = new Path2D(wavePath)
    for (let i = points.length - 1; i >= 0; i--) {
      const [x, y] = points[i]
      const swell = 0.5 + 0.5 * Math.sin(x / (140 * s) - t * 0.9) * Math.sin(x / (230 * s) + t * 0.6)
      ribbonPath.lineTo(x, y + (thin + (thick - thin) * swell) * s)
    }
    ribbonPath.closePath()
    ctx.fillStyle = 'rgb(190 245 255 / 0.35)'
    ctx.fill(ribbonPath)

    // The surface itself: brightest where it tilts toward the light, with a
    // shimmer that runs along it.
    const shine = ctx.createLinearGradient(0, 0, width, 0)
    for (let i = 0; i < points.length; i += 6) {
      const [x, y] = points[i]
      const next = points[Math.min(i + 1, points.length - 1)][1]
      const slope = (next - y) / STEP_PX
      const sparkle = Math.sin(x / 37 + t * 2.1) * Math.sin(x / 91 - t * 1.3)
      const light = Math.min(1, Math.max(0.35, 0.7 - slope * 2.5 + sparkle * 0.3))
      shine.addColorStop(Math.min(1, x / width), `rgb(255 255 255 / ${light})`)
    }
    ctx.lineWidth = 2.5 * s
    ctx.lineJoin = 'round'
    ctx.strokeStyle = shine
    ctx.stroke(wavePath)
  }

  function wake() {
    if (animate && visible && !document.hidden && !frame) {
      frame = requestAnimationFrame(loop)
    }
  }

  function loop(time) {
    frame = 0
    if (!visible || document.hidden) return
    draw(time)
    frame = requestAnimationFrame(loop)
  }

  // Only animate while the surface is on screen and the tab is visible.
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  io.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  return () => {
    cancelAnimationFrame(frame)
    io.disconnect()
    document.removeEventListener('visibilitychange', wake)
    ro.disconnect()
  }
}
