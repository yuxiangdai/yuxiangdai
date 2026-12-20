import React, { useState } from 'react'
import styled, { keyframes } from 'styled-components'

import Layout from '../components/layout'
import Photograph from '../components/photograph'
import useGalleryMode from '../components/use-gallery-mode'
import { designFor } from '../utils/designs'
import photoIds from '../utils/photo-ids'
import { graphql, Link, navigate } from 'gatsby'

const PhotosPageWrapper = styled.div`
  background: #0a0a0a;
  font-family: 'Crimson Text', Georgia, 'Times New Roman', serif;
  min-height: 100svh;
  overflow: hidden;
  position: relative;
`

const GalleryContainer = styled.div`
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  height: 100dvh;
  width: 100vw;
  position: relative;
  z-index: 1;

  /* Hide scrollbar completely for cleaner look */
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
`

const ImageSlide = styled.div`
  flex: none;
  width: 100vw;
  height: 100%;
  scroll-snap-align: start;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 2rem 2rem 4.5rem;
  overflow: hidden;

  picture {
    min-width: 0;
    width: min(94vw, 1800px);
    height: 100%;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: center / contain no-repeat;
  }

  @media (max-width: 700px) {
    padding: 1rem 1rem 4.75rem;
    [data-return='wall'] & {
      padding-bottom: 7rem;
    }
  }
`

const Caption = styled.div`
  position: absolute;
  bottom: 3rem;
  left: 3rem;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.8rem;
  font-weight: 400;
  letter-spacing: 0.05em;
  text-transform: lowercase;
  [data-return='wall'] & {
    left: 10rem;
    right: 9rem;
  }
  @media (max-width: 700px) {
    left: 1rem;
    right: 7.5rem;
    bottom: 1rem;
    line-height: 1.3;
    [data-return='wall'] & {
      left: 1rem;
      right: 1rem;
      bottom: 3.6rem;
    }
  }
`

const ReturnLink = styled(Link)`
  position: fixed;
  z-index: 200;
  left: clamp(1rem, 3vw, 3rem);
  top: max(0.65rem, env(safe-area-inset-top));
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #f5f4ec;
  font-size: 1rem;
  text-decoration: none;
  text-shadow: 0 1px 6px #000;
  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
  &[data-kind='close'] {
    left: auto;
    right: clamp(1rem, 3vw, 3rem);
    width: 44px;
    justify-content: center;
    border-radius: 50%;
    border: 1px solid #ffffff47;
    background: #0a0a0a99;
  }
  &[data-kind='wall'] {
    top: auto;
    bottom: 2.4rem;
    @media (max-width: 700px) {
      bottom: 0.8rem;
    }
  }
`

const returnOptions = {
  home: (
    <>
      <span aria-hidden="true">←</span> Home
    </>
  ),
  close: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path d="M3 3l14 14M17 3L3 17" />
    </svg>
  ),
  wall: (
    <>
      <svg
        width="24"
        height="20"
        viewBox="0 0 24 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M3 2h8v5H3zM14 0h8v5h-8zM0 10h8v5H0zM10 9h5v10h-5zM18 7h5v10h-5z" />
      </svg>{' '}
      Photo wall
    </>
  ),
}

const NavigationButton = styled.button`
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  cursor: pointer;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.7;
  transition:
    opacity 0.2s ease,
    background 0.2s ease;
  font-family: system-ui, sans-serif;
  font-size: 18px;

  &:hover {
    opacity: 1;
    background: rgba(0, 0, 0, 0.8);
  }

  ${(props) => (props.$direction === 'prev' ? 'left: 2rem;' : 'right: 2rem;')}
`

const CountdownContainer = styled.div`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 200;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(0, 0, 0, 0.4);
  padding: 0.5rem 0.8rem;
  border-radius: 20px;
  backdrop-filter: blur(8px);
  opacity: ${(props) => (props.$isVisible ? 0.8 : 0)};
  transition: opacity 0.3s ease;
  @media (max-width: 700px) {
    right: 1rem;
    bottom: 1rem;
  }
`

const CountdownBar = styled.div`
  width: 40px;
  height: 3px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
  position: relative;
`

const fill = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`

const CountdownProgress = styled.div`
  height: 100%;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 2px;
  transform-origin: left;
  animation: ${fill} 5s linear forwards;
`

const CountdownText = styled.span`
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.7rem;
  font-weight: 400;
  letter-spacing: 0.05em;
  text-transform: lowercase;
`

const photos = [
  {
    key: 'image1',
    caption:
      'the black tusk, garibaldi provincial park, british columbia, canada',
  },
  {
    key: 'image3',
    caption: 'garibaldi provincial park, british columbia, canada',
  },
  {
    key: 'image4',
    caption: 'garibaldi provincial park, british columbia, canada',
  },
  {
    key: 'image2',
    caption:
      'university of british columbia, vancouver, british columbia, canada',
  },
  { key: 'image5', caption: 'lands end trail, san francisco, california' },
  { key: 'image6', caption: 'bay bridge, san francisco, california' },
  {
    key: 'image8',
    caption: 'moonrise over crater lake national park, oregon',
  },
]

const sizesFor = ({ width, height }) => {
  const ratio = width / height
  return `(max-width: 700px) min(calc(100vw - 2rem), calc((100vh - 5.75rem) * ${ratio})), min(94vw, 1800px, calc((100vh - 6.5rem) * ${ratio}))`
}

// The gallery has one static HTML file, including for ?photo= links.
// Start just the requested photo in parallel with Gatsby's scripts.
export const Head = ({ data }) => {
  const sources = photos.map(({ key }) => {
    const { relativePath, childImageSharp } = data[key]
    const image = childImageSharp.gatsbyImageData
    const avif = image.images.sources.find(({ type }) => type === 'image/avif')
    return [photoIds[relativePath], avif.srcSet, sizesFor(image)]
  })
  return (
    <script>{`(() => {
      const photos = ${JSON.stringify(sources).replace(/</g, '\\u003c')}
      const id = new URLSearchParams(location.search).get('photo')
      const [, srcset, sizes] = photos.find(([key]) => key === id) || photos[0]
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.type = 'image/avif'
      link.imageSrcset = srcset
      link.imageSizes = sizes
      document.head.appendChild(link)
    })()`}</script>
  )
}

export default function PhotosPage({ data, location }) {
  const { preview } = useGalleryMode()
  const exit = designFor('viewer', preview)
  const home = preview ? '/?preview=public' : '/'
  const galleryRef = React.useRef(null)
  const [isReady, setIsReady] = useState(false)
  const [isAutoScrolling, setIsAutoScrolling] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [loaded, setLoaded] = useState({})
  const resumeTimer = React.useRef(null)

  const requestedPhoto = new URLSearchParams(location?.search || '').get(
    'photo'
  )
  const initialIndex = Math.max(
    0,
    photos.findIndex(
      ({ key }) => photoIds[data[key]?.relativePath] === requestedPhoto
    )
  )
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  React.useEffect(() => {
    const container = galleryRef.current
    if (!container) return

    container.scrollTo({
      left: initialIndex * container.clientWidth,
      behavior: 'instant',
    })
    setCurrentIndex(initialIndex)
    setIsReady(true)
  }, [initialIndex])

  React.useEffect(() => {
    if (
      window.top !== window ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsAutoScrolling(false)
    }
    return () => clearTimeout(resumeTimer.current)
  }, [])

  const scrollToImage = (index) => {
    const container = galleryRef.current
    if (!container) return
    const instant =
      Math.abs(currentIndex - index) > 1 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    container.scrollTo({
      left: index * container.clientWidth,
      behavior: instant ? 'instant' : 'smooth',
    })
  }

  const nextIndex = (currentIndex + 1) % photos.length
  const autoAdvance = loaded[currentIndex] && isAutoScrolling && !isPaused

  const pauseAutoScroll = () => {
    setIsPaused(true)
    clearTimeout(resumeTimer.current)
    resumeTimer.current = setTimeout(() => setIsPaused(false), 8000)
  }

  const handleManualNavigation = (direction) => {
    pauseAutoScroll()
    scrollToImage(
      direction === 'prev' ? Math.max(0, currentIndex - 1) : nextIndex
    )
  }

  // Handle keyboard navigation
  React.useEffect(() => {
    const handleKeydown = (e) => {
      if (exit && e.key === 'Escape') navigate(home)
      if (e.key === 'ArrowLeft') {
        handleManualNavigation('prev')
      }
      if (e.key === 'ArrowRight') {
        handleManualNavigation('next')
      }
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
        e.preventDefault()
        setIsAutoScrolling(!isAutoScrolling)
      }
    }

    document.addEventListener('keydown', handleKeydown)

    return () => {
      document.removeEventListener('keydown', handleKeydown)
    }
  }, [currentIndex, isAutoScrolling, exit, home])

  return (
    <PhotosPageWrapper data-return={exit}>
      <Layout showHeader={false}>
        {exit && (
          <ReturnLink
            to={home}
            data-kind={exit}
            aria-label={
              exit === 'close' ? 'Close photo viewer' : 'Return to home'
            }
          >
            {returnOptions[exit]}
          </ReturnLink>
        )}
        <GalleryContainer
          ref={galleryRef}
          className="gallery-container"
          style={{ visibility: isReady ? 'visible' : 'hidden' }}
          onPointerDown={pauseAutoScroll}
          onWheel={pauseAutoScroll}
          onScroll={({ currentTarget }) => {
            const index = Math.round(
              currentTarget.scrollLeft / currentTarget.clientWidth
            )
            if (index >= 0 && index < photos.length && index !== currentIndex) {
              setCurrentIndex(index)
            }
          }}
        >
          {photos.map(({ key, caption }, index) => {
            const image = data[key].childImageSharp.gatsbyImageData
            const selected = index === currentIndex
            const neighbor = index === nextIndex || index === currentIndex - 1
            const preload = loaded[currentIndex] && neighbor
            const markLoaded = () => {
              setLoaded((prev) => ({ ...prev, [index]: true }))
            }

            return (
              <ImageSlide key={key}>
                {isReady && (selected || preload || loaded[index]) && (
                  <Photograph
                    image={image}
                    alt={caption}
                    style={
                      loaded[index]
                        ? undefined
                        : {
                            backgroundImage: `url(${image.placeholder.fallback})`,
                          }
                    }
                    sizes={sizesFor(image)}
                    fetchpriority={selected ? 'high' : 'low'}
                    loading={selected ? 'eager' : 'lazy'}
                    onLoad={markLoaded}
                    onError={markLoaded}
                  />
                )}
                <Caption>{caption}</Caption>
              </ImageSlide>
            )
          })}
        </GalleryContainer>

        <NavigationButton
          $direction="prev"
          aria-label="Previous photo"
          onClick={() => handleManualNavigation('prev')}
        >
          ←
        </NavigationButton>
        <NavigationButton
          $direction="next"
          aria-label="Next photo"
          onClick={() => handleManualNavigation('next')}
        >
          →
        </NavigationButton>

        <CountdownContainer $isVisible={autoAdvance}>
          <CountdownText>next</CountdownText>
          <CountdownBar>
            {autoAdvance && (
              <CountdownProgress
                key={currentIndex}
                onAnimationEnd={() => scrollToImage(nextIndex)}
              />
            )}
          </CountdownBar>
        </CountdownContainer>
      </Layout>
    </PhotosPageWrapper>
  )
}

export const query = graphql`
  fragment GalleryPhoto on File {
    relativePath
    childImageSharp {
      gatsbyImageData(
        layout: CONSTRAINED
        width: 1800
        outputPixelDensities: [0.25, 0.4, 0.5, 0.6, 0.67, 0.8, 1, 1.06, 1.4, 2]
        quality: 82
        avifOptions: { quality: 58 }
        placeholder: BLURRED
        formats: [WEBP, AVIF]
      )
    }
  }

  query PhotosPageQuery {
    image1: file(relativePath: { eq: "DSCF2721.jpg" }) {
      ...GalleryPhoto
    }
    image2: file(relativePath: { eq: "DSCF1504.jpg" }) {
      ...GalleryPhoto
    }
    image3: file(relativePath: { eq: "DSCF2770.jpg" }) {
      ...GalleryPhoto
    }
    image4: file(relativePath: { eq: "DSCF2798.jpg" }) {
      ...GalleryPhoto
    }
    image5: file(relativePath: { eq: "_DSC1603.jpg" }) {
      ...GalleryPhoto
    }
    image6: file(relativePath: { eq: "20260419_0003_02.jpg" }) {
      ...GalleryPhoto
    }
    image8: file(relativePath: { eq: "_DSC8263.jpg" }) {
      ...GalleryPhoto
    }
  }
`
