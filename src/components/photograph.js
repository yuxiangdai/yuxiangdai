import React, { useCallback, useRef, useState } from 'react'

const Photograph = ({
  image,
  sizes,
  originalSizes,
  alt,
  onLoad,
  onError,
  ...props
}) => {
  const { sources, fallback } = image.images
  const lastGood = useRef(null)
  const [backup, setBackup] = useState(null)
  const responsiveSizes = backup?.sizes || sizes

  // The first image request can finish before Gatsby attaches event handlers.
  const captureInitial = useCallback(
    (img) => {
      if (!img?.complete || !img.currentSrc) return
      if (img.naturalWidth) lastGood.current = img.currentSrc
      else setBackup({ src: fallback.src })
    },
    [fallback.src]
  )

  const recover = (event) => {
    // A failed resize shouldn't replace a working photo with a broken image.
    if (
      !backup &&
      lastGood.current &&
      lastGood.current !== event.currentTarget.currentSrc
    ) {
      setBackup({ src: lastGood.current })
    } else if (!backup || (backup.src && backup.src !== fallback.src)) {
      setBackup({ src: fallback.src })
    } else if (backup.src && originalSizes && originalSizes !== sizes) {
      // A restored layout can request a different size before hydration.
      setBackup({ sizes: originalSizes })
    } else {
      onError?.(event)
    }
  }

  return (
    <picture>
      {!backup?.src &&
        sources.map((source) => (
          <source key={source.type} {...source} sizes={responsiveSizes} />
        ))}
      <img
        ref={captureInitial}
        {...(backup?.src ? backup : { ...fallback, sizes: responsiveSizes })}
        width={image.width}
        height={image.height}
        alt={alt}
        decoding="async"
        onLoad={(event) => {
          lastGood.current = event.currentTarget.currentSrc
          onLoad?.(event)
        }}
        onError={recover}
        {...props}
      />
    </picture>
  )
}

export default Photograph
