import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { titles } from '../utils/arrangements'
import galleryMode from '../utils/gallery-mode'

const stops = [0, 6, 12, 18, 24]
export const defaultBlur = 2
const maxBlur = stops[stops.length - 1]
export const methods = {
  gaussian: 'Gaussian',
  motion: 'Motion',
  tilt: 'Tilt-shift',
  glow: 'Soft glow',
  frost: 'Frosted',
}

// Keep the first render identical to Gatsby's HTML, even with storage disabled.
export const usePreference = (key, initial, choices) => {
  const [value, setValue] = useState(initial)
  const { editor, suffix } = galleryMode()
  useEffect(() => {
    if (!editor) return
    try {
      const saved = localStorage.getItem(key + suffix)
      if (choices) {
        if (Object.keys(choices).includes(saved)) setValue(saved)
      } else if (
        saved &&
        Number.isInteger(+saved) &&
        +saved >= 0 &&
        +saved <= maxBlur
      ) {
        setValue(+saved)
      }
    } catch {
      // The controls still work for this visit.
    }
  }, [key, choices, editor, suffix])

  return [
    value,
    (next) => {
      setValue(next)
      try {
        localStorage.setItem(key + suffix, String(next))
      } catch {
        // Keep the setting in memory.
      }
    },
  ]
}

const Picker = styled.label`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 1rem;
  white-space: nowrap;
  cursor: pointer;

  select {
    appearance: none;
    padding: 0 0.9rem 0 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-shadow: inherit;
    cursor: inherit;
    height: 44px;
  }
  option {
    background: #10232b;
    color: #f5f4ec;
  }
  &::after {
    content: '';
    position: absolute;
    right: 0.15rem;
    width: 0.32em;
    height: 0.32em;
    border: solid currentColor;
    border-width: 0 1px 1px 0;
    transform: translateY(-25%) rotate(45deg);
    pointer-events: none;
  }
  select:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  select:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 0;
  }
  @media (max-width: 760px) {
    font-size: 0.9rem;
  }
  @media (max-width: 540px) {
    span {
      display: none;
    }
  }
`

const Choice = ({ id, label, choices, value, onChange, saved, children }) => (
  <Picker>
    {children}
    <select
      id={id}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {Object.entries(choices).map(([key, title]) => (
        <option key={key} value={key}>
          {title}
        </option>
      ))}
      {id === 'photo-layout' && (
        <option value="custom" hidden={!saved} disabled={!saved}>
          Custom
        </option>
      )}
    </select>
  </Picker>
)

export const LayoutControl = ({ value, onChange, saved }) => (
  <Choice
    id="photo-layout"
    label="Photo layout"
    choices={titles}
    saved={saved}
    value={value}
    onChange={onChange}
  >
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      stroke="currentColor"
      fill="none"
    >
      <path d="M1 1h5v8H1zM9 1h6v4H9zM1 12h5v3H1zM9 8h6v7H9z" />
    </svg>
    <span>Layout</span>
  </Choice>
)

const Controls = styled.div`
  position: absolute;
  left: var(--page-gutter);
  right: calc(var(--page-gutter) + 9.5rem);
  bottom: 0;
  height: 44px;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  color: var(--ink);
  font-size: 1rem;
  text-shadow: 0 1px 8px #10232b;

  button {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 0.4rem;
    height: 100%;
    background: transparent;
    padding: 0;
    border: 0;
    color: inherit;
    cursor: pointer;
  }
  button:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  :focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -2px;
  }
  input {
    appearance: none;
    width: clamp(5rem, 20vw, 9rem);
    min-width: 0;
    padding: 0;
    height: 100%;
    cursor: pointer;
    color: inherit;
    background:
      repeating-linear-gradient(
          to right,
          currentColor 0 1px,
          transparent 1px calc(25% - 0.25px)
        )
        center / calc(100% - 11px) 5px no-repeat,
      linear-gradient(#f5f4ec99, #f5f4ec99) center / calc(100% - 12px) 1px
        no-repeat;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: currentColor;
  }
  input::-moz-range-thumb {
    width: 12px;
    height: 12px;
    border: none;
    border-radius: 50%;
    background: currentColor;
  }
  output {
    min-width: 3em;
    white-space: nowrap;
    font-family: 'Alpine Title', 'Inter', sans-serif;
    font-size: 0.72rem;
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 760px) {
    right: calc(var(--page-gutter) + 7.7rem);
    gap: 0.5rem;
    font-size: 0.85rem;
  }
  @media (max-width: 540px) {
    gap: 0.35rem;
    button span {
      display: none;
    }
  }
  @media (max-width: 374px) {
    right: var(--page-gutter);
    bottom: 32px;
    gap: 0.55rem;
    input {
      flex: 1;
    }
  }
`

const BlurControl = ({ value, onChange, method, onMethodChange }) => {
  const previous = useRef(defaultBlur)
  const adjust = (level) => {
    if (value && !level) previous.current = value
    onChange(level)
  }

  return (
    <Controls id="photo-blur">
      <button
        type="button"
        aria-label="Background blur"
        aria-pressed={value > 0}
        title={value ? 'Turn off background blur' : 'Restore background blur'}
        onClick={() => adjust(value ? 0 : previous.current)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <path
              key={angle}
              d="M2.84 8H14.31"
              transform={`rotate(${angle} 12 12)`}
            />
          ))}
        </svg>
        <span>Blur</span>
      </button>
      <Choice
        label="Blur method"
        choices={methods}
        value={method}
        onChange={(next) => {
          onMethodChange(next)
          if (!value) adjust(previous.current)
        }}
      />
      <input
        id="blur"
        type="range"
        aria-label="Background blur level"
        aria-valuetext={`${value} pixels`}
        min="0"
        max={maxBlur}
        list="blur-stops"
        value={value}
        onChange={(event) => adjust(event.target.valueAsNumber)}
      />
      <datalist id="blur-stops">
        {stops.map((stop) => (
          <option key={stop} value={stop} />
        ))}
      </datalist>
      <output htmlFor="blur" aria-hidden="true">
        {value} px
      </output>
    </Controls>
  )
}

export default BlurControl
