const React = require('react')
const offsetColumns = require('./src/utils/offset-columns')
const galleryMode = require('./src/utils/gallery-mode')
const {
  titles,
  parseArrangement,
  readArrangement,
} = require('./src/utils/arrangements')

// Apply the same saved placement before the first paint and during hydration.
const restoreGallery = `(() => {
  const wall = document.getElementById('photo-wall')
  const offset = ${offsetColumns.toString()}
  const { editor, suffix } = (${galleryMode.toString()})()
  if (!editor) return offset(wall)
  try {
    const tiles = localStorage.getItem('alpine-wall' + suffix) === 'tiles'
    if (tiles || localStorage.getItem('alpine-water' + suffix) === 'on') {
      const backdrop = document.getElementById('photo-backdrop')
      if (tiles) backdrop.dataset.wall = 'tiles'
      import('/gallery-wall.js').then(({ previewTiles }) => {
        if (backdrop.dataset.wall === 'tiles') previewTiles(backdrop.querySelector('canvas'))
      }).catch(() => {
        backdrop.dataset.wall = 'columns'
      })
    }
    const frame = localStorage.getItem('alpine-frame' + suffix)
    if (['oak', 'gilt'].includes(frame)) wall.dataset.frame = frame
  } catch {}
  const { layout } = (${readArrangement.toString()})(${JSON.stringify(Object.keys(titles))}, ${parseArrangement.toString()}, suffix)
  wall.dataset.layout = layout.name
  for (const [key, value] of Object.entries(layout.style || {})) {
    wall.style.setProperty(key, value)
  }
  offset(wall)
})()`

// Gatsby generates this manifest before compiling the HTML renderer.
const chunks =
  process.env.NODE_ENV === 'production'
    ? require('./public/webpack.stats.json').namedChunkGroups
    : {}

const preload = (href, as) =>
  React.createElement('link', {
    key: href,
    rel: 'preload',
    as,
    href,
    fetchpriority: 'low',
    crossOrigin: as === 'fetch' ? 'anonymous' : undefined,
  })

const fontsFor = (pathname) => {
  if (['/photos/', '/resume/'].includes(pathname)) return ['crimson-text']
  if (
    ['/', '/about/', '/writing/'].includes(pathname) ||
    pathname.startsWith('/blog/')
  ) {
    return ['inter-title', 'crimson-text']
  }
  return ['inter']
}

exports.onRenderBody = ({
  pathname,
  setHeadComponents,
  setPostBodyComponents,
  loadPageDataSync,
}) => {
  setHeadComponents(
    fontsFor(pathname).map((font) =>
      React.createElement('link', {
        key: `preload-${font}`,
        crossOrigin: 'anonymous',
        rel: 'preload',
        href: `/fonts/${font}-400-latin.woff2`,
        as: 'font',
        type: 'font/woff2',
      })
    )
  )

  if (process.env.NODE_ENV !== 'production' || pathname.startsWith('/404'))
    return

  if (pathname === '/') {
    setPostBodyComponents([
      React.createElement('script', {
        key: 'restore-gallery',
        dangerouslySetInnerHTML: { __html: restoreGallery },
      }),
    ])
  }

  // Start this page's dependencies after the photos, without waiting for
  // Gatsby to download the app, then page-data, then the route bundle.
  const { componentChunkName, staticQueryHashes = [] } =
    loadPageDataSync(pathname)
  const assets = chunks[componentChunkName]?.assets || []
  const page = pathname === '/' ? 'index' : pathname.replace(/^\/|\/$/g, '')
  const pageData = JSON.stringify(`/page-data/${page}/page-data.json`).replace(
    /</g,
    '\\u003c'
  )
  setPostBodyComponents([
    preload('/page-data/app-data.json', 'fetch'),
    // Gatsby includes the query string on its page-data request (e.g. ?photo=).
    React.createElement('script', {
      key: 'page-data',
      dangerouslySetInnerHTML: {
        __html: `(() => {
          const link = document.createElement('link')
          link.rel = 'preload'
          link.as = 'fetch'
          link.crossOrigin = 'anonymous'
          link.fetchPriority = 'low'
          link.href = ${pageData} + location.search
          document.head.appendChild(link)
        })()`,
      },
    }),
    ...assets
      .filter(({ name }) => name.endsWith('.js'))
      .map(({ name }) => preload(`/${name}`, 'script')),
    ...staticQueryHashes.map((id) =>
      preload(`/page-data/sq/d/${id}.json`, 'fetch')
    ),
  ])
}
