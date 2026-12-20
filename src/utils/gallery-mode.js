// Shared by the pre-paint script and React. The same build can be served
// locally for editing and on the public domain for viewing.
function galleryMode() {
  if (
    typeof window === 'undefined' ||
    !['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  )
    return {}
  const query = new URLSearchParams(window.location.search)
  const preview = query.get('preview')
  const compare = query.get('compare')
  const phone = query.get('mobile')
  const mobile = ['stagger', 'panorama', 'evergreen', 'compact'].includes(phone)
    ? phone
    : null
  return {
    editor: !preview && !compare && (window.top === window || !!mobile),
    preview,
    compare,
    mobile,
    // Trying a phone arrangement must not overwrite a desktop draft.
    suffix: mobile ? '-' + mobile : '',
  }
}

module.exports = galleryMode
