// Subtle water ripples over an image, following the pointer.
//
// The water's surface is a height grid simulated on the CPU (one cell per
// CELL_PX CSS pixels). Each frame it is uploaded as a texture, and a WebGL
// shader draws the image shifted by the surface's slope, which is what makes
// it look refracted. Simulating on the CPU keeps the WebGL side to one plain
// shader, with no float textures that some phones don't support.

// Tuning: these are what make it gentle rather than dramatic.
const CELL_PX = 4 // size of one simulation cell, in CSS pixels
const DAMPING = 0.965 // fraction of a wave kept each frame (lower fades sooner)
const DROP_RADIUS = 3 // radius of the dip the pointer makes, in cells
const DROP_STRENGTH = 0.6 // depth of that dip
const REFRACTION = 0.03 // how far the image shifts per unit of slope (in UV)
const SHADING = 0.12 // how much slopes facing the light brighten (and others darken)
const IDLE_FRAMES = 240 // frames to keep simulating after the last drop
const AMBIENT_RADIUS = 5 // the water's own drops: wider and gentler than the pointer's
const AMBIENT_STRENGTH = 0.6
const AMBIENT_GAP_MS = [700, 1800] // random pause between them

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  // Row 0 of both textures is the top of the picture, so flip y here.
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D uImage;
uniform sampler2D uHeight;
uniform vec2 uCell;      // one simulation cell, in UV units
uniform vec2 uCoverFrac; // part of the image that is visible (CSS "cover")
uniform float uRefraction;
uniform float uShading;
varying vec2 vUv;

float height(vec2 uv) {
  return texture2D(uHeight, uv).r * 2.0 - 1.0;
}

void main() {
  vec2 slope = vec2(
    height(vUv + vec2(uCell.x, 0.0)) - height(vUv - vec2(uCell.x, 0.0)),
    height(vUv + vec2(0.0, uCell.y)) - height(vUv - vec2(0.0, uCell.y))
  );
  vec2 uv = vUv + slope * uRefraction;
  vec4 color = texture2D(uImage, 0.5 + (uv - 0.5) * uCoverFrac);
  // Faint light from the top left, so ripples show on smooth parts of the
  // painting too, where shifting the image alone changes almost nothing.
  color.rgb += dot(slope, vec2(-0.7, -0.7)) * uShading;
  gl_FragColor = color;
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader))
  }
  return shader
}

function makeTexture(gl, unit) {
  const texture = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  // CLAMP_TO_EDGE and no mipmaps: required for non-power-of-two sizes in WebGL1.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  return texture
}

/**
 * Draws `imageSrc` into `canvas` (cropped like `background-size: cover`) and
 * ripples it when the pointer moves over `target`. Options:
 * - onReady: called once the first frame is drawn.
 * - ambientFrom: if set, the water also ripples on its own, with soft drops
 *   falling at random below this fraction of the canvas height (so they land
 *   on the sea, not the sky), while the canvas is on screen.
 * Returns a cleanup function. Does nothing if WebGL is unavailable, so the
 * caller should keep a plain background underneath.
 */
export function startRipple(canvas, target, imageSrc, { onReady, ambientFrom } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  if (!gl) return () => {}

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER))
  gl.linkProgram(program)
  gl.useProgram(program)

  // One triangle strip covering the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name) => gl.getUniformLocation(program, name)
  gl.uniform1i(uniform('uImage'), 0)
  gl.uniform1i(uniform('uHeight'), 1)
  gl.uniform1f(uniform('uRefraction'), REFRACTION)
  gl.uniform1f(uniform('uShading'), SHADING)

  makeTexture(gl, 0) // image, filled once it loads
  makeTexture(gl, 1) // height grid, refilled every frame
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) // grid rows are 1 byte per cell, any width

  let image = null
  let cols = 0
  let rows = 0
  let current, previous, bytes
  let frame = 0
  let idle = 0
  let lastDrop = null

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)

    cols = Math.ceil(w / CELL_PX)
    rows = Math.ceil(h / CELL_PX)
    current = new Float32Array(cols * rows)
    previous = new Float32Array(cols * rows)
    bytes = new Uint8Array(cols * rows).fill(128) // 128 = flat water
    gl.uniform2f(uniform('uCell'), 1 / cols, 1 / rows)

    if (image) {
      const scale = Math.max(w / image.width, h / image.height)
      gl.uniform2f(uniform('uCoverFrac'), w / (image.width * scale), h / (image.height * scale))
    }
    draw()
  }

  function step() {
    // Classic two-buffer wave equation: each cell moves toward the average of
    // its neighbours, minus where it was last frame, then loses some energy.
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x
        const next =
          ((current[i - 1] + current[i + 1] + current[i - cols] + current[i + cols]) / 2 -
            previous[i]) *
          DAMPING
        previous[i] = next
        bytes[i] = Math.max(0, Math.min(255, Math.round(128 + next * 127)))
      }
    }
    ;[current, previous] = [previous, current]
  }

  function draw() {
    if (!image || !bytes) return
    gl.activeTexture(gl.TEXTURE1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cols, rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  // Only run the loop while there are waves, so an idle page uses no CPU.
  function loop() {
    step()
    draw()
    idle -= 1
    if (idle > 0) {
      frame = requestAnimationFrame(loop)
    } else {
      // Waves are long invisible by now; flatten the leftovers so no faint
      // distortion stays frozen on screen.
      current.fill(0)
      previous.fill(0)
      bytes.fill(128)
      draw()
      frame = 0
    }
  }

  function drop(cx, cy, strength = DROP_STRENGTH, radius = DROP_RADIUS) {
    for (let y = Math.max(1, cy - radius); y <= Math.min(rows - 2, cy + radius); y++) {
      for (let x = Math.max(1, cx - radius); x <= Math.min(cols - 2, cx + radius); x++) {
        const d = Math.hypot(x - cx, y - cy) / radius
        if (d < 1) current[y * cols + x] -= strength * (0.5 + 0.5 * Math.cos(d * Math.PI))
      }
    }
    idle = IDLE_FRAMES
    if (!frame) frame = requestAnimationFrame(loop)
  }

  function onPointerMove(event) {
    if (!image || !cols) return
    const rect = canvas.getBoundingClientRect()
    const cx = Math.floor((event.clientX - rect.left) / CELL_PX)
    const cy = Math.floor((event.clientY - rect.top) / CELL_PX)
    // Skip drops closer than a radius to the last one, so slow movement
    // doesn't pile up into one deep hole.
    if (lastDrop && Math.hypot(cx - lastDrop[0], cy - lastDrop[1]) < DROP_RADIUS) return
    lastDrop = [cx, cy]
    drop(cx, cy)
  }

  const img = new Image()
  img.onload = () => {
    image = img
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    resize()
    onReady?.()
  }
  img.src = imageSrc

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  target.addEventListener('pointermove', onPointerMove)

  // Ambient drops. They only fall while the canvas is on screen and the tab
  // is visible, so the simulation sleeps the rest of the time.
  let onScreen = false
  let ambientTimer = 0
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
  })
  function ambientDrop() {
    const [min, max] = AMBIENT_GAP_MS
    ambientTimer = setTimeout(ambientDrop, min + Math.random() * (max - min))
    if (!onScreen || document.hidden || !image || !cols) return
    const cx = 1 + Math.floor(Math.random() * (cols - 2))
    const cy = Math.floor(rows * (ambientFrom + Math.random() * (1 - ambientFrom)))
    drop(cx, Math.min(cy, rows - 2), AMBIENT_STRENGTH, AMBIENT_RADIUS)
  }
  if (ambientFrom != null) {
    visibility.observe(canvas)
    ambientDrop()
  }

  return () => {
    cancelAnimationFrame(frame)
    clearTimeout(ambientTimer)
    visibility.disconnect()
    observer.disconnect()
    target.removeEventListener('pointermove', onPointerMove)
    img.onload = null
    // Don't call loseContext() here: React StrictMode remounts on the same
    // canvas, and getContext() would then hand back the dead context.
  }
}
