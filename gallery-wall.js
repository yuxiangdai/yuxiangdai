// Native module shared by the saved-wall preview and the interactive gallery.
const tau = 2 * Math.PI
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

// Stable variation in the glaze, including after a resize.
const fleck = (row, column) => {
  const n = 43758.5453 * Math.sin(row * 17.13 + column * 69.71)
  return n - Math.floor(n)
}

function paintTiles(ctx, width, height) {
  const h = Math.round(clamp(width / 33, 24, 56))
  const w = 3 * h
  const tiles = []
  const colors = [
    '#244658',
    '#46788a',
    '#82a6ae',
    '#e7c7a5',
    '#69898e',
    '#213e50',
  ]
  const sky = ctx.createLinearGradient(0, 0, width * 0.26, height)
  colors.forEach((color, i) => sky.addColorStop(i / (colors.length - 1), color))
  ctx.fillStyle = '#182e37'
  ctx.fillRect(0, 0, width, height)
  for (let row = 0; row * h < height; row++) {
    const y = row * h
    for (let col = 0; col * w < width + w; col++) {
      const x = col * w - (row % 2 ? w / 2 : 0)
      const angle = fleck(row + 10, col + 41)
      const light = fleck(row, col + 1)
      const variation = Math.sin(((x + 0.4 * y) / width) * 13 + angle * 1.3)
      tiles.push({ x, y, w, h, angle })
      ctx.fillStyle = sky
      ctx.fillRect(x, y, w - 1, h - 1)
      ctx.fillStyle = `rgba(5,30,43,${0.12 + 0.38 * light + variation * 0.12})`
      ctx.fillRect(x, y, w - 1, h - 1)

      // Each sloping tile catches a different part of the same overhead light.
      const glaze = ctx.createLinearGradient(
        x,
        y,
        x + w * (0.2 + angle * 0.35),
        y + h * 1.8
      )
      glaze.addColorStop(0, 'rgba(226,246,250,.27)')
      glaze.addColorStop(0.35 + angle * 0.28, 'rgba(255,255,252,.03)')
      glaze.addColorStop(0.37 + angle * 0.28, 'rgba(7,27,35,.12)')
      glaze.addColorStop(1, 'rgba(15,33,48,.36)')
      ctx.fillStyle = glaze
      ctx.fillRect(x, y, w - 1, h - 1)
      ctx.fillStyle = 'rgba(244,253,255,.42)'
      ctx.fillRect(x + 1, y, w - 3, 1)
      ctx.fillStyle = 'rgba(213,236,242,.21)'
      ctx.fillRect(x, y + 1, 1, h - 2)
      ctx.fillStyle = 'rgba(5,24,35,.4)'
      ctx.fillRect(x + 1, y + h - 2, w - 3, 1)
    }
  }
  return tiles
}

// Paint the saved wall while the Gatsby app is still downloading.
export function previewTiles(canvas) {
  if (!canvas?.isConnected || canvas.hasAttribute('width')) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = canvas.clientWidth
  canvas.height = canvas.clientHeight
  paintTiles(ctx, canvas.width, canvas.height)
}

function shine(ctx, tiles, point) {
  for (const { x, y, w, h, angle } of tiles) {
    const dx = (x + w * angle - point.x) / w
    const dy = (y + h * 0.5 - point.y) / w
    const light = 1 - (dx * dx + dy * dy) / 4
    if (light <= 0) continue
    ctx.fillStyle = `rgba(255,248,222,${light * light * (0.12 + angle * 0.32)})`
    ctx.fillRect(x + 1, y + 1, w - 3, h - 3)
    ctx.fillStyle = `rgba(255,255,245,${light * 0.8})`
    ctx.fillRect(x + 1, y, w - 3, 1)
  }
}

// Sample the same loaded photos for refraction, matching object-fit: cover.
function sampleColumns(ctx, parent) {
  const origin = parent.getBoundingClientRect()
  for (const panel of parent.querySelectorAll('.panel')) {
    const img = panel.querySelector('img')
    if (!img.naturalWidth) continue
    const rect = img.getBoundingClientRect()
    const bounds = panel.getBoundingClientRect()
    const css = getComputedStyle(img)
    const scale = Math.max(
      rect.width / img.naturalWidth,
      rect.height / img.naturalHeight
    )
    const w = img.naturalWidth * scale,
      h = img.naturalHeight * scale
    const x =
      rect.left -
      origin.left +
      ((rect.width - w) * parseFloat(css.objectPosition)) / 100
    const y = rect.top - origin.top + (rect.height - h) / 2
    ctx.save()
    ctx.beginPath()
    ctx.rect(
      bounds.left - origin.left,
      bounds.top - origin.top,
      bounds.width,
      bounds.height
    )
    ctx.clip()
    ctx.filter = css.filter
    ctx.drawImage(img, x, y, w, h)
    ctx.restore()
  }
}

function droplets(ctx, x, y, time) {
  ctx.save()
  ctx.globalAlpha = 1 - time
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.4
    const drift = (32 + fleck(i, 9) * 36) * time
    const height = 4 * time * (1 - time) * (14 + 25 * fleck(i, 2))
    const dx = x + Math.cos(angle) * drift
    const dy = y + Math.sin(angle) * drift * 0.62 - height
    const radius = 1 + fleck(i, 4) * 1.1
    ctx.fillStyle = '#09233199'
    ctx.beginPath()
    ctx.arc(dx, dy, radius, 0, tau)
    ctx.fill()
    ctx.fillStyle = '#ebfbff'
    ctx.beginPath()
    ctx.arc(dx - 0.5, dy - 0.5, radius * 0.7, 0, tau)
    ctx.fill()
  }
  ctx.restore()
}

function ripple(ctx, texture, wave, progress) {
  const { x, y, size } = wave
  const r = 5 + size * (1 - (1 - progress) ** 1.6)
  const fade = (wave.splash ? 1 : 0.68) * (1 - progress) ** 1.5
  const band = Math.min(r * 0.6, 8 + size * 0.055)

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, 0.83)
  // Bend just the passing wavefront, never the prints or text above it.
  ctx.beginPath()
  ctx.arc(0, 0, r, tau, 0, true)
  ctx.arc(0, 0, r - band, 0, tau)
  ctx.clip('evenodd')
  ctx.scale(1, 1 / 0.83)
  const zoom = 1 + Math.min(0.25, (3.6 * fade) / r)
  ctx.scale(zoom, zoom)
  ctx.globalAlpha = fade * 0.9
  ctx.drawImage(texture, -x, -y)
  ctx.restore()

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, 0.83)
  const edge = ctx.createRadialGradient(0, 0, r - band, 0, 0, r)
  edge.addColorStop(0, 'rgba(190,236,255,0)')
  edge.addColorStop(0.26, 'rgba(201,241,255,.18)')
  edge.addColorStop(0.48, 'rgba(2,22,41,.33)')
  edge.addColorStop(0.72, 'rgba(238,255,253,.48)')
  edge.addColorStop(1, 'rgba(209,243,255,0)')
  ctx.globalAlpha = fade
  ctx.fillStyle = edge
  ctx.fillRect(-r, -r, r * 2, r * 2)
  ctx.strokeStyle = 'rgba(232,250,255,.78)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(0, 0, r - band * 0.27, 3.7, 5.05)
  ctx.stroke()
  ctx.restore()

  if (wave.splash && progress < 0.45) droplets(ctx, x, y, progress / 0.45)
}

export default function mountWall(canvas, tiles, water) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const texture = document.createElement('canvas')
  const surface = texture.getContext('2d')
  if (!surface) return
  const parent = canvas.parentElement
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const waves = []
  let cells = [],
    point,
    previous,
    frame,
    redraw

  function paint(now) {
    frame = null
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (tiles) {
      ctx.drawImage(texture, 0, 0)
      if (point) shine(ctx, cells, point)
    }
    while (waves.length && now - waves[0].start > 1050) waves.shift()
    for (const wave of waves) {
      const age = (now - wave.start) / 1050
      if (age > 0 && age < 1) ripple(ctx, texture, wave, age)
    }
    if (waves.length) frame = requestAnimationFrame(paint)
  }
  const requestPaint = () => {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function rebuild() {
    canvas.width = texture.width = parent.clientWidth
    canvas.height = texture.height = parent.clientHeight
    if (tiles) cells = paintTiles(surface, canvas.width, canvas.height)
    else sampleColumns(surface, parent)
    requestPaint()
  }
  const refresh = () => {
    cancelAnimationFrame(redraw)
    redraw = requestAnimationFrame(rebuild)
  }
  function move(e) {
    const tap = e.type === 'pointerdown'
    if (!tap && (reduced.matches || e.pointerType === 'touch')) return
    if (e.target.closest?.('header, footer, a, button, input, select, label')) {
      if (point) leave()
      return
    }
    const bounds = canvas.getBoundingClientRect()
    const x = e.clientX - bounds.left,
      y = e.clientY - bounds.top
    point = { x, y }
    const start = performance.now()
    if (
      water &&
      (tap ||
        !previous ||
        (start - previous.start > 85 &&
          Math.hypot(x - previous.x, y - previous.y) > 28))
    ) {
      const size = tap ? 132 : 82
      previous = { x, y, start, size, splash: tap && !reduced.matches }
      waves.push(previous)
      if (tap) waves.push({ x, y, size: size * 0.76, start: start + 115 })
      if (waves.length > 12) waves.splice(0, waves.length - 12)
    }
    if (tiles || waves.length) requestPaint()
  }
  const leave = () => {
    previous = point = null
    requestPaint()
  }
  const resize = new ResizeObserver((entries) => {
    if (
      entries.some(({ target }) => target !== parent) ||
      canvas.width !== parent.clientWidth ||
      canvas.height !== parent.clientHeight
    )
      refresh()
  })
  rebuild()
  resize.observe(parent)
  // A print can move a column boundary without resizing the canvas.
  if (!tiles) {
    for (const panel of parent.querySelectorAll('.panel')) resize.observe(panel)
  }
  parent.addEventListener('load', refresh, true)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', move, { passive: true })
  document.addEventListener('pointerleave', leave)
  return () => {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(redraw)
    resize.disconnect()
    parent.removeEventListener('load', refresh, true)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', move)
    document.removeEventListener('pointerleave', leave)
    canvas.removeAttribute('width')
    canvas.removeAttribute('height')
  }
}
