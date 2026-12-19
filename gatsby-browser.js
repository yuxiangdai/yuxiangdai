// Optional path-only pageviews. Ignore changes to photo IDs and anchors.
exports.onRouteUpdate = ({ location, prevLocation }) => {
  const code = process.env.GATSBY_GOATCOUNTER_CODE
  if (
    process.env.NODE_ENV !== 'production' ||
    !code ||
    !/^[a-z0-9-]+$/i.test(code) ||
    !['yuxiangdai.com', 'www.yuxiangdai.com'].includes(
      window.location.hostname
    ) ||
    prevLocation?.pathname === location.pathname ||
    navigator.doNotTrack === '1' ||
    navigator.globalPrivacyControl
  ) {
    return
  }

  const path = encodeURIComponent(location.pathname)
  fetch(`https://${code}.goatcounter.com/count?p=${path}`, {
    mode: 'no-cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
    keepalive: true,
  }).catch(() => {
    // A blocked counter should never interfere with navigation.
  })
}
