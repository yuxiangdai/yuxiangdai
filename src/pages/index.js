import React from 'react'
import { Link } from 'gatsby'
import { AlpinePhoto, useAlpinePhotos } from '../components/alpine-photo'
import Helmet from 'react-helmet'
import styled from 'styled-components'
import Layout from '../components/layout'
import photoIds from '../utils/photo-ids'
import AlpineBackground from '../components/alpine-background'
import {
  defaultStyle,
  mobileStyles,
  previousStyle,
  presets,
} from '../utils/arrangements'
import useArrangement from '../components/use-arrangement'
import Exhibition, { useExhibition } from '../components/exhibition'
import useGalleryMode from '../components/use-gallery-mode'
import { designFor } from '../utils/designs'

const DesignReview = React.lazy(() => import('../components/design-review'))

const serif = "'Crimson Text', Georgia, 'Times New Roman', serif"

const PageShell = styled.div`
  --ink: #f5f4ec;
  --page-gutter: clamp(1.25rem, 2.65vw, 3.5rem);
  --composition-width: 110svh;
  isolation: isolate;
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100svh;
  min-height: 0;
  padding: 0 var(--page-gutter);
  color: var(--ink);
  font-family: ${serif};
  font-size: 1.125rem;
  letter-spacing: -0.015em;

  h1,
  h2,
  p,
  figure {
    margin: 0;
    color: inherit;
  }
  h2 {
    font-family: inherit;
  }
  p {
    letter-spacing: inherit;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  &[data-editing='true'] #photo-blur {
    display: none;
  }
  button:focus-visible,
  a:focus-visible,
  [tabindex='-1']:focus-visible {
    outline: 2px solid #f5f4ec;
    outline-offset: 6px;
  }
  ::selection {
    background: #302a50;
    color: #fff4df;
  }
`

const TopBar = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.45rem 0 0;
  text-shadow: 0 1px 8px #10232b;
  font-size: clamp(1.1rem, 1.4vw, 1.4rem);
  line-height: 1.3;

  nav {
    display: flex;
    margin-left: auto;
    min-height: 44px;
    align-items: center;
    gap: clamp(1.25rem, 2.2vw, 2.5rem);
  }
  a {
    display: inline-block;
    padding: 0.25rem 0;
  }

  @media (max-width: 760px) {
    padding: 0.4rem 0 0;
    font-size: 1rem;
    gap: 0.75rem;
    nav {
      gap: 1rem;
    }
  }

  @media (max-width: 385px) {
    gap: 0.3rem;
    nav {
      gap: 0.65rem;
      font-size: 0.9rem;
    }
  }
`

const SkipLink = styled.a`
  position: absolute;
  top: 0.5rem;
  left: var(--page-gutter);
  padding: 0.5rem 1rem;
  background: #17303a;
  z-index: 5;
  transform: translateY(-200%);
  &:focus {
    transform: translateY(0);
  }
`

const Composition = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(100%, var(--composition-width));
  flex: 1;
  min-height: 0;
  margin: 0 auto;
  padding: 0.5rem 0;
  gap: 1svh;
`

const Name = styled.h1`
  font-family: 'Alpine Title', 'Inter', 'Helvetica Neue', sans-serif;
  font-size: clamp(2rem, min(8vw, 9svh), 6rem);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: -0.075em;
  padding-bottom: 0.1em;
  text-shadow: none;
  z-index: 3;

  @media (max-width: 760px) {
    font-size: min(12vw, 8svh);
    padding-bottom: 0.1em;
  }
`

const Heading = styled.div`
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;

  button {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0;
    min-height: 40px;
    background: transparent;
    border: 0;
    color: inherit;
    font: inherit;
    font-size: 1rem;
    text-shadow: 0 1px 8px #10232b;
    cursor: pointer;
  }
  button:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  @media (max-width: 760px) {
    button {
      font-size: 0.9rem;
    }
  }
`

const EditActions = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(0.75rem, 2.2vw, 2.5rem);
  font-size: 1rem;

  button {
    background: transparent;
    border: 0;
    padding: 0;
    min-height: 40px;
    color: inherit;
    text-shadow: inherit;
    cursor: pointer;
    white-space: nowrap;
    font: inherit;
  }
  button:enabled:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  button:disabled {
    opacity: 0.52;
    cursor: default;
  }
  @media (max-width: 760px) {
    font-size: 0.9rem;
  }
  @media (max-width: 385px) {
    gap: 0.6rem;
    font-size: 0.85rem;
  }
`

const presetPositions = (size) =>
  Object.entries(presets)
    .map(
      ([layout, choices]) => `
      &[data-layout='${layout}'] {
        ${Object.entries(choices[size])
          .map(
            ([name, [x, y]]) => `
          .${name} {
            inset: auto;
            ${x > 50 ? 'right' : 'left'}: ${x > 50 ? 100 - x : x}%;
            ${y > 50 ? 'bottom' : 'top'}: ${y > 50 ? 100 - y : y}%;
          }
        `
          )
          .join('')}
      }
    `
    )
    .join('')

const PhotoWall = styled.div`
  position: relative;
  width: calc(100vw - 2 * var(--page-gutter));
  justify-self: center;
  min-height: 0;
  container-type: size;

  /* Keep the same ratio when the browser swaps responsive image sizes. */
  figure {
    min-width: 0;
  }
  a,
  picture,
  img {
    display: block;
  }
  img {
    width: 100%;
    height: auto;
    aspect-ratio: 3 / 2;
    object-fit: cover;
  }
  .tree img,
  .sunset img {
    aspect-ratio: 2 / 3;
  }
  a {
    box-shadow: 0 8px 24px #10232b55;
  }
  .tree a,
  .sunset a,
  .tusk a {
    box-shadow: none;
  }

  .tree a {
    position: relative;
    isolation: isolate;
  }

  /* Brighten the tree's upper corners without changing the asset. */
  .tree a::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    mix-blend-mode: screen;
    background:
      radial-gradient(ellipse 28% 20% at top left, #ffffff0d, transparent),
      radial-gradient(ellipse 28% 20% at top right, #ffffff0d, transparent);
  }

  /* The mat and moulding fit inside the print's footprint. */
  &[data-frame='oak'] {
    --moulding: url('/images/home/oak.svg');
    --print-scale: 0.82;
    --rail: 2.6cqw;
  }
  &[data-frame='gilt'] {
    --moulding: url('/images/home/gilt.svg');
    --print-scale: 0.87;
    --rail: 4cqw;
  }
  &[data-frame]:not([data-frame='none']) {
    figure {
      container-type: inline-size;
    }
    a {
      position: relative;
      background: #f0eadb;
    }
    a::before {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      border: clamp(3px, var(--rail), 15px) solid transparent;
      border-image: var(--moulding) 20 round;
      box-shadow: inset 0 1px 4px #301e1080;
    }
    picture {
      transform: scale(var(--print-scale));
      box-shadow:
        0 0 0 1px #fffef699,
        0 -1px 2px #24150180;
    }
  }
  .prints {
    position: absolute;
    inset: 0;
    margin: auto;
    width: min(100%, var(--composition-width), 175cqh);
    height: 100%;
    container-type: size;
  }
  &[data-layout='original'] .prints {
    width: min(100%, var(--composition-width));
  }
  figure {
    position: absolute;
    user-select: none;
  }
  figure[data-moving],
  figure[data-resizing] {
    z-index: 10 !important;
  }
  figure[data-moving] {
    will-change: transform;
  }
  &[data-editor='true'] figure a {
    touch-action: none;
    -webkit-user-drag: none;
  }
  &[data-editor='true'] img {
    -webkit-user-drag: none;
  }
  &[data-editing='true'] a {
    cursor: grab;
  }
  &[data-editing='true'] figure:hover a,
  &[data-editing='true'] a:focus-visible {
    outline: 1px solid #fff9ec;
    outline-offset: 0;
  }
  figure[data-moving] a {
    cursor: grabbing;
  }
  /* On small walls, keep the hit area mostly inside its own print. */
  [data-corner] {
    --reach: clamp(4px, min(1vw, 2.5cqh), 14px);
    position: absolute;
    z-index: 2;
    display: grid;
    place-content: start;
    box-sizing: border-box;
    width: min(28px, 35% + var(--reach));
    height: min(28px, 35% + var(--reach));
    padding: calc(var(--reach) - 4px);
    touch-action: none;
    cursor: nwse-resize;
  }
  [data-corner^='n'] {
    top: calc(-1 * var(--reach));
  }
  [data-corner^='s'] {
    bottom: calc(-1 * var(--reach));
    align-content: end;
  }
  [data-corner$='w'] {
    left: calc(-1 * var(--reach));
  }
  [data-corner$='e'] {
    right: calc(-1 * var(--reach));
    justify-content: end;
  }
  [data-corner='ne'],
  [data-corner='sw'] {
    cursor: nesw-resize;
  }
  [data-corner]::after {
    content: '';
    box-sizing: border-box;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #fff9ec;
    border: 1px solid #14303b;
    box-shadow: 0 1px 4px #071c2e90;
  }
  [data-corner]:hover::after {
    transform: scale(1.3);
  }
  figure[data-resizing]::after {
    content: attr(data-resizing);
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    padding: 0.2rem 0.4rem;
    color: var(--ink);
    background: #10232bdf;
    font:
      0.75rem/1.25 system-ui,
      sans-serif;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    border-radius: 3px;
    z-index: 3;
  }
  .tree,
  .sunset {
    width: min(22cqw, 37cqh);
  }
  .tusk {
    width: min(34cqw, 52cqh);
  }
  .ridge {
    width: min(37cqw, 48cqh);
  }
  .forest {
    width: min(38cqw, 48cqh);
  }
  ${presetPositions('wide')}

  @media (max-width: 760px) {
    /* Keep the two groups close on taller tablets and narrow windows. */
    .prints {
      width: min(100%, 96cqh);
    }
    &[data-layout='drift'] .prints,
    &[data-layout='canopy'] .prints {
      width: min(100%, 81cqh);
    }
    .tree,
    .sunset {
      width: min(36cqw, 29cqh);
    }
    .ridge {
      width: min(53cqw, 32cqh);
    }
    .tusk {
      width: min(40cqw, 27cqh);
    }
    .forest {
      width: min(56cqw, 33cqh);
    }
    ${presetPositions('narrow')}
  }

  &[data-layout='default'] {
    ${defaultStyle}
  }
  &[data-layout='previous'] {
    ${previousStyle}
  }
  @media (max-width: 760px) and (orientation: portrait) {
    &[data-layout='default'][data-mobile='stagger'] {
      ${mobileStyles.stagger}
    }
    &[data-layout='default'][data-mobile='panorama'] {
      ${mobileStyles.panorama}
    }
    &[data-layout='default'][data-mobile='evergreen'] {
      ${mobileStyles.evergreen}
    }
  }
  &[data-layout='default'],
  &[data-layout='previous'],
  &[data-layout='custom'] {
    .prints {
      width: min(100%, var(--wall-width));
      height: min(100%, var(--wall-height));
    }
    ${Object.keys(presets.original.wide)
      .map(
        (name) => `
      .${name} {
        left: var(--${name}-x);
        top: var(--${name}-y);
        width: var(--${name}-width);
        z-index: var(--${name}-order);
      }
    `
      )
      .join('')}
  }
`

const Writing = styled.section`
  justify-self: end;
  padding: 0.5rem 0.8rem;
  background: rgba(24, 48, 59, 0.96);
  box-shadow: 0 4px 18px rgba(5, 16, 22, 0.24);
  display: grid;
  grid-template-columns: auto auto;
  gap: 0.15rem 1.25rem;
  align-items: center;

  h2 {
    grid-column: 1;
    font-size: clamp(1.1rem, 2.5svh, 1.6rem);
    font-weight: 400;
    line-height: 1.15;
    letter-spacing: -0.03em;
  }
  p {
    font-size: 0.85rem;
    line-height: 1.2;
  }
  .read-essay {
    grid-column: 2;
    grid-row: 1 / 4;
    font-size: 0.9rem;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
  }
  #blog {
    position: absolute;
  }
  &[data-label='caption'] {
    grid-template-columns: 1fr;
    text-align: right;
    padding-right: 0;
    box-shadow: none;
    background: transparent;
    text-shadow: 0 1px 5px #081923;
    gap: 0.15rem 0;
    p {
      color: #d4dedc;
    }
    h2 a {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.15em;
    }
  }
  &[data-label='paper'] {
    background: #eeeade;
    color: #142e39;
    p {
      color: #40535a;
    }
  }
  &[data-label='margin'] {
    justify-self: start;
    background: transparent;
    box-shadow: none;
    text-shadow: 0 1px 4px #081923;
    border-left: 1px solid #f5f4ecb3;
    p:first-of-type {
      font-style: italic;
    }
  }

  @media (max-width: 760px) {
    justify-self: stretch;
    gap: 0.15rem 0.6rem;
    padding: 0.4rem 0.6rem;
    h2 {
      font-size: 1rem;
    }
    p,
    .read-essay {
      font-size: 0.75rem;
    }
  }
`

const Footer = styled.footer`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
  min-height: 44px;
  text-shadow: 0 1px 8px #10232b;
  font-size: 1rem;

  .instructions {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    line-height: 1.2;
  }
  .instructions label {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .instructions input {
    flex: 1;
    min-width: 0;
    color: inherit;
    background: #0f232d;
    border: 1px solid currentColor;
    padding: 0.25rem;
  }
  @media (max-width: 760px) {
    .keys {
      display: none;
    }
    gap: 0.65rem;
    font-size: 0.85rem;
  }
  @media (max-width: 374px) {
    &[data-editor='true'] {
      min-height: 76px;
      padding-top: 44px;
      &:has(.instructions) {
        padding-top: 0;
      }
    }
  }
`

const Home = ({ editor, preview, mobile }) => {
  const photos = useAlpinePhotos()
  const effects = useExhibition()
  const phone = designFor('mobile', mobile || preview)
  const label = designFor('label', preview)
  const study = preview ? '?preview=public' : ''
  const arrangement = useArrangement(effects.frame, phone)
  const { layout, editing } = arrangement
  return (
    <Layout showHeader={false}>
      <Helmet>
        <html className="home-page" />
        <meta
          name="description"
          content="Photography and writing by Yuxiang Dai."
        />
      </Helmet>
      <PageShell
        data-editing={editing}
        onKeyDown={editor ? arrangement.onKeyDown : undefined}
      >
        <SkipLink href="#writing">Skip to writing</SkipLink>
        <TopBar>
          {editor && <Exhibition arrangement={arrangement} effects={effects} />}
          {editing ? (
            <EditActions>
              <button
                type="button"
                onClick={arrangement.undo}
                disabled={!arrangement.canUndo}
              >
                Undo
              </button>
              <button
                type="button"
                onClick={arrangement.reset}
                disabled={layout.name !== 'custom'}
              >
                Reset
              </button>
              <button type="button" onClick={arrangement.copy}>
                {arrangement.status === 'Layout copied'
                  ? 'Copied'
                  : 'Copy layout'}
              </button>
            </EditActions>
          ) : (
            <nav aria-label="Main navigation">
              <Link to={'/photos/' + study}>Photography</Link>
              <Link to={'/writing/' + study}>Writing</Link>
              <Link to={'/about/' + study}>About</Link>
            </nav>
          )}
        </TopBar>
        <Composition>
          <Heading>
            <Name>Yuxiang Dai</Name>
            {editor && (
              <button
                type="button"
                onClick={arrangement.toggle}
                aria-controls="photo-wall"
                aria-pressed={editing}
              >
                <svg
                  viewBox="0 0 20 20"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <path
                    d={
                      editing
                        ? 'M3 10l5 5 9-11'
                        : 'M10 1v18M1 10h18M7 4l3-3 3 3m0 12-3 3-3-3M4 7l-3 3 3 3m12 0 3-3-3-3'
                    }
                  />
                </svg>
                {editing ? 'Done' : 'Arrange'}
              </button>
            )}
          </Heading>
          <PhotoWall
            id="photo-wall"
            aria-label="Selected photography"
            data-frame={effects.frame}
            ref={arrangement.wall}
            data-layout={layout.name}
            data-mobile={phone}
            data-editor={editor}
            data-editing={editing}
            style={layout.style}
          >
            <div className="prints">
              {[
                [
                  'ridge',
                  'Warm evening light on a mountain ridge, alpine lake, and evergreen forest in Garibaldi Provincial Park.',
                ],
                [
                  'tree',
                  'A tall evergreen silhouetted against a blue sky and a small moon.',
                ],
                [
                  'sunset',
                  'A crescent moon above a volcanic lake and mountain ridges at sunset.',
                ],
                [
                  'tusk',
                  'Black Tusk above alpine lakes and mountain ridges in Garibaldi Provincial Park.',
                ],
                [
                  'forest',
                  'Layers of evergreen forest and mountain ridges beneath a peach evening sky in Garibaldi Provincial Park.',
                ],
              ].map(([position, alt]) => (
                <figure
                  key={position}
                  className={position}
                  data-print={position}
                >
                  <Link
                    {...(editor ? arrangement.photoEvents : {})}
                    aria-describedby={editing ? 'arrange-help' : undefined}
                    to={`/photos/?photo=${encodeURIComponent(
                      photoIds[photos[position].relativePath]
                    )}${preview ? '&preview=public' : ''}`}
                  >
                    <AlpinePhoto
                      photo={photos[position]}
                      position={position}
                      width={arrangement.widths?.[position]}
                      alt={alt}
                    />
                  </Link>
                  {editing &&
                    ['nw', 'ne', 'sw', 'se'].map((corner) => (
                      <span
                        key={corner}
                        aria-hidden="true"
                        data-corner={corner}
                        {...arrangement.photoEvents}
                      />
                    ))}
                </figure>
              ))}
            </div>
          </PhotoWall>
          <Writing
            id="writing"
            data-label={label}
            aria-labelledby="essay-title"
            tabIndex={-1}
          >
            <span id="blog" />
            <p>
              {label === 'paper' ? (
                <time dateTime="2026-08-08">August 8, 2026</time>
              ) : (
                'Writing'
              )}
            </p>
            <h2 id="essay-title">
              <Link to="/blog/linear-and-sparse-attention/">
                Linear and Sparse Attention
              </Link>
            </h2>
            <p>Featuring Kimi and DeepSeek</p>
            {label !== 'caption' && (
              <Link
                className="read-essay"
                to="/blog/linear-and-sparse-attention/"
              >
                Read <span aria-hidden="true">→</span>
              </Link>
            )}
          </Writing>
        </Composition>
        <AlpineBackground
          adjustable={!!editor}
          tiles={effects.wall === 'tiles'}
          water={effects.water === 'on'}
          onUnavailable={effects.setUnavailable}
        />
        <Footer data-editor={editor}>
          {editing ? (
            <div className="instructions" id="arrange-help">
              {arrangement.manualLink ? (
                <label>
                  Copy layout
                  <input
                    readOnly
                    value={arrangement.manualLink}
                    onFocus={(event) => event.target.select()}
                    autoFocus
                  />
                </label>
              ) : (
                <>
                  <span>
                    Drag photos to move, corners to resize.
                    <span className="keys">
                      {' '}
                      Arrow keys move. + and − resize.
                    </span>
                  </span>
                  <span role="status">{arrangement.status}</span>
                </>
              )}
            </div>
          ) : (
            <>
              <Link to="/resume/">Résumé</Link>
              <span aria-hidden="true">/</span>
              <a href="mailto:yuxiang.dai43@gmail.com">Contact</a>
            </>
          )}
        </Footer>
      </PageShell>
    </Layout>
  )
}

export default function IndexPage() {
  const mode = useGalleryMode()
  if (mode.compare) {
    return (
      <React.Suspense fallback={null}>
        <DesignReview initial={mode.compare} />
      </React.Suspense>
    )
  }
  return <Home {...mode} />
}
