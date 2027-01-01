// Water ripples, sun glitter, and a gently moving sky on a painting,
// following the pointer.
//
// The water's surface is a height grid simulated on the CPU (one cell per
// CELL_PX CSS pixels). Each frame it is uploaded as a texture, and a WebGL
// shader draws the image shifted by the surface's slope, which is what makes
// it look refracted. Simulating on the CPU keeps the WebGL side to one plain
// shader, with no float textures that some phones don't support.
//
// Only the sea ripples: nothing above the horizon is simulated or shifted,
// and the pointer only makes drops on the water. Above the horizon, soft
// cloud wisps drift slowly past and the sea ripples below. The sea is drawn in perspective: waves travel
// slower and drops are smaller the closer they are to the horizon, and
// squashed top to bottom, so rings flatten into ellipses as they head out
// to sea.
 
// Tuning: these are what make it gentle rather than dramatic.
const CELL_PX = 3 // size of one simulation cell, in CSS pixels
const DAMPING = 0.991 // fraction of a wave kept each frame (lower fades sooner)
const DROP_RADIUS = 4 // radius of the dip the pointer makes, in cells, at the near edge of the sea
const DROP_STRENGTH = 0.55 // depth of that dip
const REFRACTION = 0.025 // how far the image shifts per unit of slope (in UV)
const SHADING = 0.12 // how much slopes facing the light brighten (and others darken)
const FLATTEN = 0.38 // height of a ring over its width at the near edge of the sea
const FAR_LIMIT = 0.08 // water nearer the horizon than this (0 = horizon, 1 = near edge) stays still
const GLITTER = 0.55 // brightness of the sun's glitter on the water
const IDLE_FRAMES = 240 // frames to keep simulating after the last drop
const AMBIENT_RADIUS = 7 // the water's own drops: wider and gentler than the pointer's
const AMBIENT_STRENGTH = 0.35
const AMBIENT_GAP_MS = [500, 1400] // random pause between them
 
const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  // Row 0 of both textures is the top of the picture, so flip y here.
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`
 
const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uImage;
uniform sampler2D uHeight;
uniform vec2 uCell;      // one simulation cell, in UV units
uniform vec2 uCoverFrac; // part of the image that is visible (CSS "cover")
uniform float uHorizon;  // the horizon's height on the canvas, in UV
uniform float uSunX;     // the sun's position across the canvas, in UV
uniform float uSunY;     // the sun's height on the canvas, in UV
uniform float uAspect;   // canvas width over height
uniform float uTime;     // seconds
uniform float uRefraction;
uniform float uShading;
uniform float uGlitter;
varying vec2 vUv;
 
float height(vec2 uv) {
  return texture2D(uHeight, uv).r * 2.0 - 1.0;
}
 
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
 
// Smooth random values between 0 and 1, changing over about one unit.
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
 
// Three soft octaves of noise normalized to 0..1 for painted cloud wisps.
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  float total = 0.0;
  for (int i = 0; i < 3; i++) {
    value += amp * noise(p);
    total += amp;
    p = p * 2.05 + vec2(3.1, 1.7);
    amp *= 0.48;
  }
  return value / total;
}
 
// A soft pulsing glow over the painted sun. It falls off quickly, so it is
// gone before the horizon and leaves no edge there.
const float SUN_GLOW = 0.22; // brightness
const float PULSE_STRENGTH = 0.09; // brightness of the outgoing waves
const float PULSE_SPEED = 0.18;    // waves born per second, per stream
 
vec3 sunGlow(vec2 uv, float breath) {
  vec2 p = vec2((uv.x - uSunX) * uAspect, uv.y - uSunY);
  float d2 = dot(p, p);
  float inner = exp(-d2 * mix(520.0, 360.0, breath));
  float outer = exp(-d2 * mix(130.0, 85.0, breath));
  // Three soft waves, evenly spaced in time, spread out from the sun and
  // fade as they go. Noise makes their edges uneven, like brush strokes.
  float d = sqrt(d2);
  vec2 dir = p / max(d, 0.001);
  float wobble = noise(dir * 5.0 + uTime * 0.25) - 0.5;
  float waves = 0.0;
  for (int i = 0; i < 3; i++) {
    float age = fract(uTime * PULSE_SPEED + float(i) / 3.0);
    float ring = (d + wobble * 0.025 - (0.02 + 0.13 * age)) / (0.012 + 0.02 * age);
    waves += exp(-ring * ring) * smoothstep(0.0, 0.2, age) * (1.0 - age) * (1.0 - age);
  }
 
  // Faint rays that slowly shift around the sun.
  float rays = noise(dir * 9.0 + vec2(uTime * 0.18, -uTime * 0.12));
  rays = smoothstep(0.55, 0.9, rays) * exp(-d2 * 140.0) * 0.07;
 
  return vec3(1.0, 0.82, 0.68) * (waves * PULSE_STRENGTH + rays) +
         (vec3(1.0, 0.93, 0.72) * inner + vec3(1.0, 0.68, 0.62) * outer * 0.55) *
         SUN_GLOW * (0.55 + 0.45 * breath);
}
 
void main() {
  // Calm ~7s breathing shared by the sun halo and the sea's glitter path.
  float breath = 0.5 + 0.5 * sin(uTime * 0.9);
 
  // How near this point of the sea is: 0 on the horizon, 1 at the canvas
  // bottom. Sky is below 0 and doesn't ripple, only drifts and glows.
  float near = (vUv.y - uHorizon) / (1.0 - uHorizon);
  if (near <= 0.0) {
    vec4 sky = texture2D(uImage, 0.5 + (vUv - 0.5) * uCoverFrac);
    float skyH = (uHorizon - vUv.y) / max(uHorizon, 0.001); // 0 horizon, 1 top
    vec2 fromSun = vec2((vUv.x - uSunX) * uAspect, vUv.y - uSunY);
    float sunDistSq = dot(fromSun, fromSun);
    float warmth = exp(-sunDistSq * 3.8);
 
    // Two parallax layers of soft airbrushed clouds stretched horizontally
    // with a gentle warp so they read as coastal cirrus rather than bands.
    vec2 warp = vec2(
      noise(vec2(vUv.x * uAspect * 1.3 - uTime * 0.045, skyH * 2.4)),
      noise(vec2(vUv.x * uAspect * 1.3 + 5.2, skyH * 2.4 + uTime * 0.025))
    );
    vec2 p1 = vec2((vUv.x - 0.5) * uAspect * 1.8 - uTime * 0.09, skyH * 4.4) + (warp - 0.5) * 0.65;
    vec2 p2 = vec2((vUv.x - 0.5) * uAspect * 2.6 - uTime * 0.15 + 4.3, skyH * 6.5 + 1.8) + (warp - 0.5) * 0.35;
 
    float d1 = fbm(p1);
    float d2 = fbm(p2);
    // Only sample the extra sunlit-rim fbm where a cloud is actually present.
    float litRim = d1 > 0.36 ? clamp((d1 - fbm(p1 - vec2(0.0, 0.14))) * 2.2, 0.0, 1.0) : 0.0;
    float clouds = smoothstep(0.42, 0.72, d1) * 0.75 + smoothstep(0.46, 0.78, d2) * 0.45;
    clouds = clamp(clouds, 0.0, 1.0);
 
    // Open up cleanly just above the horizon and soften under the navbar.
    float envelope = smoothstep(0.05, 0.24, skyH) * (1.0 - 0.4 * smoothstep(0.84, 1.0, skyH));
    vec3 coolCloud = vec3(0.95, 0.98, 1.0);
    vec3 warmCloud = vec3(1.0, 0.89, 0.80);
    vec3 cloudColor = mix(coolCloud, warmCloud, clamp(warmth * 0.85 + litRim * 0.45, 0.0, 1.0));
    sky.rgb = mix(sky.rgb, cloudColor, clouds * envelope * (0.28 + 0.12 * warmth));
 
    // Fade the effects out toward the horizon, so they leave no hard edge.
    vec4 painted = texture2D(uImage, 0.5 + (vUv - 0.5) * uCoverFrac);
    gl_FragColor = mix(painted, sky, smoothstep(0.0, 0.7, skyH));
    gl_FragColor.rgb += sunGlow(vUv, breath);
    return;
  }
  // Distant water shifts less, and fades to perfectly still at the horizon.
  float strength = near * smoothstep(0.0, 0.06, near);
 
  vec2 slope = vec2(
    height(vUv + vec2(uCell.x, 0.0)) - height(vUv - vec2(uCell.x, 0.0)),
    height(vUv + vec2(0.0, uCell.y)) - height(vUv - vec2(0.0, uCell.y))
  );
  // Shift more sideways than up and down, along the painted brush strokes.
  vec2 uv = vUv + slope * vec2(1.3, 0.7) * uRefraction * strength;
  uv.y = max(uv.y, uHorizon + 0.002); // never pull sky colours onto the sea
  vec4 color = texture2D(uImage, 0.5 + (uv - 0.5) * uCoverFrac);
  // Lighten and darken the painting's own colour on the slopes, so ripples
  // show on smooth parts without adding white.
  color.rgb *= 1.0 + dot(slope, vec2(-0.3, -0.9)) * uShading * 2.0 * strength;
 
  // Sun glitter: sparkles in a path under the sun that widens toward the
  // viewer. Sparkles are where two drifting noise patterns peak together.
  // They are laid out on the sea's surface (x spreads and depth bunches up
  // toward the horizon), so they shrink with distance, and ripples passing
  // through the path jostle them.
  float n = max(near, 0.05);
  vec2 surface = vec2((uv.x - uSunX) * uAspect, 1.0) / n;
  float a = noise(surface * vec2(36.0, 70.0) + vec2(uTime * 0.8, 0.0));
  float b = noise(surface * vec2(44.0, 90.0) - vec2(uTime * 0.5, uTime * 0.9));
  float sparkle = smoothstep(0.5, 0.85, a * b);
  float path = exp(-pow((uv.x - uSunX) * uAspect / (0.04 + 0.2 * near), 2.0));
  // Out by the horizon the sparkles would be smaller than a pixel and
  // flicker as streaks, so they fade in a little nearer.
  float glitter = uGlitter * (0.94 + 0.1 * breath);
  color.rgb += vec3(1.0, 0.96, 0.86) * sparkle * path * glitter * smoothstep(0.06, 0.16, near);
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
 * ripples its sea when the pointer moves over `target`. Options:
 * - waterFrom: where the sea starts, as a fraction of the image's height
 *   (its horizon). Required: nothing above it ever moves.
 * - sunX: where the sun is across the image, as a fraction of its width.
 *   The glitter path runs below it and the sun halo breathes around it.
 * - sunY: where the sun is down the image, as a fraction of its height.
 *   Defaults slightly above the horizon.
 * - ambient: if true, the sea also ripples on its own, with soft drops at
 *   random spots, while the canvas is on screen.
 * - onReady: called once the first frame is drawn.
 * Returns a cleanup function. Does nothing if WebGL is unavailable, so the
 * caller should keep a plain background underneath.
 */
export function startRipple(
  canvas,
  target,
  imageSrc,
  { waterFrom, sunX = 0.5, sunY = waterFrom - 0.083, ambient = false, onReady } = {},
) {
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
  gl.uniform1f(uniform('uGlitter'), GLITTER)
  const uTime = uniform('uTime')
 
  makeTexture(gl, 0) // image, filled once it loads
  makeTexture(gl, 1) // height grid, refilled every frame
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) // grid rows are 1 byte per cell, any width
 
  let image = null
  let cols = 0
  let rows = 0
  let current, previous, bytes
  // Per grid row: how much smaller things look across (scaleX) and top to
  // bottom (scaleY) than at the near edge of the sea, and the matching wave
  // speed terms. Rows above firstRow (sky, and sea too far out) never move.
  let scaleX, scaleY, speedX, speedY
  let firstRow = 0
  let frame = 0
  let idle = 0
  let lastDrop = null
  let heightDirty = false
  let heightAllocated = false
  let cachedRect = null
  const startTime = performance.now()
 
  function invalidateRect() {
    cachedRect = null
  }
 
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h || !image) return
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    cachedRect = null
 
    cols = Math.ceil(w / CELL_PX)
    rows = Math.ceil(h / CELL_PX)
    current = new Float32Array(cols * rows)
    previous = new Float32Array(cols * rows)
    bytes = new Uint8Array(cols * rows).fill(128) // 128 = flat water
    heightAllocated = false
    heightDirty = true
    gl.uniform2f(uniform('uCell'), 1 / cols, 1 / rows)
 
    // Where the horizon and sun land on the canvas once the image is cropped.
    const scale = Math.max(w / image.width, h / image.height)
    const cover = [w / (image.width * scale), h / (image.height * scale)]
    const horizon = 0.5 + (waterFrom - 0.5) / cover[1]
    gl.uniform2f(uniform('uCoverFrac'), cover[0], cover[1])
    gl.uniform1f(uniform('uHorizon'), horizon)
    gl.uniform1f(uniform('uSunX'), 0.5 + (sunX - 0.5) / cover[0])
    gl.uniform1f(uniform('uSunY'), 0.5 + (sunY - 0.5) / cover[1])
    gl.uniform1f(uniform('uAspect'), w / h)
 
    // Perspective on a flat sea: size across shrinks in step with the height
    // above the canvas bottom up to the horizon, and size top to bottom with
    // its square. Wave speed scales the same way, and the wave equation
    // below takes speed squared.
    scaleX = new Float32Array(rows)
    scaleY = new Float32Array(rows)
    speedX = new Float32Array(rows)
    speedY = new Float32Array(rows)
    firstRow = rows
    for (let y = rows - 1; y >= 0; y--) {
      const near = ((y + 0.5) / rows - horizon) / (1 - horizon)
      if (near < FAR_LIMIT) break
      firstRow = y
      scaleX[y] = near
      scaleY[y] = near * near * FLATTEN
      speedX[y] = 0.5 * scaleX[y] ** 2
      speedY[y] = 0.5 * scaleY[y] ** 2
    }
    firstRow = Math.max(firstRow, 1)
    draw()
  }
 
  function step() {
    // Two-buffer wave equation: each cell accelerates toward its neighbours,
    // faster across than up and down, and slower out at sea; then it loses
    // some energy. With both speed terms at 0.5 this is the classic ripple
    // filter (average of the four neighbours, minus the last frame).
    for (let y = firstRow; y < rows - 1; y++) {
      const sx = speedX[y]
      const sy = speedY[y]
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x
        const c = current[i]
        const next =
          (2 * c -
            previous[i] +
            sx * (current[i - 1] + current[i + 1] - 2 * c) +
            sy * (current[i - cols] + current[i + cols] - 2 * c)) *
          DAMPING
        previous[i] = next
        bytes[i] = Math.max(0, Math.min(255, Math.round(128 + next * 127)))
      }
    }
    ;[current, previous] = [previous, current]
    heightDirty = true
  }
 
  function draw() {
    if (!image || !bytes) return
    gl.uniform1f(uTime, (performance.now() - startTime) / 1000)
    if (heightDirty) {
      gl.activeTexture(gl.TEXTURE1)
      if (heightAllocated) {
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes)
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cols, rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes)
        heightAllocated = true
      }
      heightDirty = false
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
 
  // The glitter moves all the time, so frames run whenever the canvas is on
  // screen and the tab is visible, and stop otherwise. The wave simulation
  // only runs while there are waves.
  let onScreen = false
  function loop() {
    frame = 0
    if (!onScreen || document.hidden) return
    if (idle > 0) {
      step() // twice a frame, so waves travel faster
      step()
      idle -= 1
      if (idle === 0) {
        // Waves are long invisible by now; flatten the leftovers so no faint
        // distortion stays frozen on screen.
        current.fill(0)
        previous.fill(0)
        bytes.fill(128)
        heightDirty = true
      }
    }
    draw()
    frame = requestAnimationFrame(loop)
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(loop)
  }
 
  // A dip in the water, smaller and flatter the further out it is. Returns
  // false for points too far out to ripple, or not on the water at all.
  function drop(cx, cy, strength, radius) {
    if (cy < firstRow || cy > rows - 2) return false
    const rx = Math.max(1, radius * scaleX[cy])
    const ry = Math.max(1, radius * scaleY[cy])
    for (let y = Math.max(firstRow, Math.floor(cy - ry)); y <= Math.min(rows - 2, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(cols - 2, Math.ceil(cx + rx)); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry)
        if (d < 1) current[y * cols + x] -= strength * (0.5 + 0.5 * Math.cos(d * Math.PI))
      }
    }
    idle = IDLE_FRAMES
    wake()
    return true
  }
 
  function onPointerMove(event) {
    if (!image || !cols) return
    const rect = cachedRect || (cachedRect = canvas.getBoundingClientRect())
    const cx = Math.floor((event.clientX - rect.left) / CELL_PX)
    const cy = Math.floor((event.clientY - rect.top) / CELL_PX)
    if (cy < firstRow || cy > rows - 2) return // over the sky, or too far out
    // Skip drops closer than a drop's size to the last one, so slow movement
    // doesn't pile up into one deep hole.
    if (lastDrop) {
      const dx = (cx - lastDrop[0]) / (DROP_RADIUS * scaleX[cy])
      const dy = (cy - lastDrop[1]) / Math.max(1, DROP_RADIUS * scaleY[cy])
      if (Math.hypot(dx, dy) < 1) return
    }
    lastDrop = [cx, cy]
    drop(cx, cy, DROP_STRENGTH, DROP_RADIUS)
  }
 
  const img = new Image()
  img.onload = () => {
    image = img
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    resize()
    onReady?.()
    wake()
  }
  img.src = imageSrc
 
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  target.addEventListener('pointermove', onPointerMove)
 
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (onScreen) wake()
  })
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('scroll', invalidateRect, { passive: true })
 
  // Ambient drops, at random spots on the water within reach of the waves.
  let ambientTimer = 0
  function ambientDrop() {
    const [min, max] = AMBIENT_GAP_MS
    ambientTimer = setTimeout(ambientDrop, min + Math.random() * (max - min))
    if (!onScreen || document.hidden || !image || !cols) return
    const cx = 1 + Math.floor(Math.random() * (cols - 2))
    const cy = firstRow + Math.floor(Math.random() * (rows - 1 - firstRow))
    drop(cx, cy, AMBIENT_STRENGTH, AMBIENT_RADIUS)
  }
  if (ambient) ambientDrop()
 
  return () => {
    cancelAnimationFrame(frame)
    frame = 0
    onScreen = false
    clearTimeout(ambientTimer)
    visibility.disconnect()
    observer.disconnect()
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener('scroll', invalidateRect)
    target.removeEventListener('pointermove', onPointerMove)
    img.onload = null
    // Don't call loseContext() here: React StrictMode remounts on the same
    // canvas, and getContext() would then hand back the dead context.
  }
}
 