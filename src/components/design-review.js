import React, { useLayoutEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import Helmet from 'react-helmet'
import { designs } from '../utils/designs'

const groups = {
  mobile: ['Mobile wall', '/', designs.mobile],
  label: ['Essay label', '/', designs.label],
  writing: ['Writing', '/writing/', designs.page],
  about: ['About', '/about/', designs.page],
  viewer: ['Photo viewer', '/photos/', designs.viewer],
}

const Review = styled.main`
  --ink: #f5f4ec;
  --muted: #a5bac3;
  --line: #31454e;
  color: var(--ink);
  background: #0c1b23;
  min-height: 100svh;
  padding: 0 clamp(1rem, 3vw, 3.5rem) 1rem;
  font:
    1rem/1.25 'Crimson Text',
    Georgia,
    serif;
  h1 {
    color: inherit;
    margin: 0;
    font:
      400 1.35rem/1.1 'Alpine Title',
      sans-serif;
    letter-spacing: -0.06em;
  }
  header,
  nav,
  section,
  figcaption,
  .choices {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0 clamp(1rem, 2vw, 2rem);
  }
  header,
  section,
  figcaption {
    justify-content: space-between;
  }
  header {
    border-bottom: 1px solid var(--line);
    min-height: 4rem;
  }
  section {
    min-height: 3.7rem;
  }
  button,
  a {
    display: inline-flex;
    align-items: center;
    padding: 0;
    min-height: 42px;
    font: inherit;
    color: var(--muted);
    background: transparent;
    border: none;
    cursor: pointer;
    text-decoration: none;
  }
  button[aria-pressed='true'],
  a:hover,
  button:hover {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 0.32em;
    text-decoration-thickness: 1px;
  }
  .choices,
  figcaption,
  header > a {
    font-size: 0.92rem;
  }
  .studies {
    display: grid;
    gap: clamp(1rem, 3vw, 3rem);
    align-items: start;
    justify-content: center;
    grid-template-columns: repeat(var(--count), minmax(0, var(--width)));
  }
  figure {
    margin: 0;
  }
  .screen {
    aspect-ratio: var(--ratio);
    overflow: hidden;
    background: #10232b;
    box-shadow: 0 8px 26px #020e1544;
  }
  iframe {
    display: block;
    transform-origin: top left;
    max-width: none;
    border: 0;
    margin: 0;
  }
  @media (max-width: 900px) {
    header {
      padding-top: 0.45rem;
    }
    nav {
      order: 3;
      width: 100%;
      gap: 0 0.8rem;
    }
    .studies {
      grid-template-columns: minmax(0, var(--single));
    }
    .choices {
      gap: 0 0.85rem;
    }
    section {
      padding: 0.25rem 0;
    }
  }
  @media (max-width: 480px) {
    nav,
    .choices {
      column-gap: 0.75rem;
      font-size: 0.91rem;
    }
  }
  /* Make the entire editor reachable without scrolling a nested viewport. */
  &:has(figure[data-editor='true']) {
    > header,
    > section {
      display: none;
    }
    .studies {
      grid-template-columns: minmax(0, min(390px, (100svh - 64px) * 0.462));
    }
  }
`

// Render real routes at a fixed viewport so smaller browser windows don't
// change the breakpoint being compared.
function Study({ name, url, phone, multiple, enlarge, editable }) {
  const ref = useRef(null)
  const [editor, setEditor] = useState(false)
  const width = phone ? 390 : 1280
  const height = phone ? 844 : 800
  useLayoutEffect(() => {
    const frame = ref.current
    const observer = new ResizeObserver(([entry]) => {
      frame.style.transform = 'scale(' + entry.contentRect.width / width + ')'
    })
    observer.observe(frame.parentElement)
    return () => observer.disconnect()
  }, [width, editor])
  return (
    <figure data-editor={editor}>
      <figcaption>
        {name}
        {multiple ? (
          <button
            type="button"
            onClick={enlarge}
            aria-label={'Enlarge ' + name}
          >
            Enlarge
          </button>
        ) : editable ? (
          <button type="button" onClick={() => setEditor(!editor)}>
            {editor ? 'Back to preset' : 'Edit layout'}
          </button>
        ) : (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={'Open ' + name + ' in a new tab'}
          >
            Open ↗
          </a>
        )}
      </figcaption>
      <div className="screen" style={{ '--ratio': width + ' / ' + height }}>
        <iframe
          key={editor ? 'edit' : 'preview'}
          ref={ref}
          title={name}
          width={width}
          height={height}
          src={editor ? '/?mobile=' + editable : url}
          loading={multiple ? 'lazy' : 'eager'}
        />
      </div>
    </figure>
  )
}

function Choices({ options, selected, onChange, label }) {
  return (
    <div role="group" className="choices" aria-label={label}>
      {Object.entries(options).map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === selected}
          onClick={() => onChange(key)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export default function DesignReview({ initial }) {
  const query = new URLSearchParams(window.location.search)
  const [group, setGroup] = useState(
    Object.hasOwn(groups, initial) ? initial : 'mobile'
  )
  const [device, setDevice] = useState(
    query.get('device') === 'phone' ? 'phone' : 'desktop'
  )
  const [choice, setChoice] = useState(query.get('design'))
  const [title, path, design] = groups[group]
  const { variants, selected } = design
  const phone = group === 'mobile' || device === 'phone'
  const original = group === 'mobile' ? 'compact' : 'original'
  const options = { all: 'Side by side', ...variants, [original]: 'Original' }
  const active = Object.hasOwn(options, choice)
    ? choice
    : phone
      ? 'all'
      : selected
  const visible = active === 'all' ? Object.keys(variants) : [active]
  useLayoutEffect(() => {
    const params = new URLSearchParams({ compare: group, design: active })
    if (group !== 'mobile' && phone) params.set('device', 'phone')
    window.history.replaceState(window.history.state, '', '?' + params)
  }, [group, active, phone])
  return (
    <Review>
      <Helmet title={title + ' · Design studies'} />
      <header>
        <h1>Design studies</h1>
        <nav aria-label="Design studies">
          {Object.entries(groups).map(([id, [text]]) => (
            <button
              key={id}
              type="button"
              aria-pressed={group === id}
              onClick={() => {
                if (id !== group) {
                  if (groups[id][2] !== design && choice !== 'all')
                    setChoice(null)
                  setGroup(id)
                }
              }}
            >
              {text}
            </button>
          ))}
        </nav>
        <a href="/">Back to editor</a>
      </header>
      <section>
        <Choices
          label="Treatment"
          options={options}
          selected={active}
          onChange={setChoice}
        />
        {group === 'mobile' ? (
          <span>390 × 844</span>
        ) : (
          <Choices
            label="Screen"
            options={{ desktop: 'Desktop', phone: 'Phone' }}
            selected={device}
            onChange={setDevice}
          />
        )}
      </section>
      <div
        className="studies"
        style={{
          '--count': visible.length,
          '--single': phone ? '390px' : '100%',
          '--width': phone
            ? active === 'all'
              ? 'clamp(215px, calc((100svh - 11rem) * 0.462), 390px)'
              : '390px'
            : 'max(760px, calc((100svh - 12rem) * 1.6))',
        }}
      >
        {visible.map((id) => (
          <Study
            key={group + id + active}
            name={options[id]}
            phone={phone}
            multiple={visible.length > 1}
            enlarge={() => setChoice(id)}
            editable={group === 'mobile' ? id : null}
            url={path + '?preview=' + id}
          />
        ))}
      </div>
    </Review>
  )
}
