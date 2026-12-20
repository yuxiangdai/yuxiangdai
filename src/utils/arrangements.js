// Each pair marks a corner on the wall, in percent. Past the midpoint the
// right or bottom edge of the print is anchored instead of its left or top.
const presets = {
  original: {
    wide: {
      tree: [2, 0],
      sunset: [33, 6],
      tusk: [90, 3],
      ridge: [8, 100],
      forest: [90, 97],
    },
    narrow: {
      tree: [0, 0],
      sunset: [97, 4],
      tusk: [100, 49],
      ridge: [0, 75],
      forest: [90, 100],
    },
  },
  drift: {
    wide: {
      tree: [5, 5],
      sunset: [31, 0],
      tusk: [95, 12],
      ridge: [13, 98],
      forest: [89, 91],
    },
    narrow: {
      tree: [5, 3],
      sunset: [93, 0],
      tusk: [98, 48],
      ridge: [1, 71],
      forest: [84, 98],
    },
  },
  cove: {
    wide: {
      tree: [3, 9],
      sunset: [96, 3],
      tusk: [34, 16],
      ridge: [12, 100],
      forest: [90, 95],
    },
    narrow: {
      tree: [1, 0],
      sunset: [100, 7],
      tusk: [2, 49],
      ridge: [98, 74],
      forest: [12, 100],
    },
  },
  cascade: {
    wide: {
      tree: [4, 1],
      sunset: [99, 92],
      tusk: [1, 95],
      ridge: [30, 8],
      forest: [37, 100],
    },
    narrow: {
      tree: [4, 3],
      sunset: [94, 99],
      tusk: [93, 32],
      ridge: [99, 0],
      forest: [0, 81],
    },
  },
  canopy: {
    wide: {
      tree: [38, 99],
      sunset: [92, 96],
      tusk: [1, 83],
      ridge: [10, 1],
      forest: [86, 5],
    },
    narrow: {
      tree: [2, 98],
      sunset: [98, 93],
      tusk: [100, 5],
      ridge: [2, 0],
      forest: [87, 25],
    },
  },
  dusk: {
    wide: {
      tree: [99, 4],
      sunset: [6, 98],
      tusk: [1, 5],
      ridge: [37, 0],
      forest: [82, 97],
    },
    narrow: {
      tree: [97, 0],
      sunset: [2, 6],
      tusk: [99, 47],
      ridge: [31, 99],
      forest: [1, 74],
    },
  },
}

const titles = Object.fromEntries(
  ['default', 'previous', ...Object.keys(presets)].map((key) => [
    key,
    key[0].toUpperCase() + key.slice(1),
  ])
)

// Used by React and the small pre-paint script in gatsby-ssr.js. Only known
// print names and bounded numeric values can contribute to a shared layout.
function parseArrangement(code, keys) {
  if (keys.includes(code)) return { name: code, base: code, code }
  if (typeof code !== 'string' || code.length > 350) return null
  const [version, base, size, ...prints] = code.split('~')
  const names = new Set(['tree', 'sunset', 'ridge', 'tusk', 'forest'])
  if (version !== 'v1' || !keys.includes(base) || prints.length !== names.size)
    return null
  if (!/^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(size)) return null
  const [width, height] = size.split('x').map(Number)
  if (!(width >= 1 && height >= 1 && width < 50000 && height < 50000))
    return null

  const positions = {}
  const style = {
    '--wall-width': (100 * width) / height + 'cqh',
    '--wall-height': (100 * height) / width + 'cqw',
  }
  for (const [order, print] of prints.entries()) {
    const [name, ...values] = print.split('-')
    const [x, y, w] = values.map(Number)
    if (
      !names.delete(name) ||
      values.length !== 3 ||
      !values.every((value) => /^\d+(?:\.\d+)?$/.test(value))
    )
      return null
    const h = w * (name === 'tree' || name === 'sunset' ? 1.5 : 2 / 3)
    if (
      !(x >= 0 && y >= 0 && w > 0 && x + w <= width + 1 && y + h <= height + 1)
    )
      return null
    positions[name] = [x, y, w]
    style['--' + name + '-x'] = (100 * x) / width + '%'
    style['--' + name + '-y'] = (100 * y) / height + '%'
    style['--' + name + '-width'] = (100 * w) / width + '%'
    style['--' + name + '-order'] = order + 1
  }
  return { name: 'custom', base, code, style, positions, size }
}

function readArrangement(keys, parse, suffix = '') {
  let layout, saved
  if (typeof window !== 'undefined') {
    if (location.hash.startsWith('#layout='))
      layout = parse(location.hash.slice(8), keys)
    try {
      saved = parse(localStorage.getItem('alpine-custom' + suffix), keys)
      const selected = localStorage.getItem('alpine-layout' + suffix)
      if (!layout)
        layout = selected === 'custom' ? saved : parse(selected, keys)
    } catch {
      // Shared links work even if storage is blocked.
    }
  }
  if (layout?.name === 'custom') saved = layout
  return {
    layout: layout || parse('default', keys),
    saved: saved?.name === 'custom' ? saved : null,
  }
}

// Keep the chosen print sizes, offsets and layer order in the editor's format.
const defaultStyle = parseArrangement(
  [
    'v1~default~1431.86x521.3',
    'tusk-276.83-251.95-271.05',
    'ridge-391.82-35.2-250.2',
    'tree-627.82-231.98-192.88',
    'forest-771.52-8.2-250.2',
    'sunset-897.46-203.2-192.88',
  ].join('~'),
  Object.keys(titles)
).style

const previousStyle = parseArrangement(
  [
    'v1~canopy~1096.63x543.28',
    'ridge-174.73-5.43-260.77',
    'sunset-739.52-220.05-201.01',
    'tusk-90.7-262.59-282.48',
    'tree-459.32-241.77-201.01',
    'forest-621.31-23.77-260.77',
  ].join('~'),
  Object.keys(titles)
).style

// Portrait walls share the editor's [left, top, width] coordinates. Scaling
// the whole group keeps the uneven spaces intact on shorter phones.
const phoneWalls = {
  stagger: [
    540,
    {
      ridge: [2, 34, 196],
      sunset: [218, 0, 123],
      tree: [19, 190, 128],
      forest: [168, 211, 182],
      tusk: [99, 402, 207],
    },
  ],
  panorama: [
    576,
    {
      tree: [11, 0, 103],
      forest: [134, 19, 197],
      ridge: [20, 177, 315],
      tusk: [0, 423, 207],
      sunset: [229, 405, 114],
    },
  ],
  evergreen: [
    468,
    {
      tree: [8, 16, 169],
      ridge: [203, 0, 147],
      tusk: [193, 118, 152],
      sunset: [211, 248, 131],
      forest: [0, 303, 187],
    },
  ],
}

const mobileStyles = Object.fromEntries(
  Object.entries(phoneWalls).map(([id, [height, prints]]) => {
    const codes = Object.entries(prints).map(([name, coords]) =>
      [name, ...coords].join('-')
    )
    const code = ['v1', 'default', '350x' + height, ...codes].join('~')
    return [id, parseArrangement(code, Object.keys(titles)).style]
  })
)

module.exports = {
  presets,
  titles,
  defaultStyle,
  previousStyle,
  mobileStyles,
  parseArrangement,
  readArrangement,
}
