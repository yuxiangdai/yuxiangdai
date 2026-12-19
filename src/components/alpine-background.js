import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { AlpinePhoto, useAlpinePhotos } from './alpine-photo'
import BlurControl, {
  defaultBlur,
  methods,
  usePreference,
} from './photo-controls'

const Scenery = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
  background: #18323b;

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  &[data-wall='tiles'] .panel,
  &[data-wall='tiles'] + #photo-blur {
    display: none;
  }

  .panel {
    position: absolute;
    top: 0;
    bottom: 0;
    overflow: hidden;
  }
  /* Extend the image under the clip so the blur doesn't soften column edges. */
  img {
    position: absolute;
    inset: -48px;
    width: calc(100% + 96px);
    height: calc(100% + 96px);
    max-width: none;
    object-fit: cover;
    filter: var(--soften) saturate(1.55) contrast(0.9);
  }
  /* Tilt-shift reveals a narrow sharp band through the diffused image. */
  picture + picture img {
    filter: saturate(1.55) contrast(0.9);
    mask-image: linear-gradient(transparent 24%, #000 45% 55%, transparent 76%);
  }
  --tree-line: 21%;
  --ridge-line: 59%;
  --forest-line: 82%;
  --tree-edge: calc(var(--tree-line) + var(--tree-shift, 0px));
  --ridge-edge: calc(var(--ridge-line) + var(--ridge-shift, 0px));
  --forest-edge: calc(var(--forest-line) + var(--forest-shift, 0px));

  .tree {
    left: 0;
    width: var(--tree-edge);
  }
  .ridge {
    left: var(--tree-edge);
    right: calc(100% - var(--ridge-edge));
    img {
      object-position: 38% center;
    }
  }
  .sunset {
    left: var(--ridge-edge);
    right: calc(100% - var(--forest-edge));
    img {
      object-position: 85% center;
    }
  }
  .forest {
    left: var(--forest-edge);
    right: 0;
    img {
      object-position: 25% center;
    }
  }
  /* Static grain belongs only to the backdrop, leaving the prints crisp. */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    background: url('/images/home/grain.svg') repeat;
    background-size: 140px 140px;
    mix-blend-mode: soft-light;
    opacity: 0.8;
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    background: linear-gradient(
      180deg,
      rgba(8, 25, 35, 0.65),
      rgba(8, 25, 35, 0.12) 30%,
      rgba(8, 25, 35, 0.2) 60%,
      rgba(8, 25, 35, 0.9)
    );
  }

  @media (max-width: 760px) {
    --tree-line: 28%;
    --ridge-line: 72%;
    --forest-line: 62%;
    .sunset {
      right: 0;
    }
    .forest {
      left: 0;
      top: 62%;
      width: var(--forest-edge);
      right: auto;
    }
  }
`

// All four columns can share one filter. The foreground stays sharp.
const BlurFilter = ({ method, blur }) => (
  <svg width="0" height="0" style={{ position: 'absolute' }}>
    <defs>
      <filter
        id="alpine-soften"
        colorInterpolationFilters="sRGB"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
      >
        {method === 'motion' && (
          <feGaussianBlur
            stdDeviation={`${blur * 0.25} ${Math.min(blur * 3, blur + 12)}`}
            edgeMode="duplicate"
          />
        )}
        {method === 'glow' && (
          <>
            <feGaussianBlur stdDeviation={blur * 0.5} result="base" />
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={blur * 3}
              edgeMode="duplicate"
            />
            <feComponentTransfer result="light">
              <feFuncA type="linear" slope="0.45" />
            </feComponentTransfer>
            <feBlend in="base" in2="light" mode="screen" />
          </>
        )}
        {method === 'frost' && (
          <>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.42"
              seed="8"
              result="grain"
            />
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={blur * 0.24}
              result="base"
            />
            <feDisplacementMap
              in="base"
              in2="grain"
              scale={Math.min(blur * 7, 84)}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </>
        )}
      </filter>
    </defs>
  </svg>
)

const WallEffects = ({ tiles, water, filter, onUnavailable }) => {
  const canvas = useRef(null)
  useEffect(() => {
    if (!tiles && !water) return
    let dispose
    let active = true
    import(/* webpackIgnore: true */ '/gallery-wall.js')
      .then(({ default: mountWall }) => {
        if (!active) return
        dispose = mountWall(canvas.current, tiles, water)
        if (!dispose) onUnavailable(true)
      })
      .catch(() => {
        if (active) onUnavailable(true)
      })
    return () => {
      active = false
      dispose?.()
    }
  }, [tiles, water, filter, onUnavailable])
  return <canvas ref={canvas} />
}

const AlpineBackground = ({
  adjustable = false,
  tiles = false,
  water = false,
  onUnavailable,
}) => {
  const photos = useAlpinePhotos()
  const [blur, setBlur] = usePreference('alpine-blur', defaultBlur)
  const [method, setMethod] = usePreference(
    'alpine-blur-method',
    'frost',
    methods
  )
  const tilt = blur > 0 && method === 'tilt'
  const svgFilter = blur > 0 && !tilt && method !== 'gaussian'
  const soften = svgFilter
    ? 'url("#alpine-soften")'
    : `blur(${tilt ? Math.min(blur * 2.5, blur + 5) : blur}px)`

  return (
    <>
      <Scenery
        id={adjustable ? 'photo-backdrop' : undefined}
        data-wall={tiles ? 'tiles' : 'columns'}
        aria-hidden="true"
        style={{ '--soften': soften }}
      >
        {!tiles && svgFilter && <BlurFilter method={method} blur={blur} />}
        {['tree', 'ridge', 'sunset', 'forest'].map((position) => (
          <div key={position} className={`panel ${position}`}>
            <AlpinePhoto
              photo={photos[position]}
              position={position}
              clear={!tiles && blur === 0}
            />
            {!tiles && tilt && (
              <AlpinePhoto photo={photos[position]} position={position} />
            )}
          </div>
        ))}
        {adjustable && (
          <WallEffects
            tiles={tiles}
            water={water}
            filter={`${method}-${blur}`}
            onUnavailable={onUnavailable}
          />
        )}
      </Scenery>
      {adjustable && (
        <BlurControl
          value={blur}
          onChange={setBlur}
          method={method}
          onMethodChange={setMethod}
        />
      )}
    </>
  )
}

export default AlpineBackground
