// Keep these widths in step with the PhotoWall grid in pages/index.js.
const portrait = ['min(33vw, 23vh)', 'min(22vw, 23vh)']
const sizes = {
  tree: portrait,
  sunset: portrait,
  ridge: ['min(48vw, 24vh)', 'min(37vw, 31vh)'],
  tusk: ['min(36vw, 21vh)', 'min(34vw, 33vh)'],
  forest: ['min(51vw, 25vh)', 'min(38vw, 31vh)'],
}

// Reuse the backdrop's file unless the edited print needs more pixels.
module.exports = function printSizes(position, width) {
  const [narrow, wide] = sizes[position]
  const hint = (base) => (width ? `max(${base}, ${width}px)` : base)
  return `(max-width: 760px) ${hint(narrow)}, ${hint(wide)}`
}
