// Public defaults also determine which study opens first in the local editor.
export const designs = {
  mobile: {
    selected: 'panorama',
    variants: {
      stagger: 'Stagger',
      panorama: 'Panorama',
      evergreen: 'Evergreen',
    },
  },
  label: {
    selected: 'caption',
    variants: {
      caption: 'Caption',
      paper: 'Paper label',
      margin: 'Left margin',
    },
  },
  page: {
    selected: 'open',
    variants: {
      offset: 'Offset title',
      print: 'Inset print',
      open: 'Open page',
    },
  },
  viewer: {
    selected: 'close',
    variants: { home: 'Home link', close: 'Close button', wall: 'Photo wall' },
  },
}

export function designFor(group, preview) {
  const { selected, variants } = designs[group]
  if (group === 'mobile' && preview === 'compact') return 'compact'
  if (group !== 'mobile' && preview === 'original') return undefined
  return Object.hasOwn(variants, preview) ? preview : selected
}
