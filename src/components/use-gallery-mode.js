import { useEffect, useState } from 'react'
import galleryMode from '../utils/gallery-mode'

// Match the static HTML on the first render, even on a local production build.
export default function useGalleryMode() {
  const [mode, setMode] = useState({})
  useEffect(() => {
    const local = galleryMode()
    if (local.editor || local.preview || local.compare) setMode(local)
  }, [])
  return mode
}
