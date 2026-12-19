// Used before the first paint and again when the photo wall changes size.
// Move only the background seams, keeping the composition exactly as saved.
function offsetColumns(wall) {
  const backdrop = document.getElementById('photo-backdrop')
  if (!backdrop || !wall) return
  const { left, width } = backdrop.getBoundingClientRect()
  if (!width) return
  const edges = []
  const prints = wall.dataset.frame === 'none' ? 'figure' : 'figure, picture'
  for (const print of wall.querySelectorAll(prints)) {
    const rect = print.getBoundingClientRect()
    edges.push(rect.left - left, rect.right - left)
  }
  edges.sort((a, b) => a - b)

  // Find the nearest clear point on either side, including when several
  // prints are close together. Leave room between adjacent mobile panels.
  // The extra fraction compensates for subpixel rounding at column boundaries.
  const clearance = Math.max(8, Math.min(16, Math.round(width * 0.012))) + 0.1
  const shift = (line) => {
    for (let gap = clearance; gap >= 1; gap /= 2) {
      let before = line
      let after = line
      for (let i = 0; i < edges.length; i++) {
        const low = edges[i]
        const high = edges[edges.length - 1 - i]
        if (Math.abs(after - low) < gap) after = low + gap
        if (Math.abs(before - high) < gap) before = high - gap
      }
      const nearest = line - before <= after - line ? before : after
      if (Math.abs(nearest - line) <= width * 0.05) return nearest - line
    }
    return 0
  }

  const css = getComputedStyle(backdrop)
  const panels = ['tree', 'ridge', 'forest']
  const offsets = panels.map((name) => {
    const percent = parseFloat(css.getPropertyValue('--' + name + '-line'))
    return shift((width * percent) / 100)
  })
  panels.forEach((name, index) => {
    backdrop.style.setProperty('--' + name + '-shift', offsets[index] + 'px')
  })
}

module.exports = offsetColumns
