import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { LayoutControl, usePreference } from './photo-controls'

const choices = {
  wall: { columns: 'Photos', tiles: 'Tiles' },
  water: { off: 'Off', on: 'Ripples' },
  frame: { none: 'None', oak: 'Oak', gilt: 'Gilt' },
}

export const useExhibition = () => {
  const [unavailable, setUnavailable] = useState(false)
  const [wall, setWall] = usePreference(
    'alpine-wall',
    () =>
      typeof document === 'undefined'
        ? 'columns'
        : document.getElementById('photo-backdrop')?.dataset.wall || 'columns',
    choices.wall
  )
  const [water, setWater] = usePreference('alpine-water', 'off', choices.water)
  const [frame, setFrame] = usePreference(
    'alpine-frame',
    () =>
      typeof document === 'undefined'
        ? 'none'
        : document.getElementById('photo-wall')?.dataset.frame || 'none',
    choices.frame
  )
  return {
    wall: unavailable ? 'columns' : wall,
    water: unavailable ? 'off' : water,
    unavailable,
    setUnavailable,
    frame,
    set: { wall: setWall, water: setWater, frame: setFrame },
  }
}

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  position: relative;
  gap: 1.2rem;
  z-index: 4;
  font-size: 1rem;

  button {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 0.42rem;
    padding: 0;
    min-height: 36px;
    cursor: pointer;
    background: none;
    border: 0;
    color: inherit;
    text-shadow: inherit;
  }
  button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
  button:hover span,
  .reset:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .trigger {
    min-width: 32px;
    min-height: 44px;
  }
  .trigger[aria-expanded='true'] svg {
    transform: rotate(90deg);
  }

  @media (max-width: 760px) {
    gap: 0.55rem;
    font-size: 0.9rem;
  }
  @media (max-width: 540px) {
    .trigger span {
      display: none;
    }
    gap: 0.2rem;
  }
  @media (max-width: 365px) {
    label svg {
      display: none;
    }
    gap: 0;
  }
`

const Panel = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  padding: 0.7rem 0.85rem 0.5rem;
  width: min(16.5rem, 100vw - 2 * var(--page-gutter));
  max-height: calc(100svh - 72px);
  overflow-y: auto;
  border: 1px solid #e3eee336;
  color: #f5f4ec;
  background: #0f232df7;
  box-shadow: 0 12px 32px #05101655;
  text-shadow: none;
  font-size: 0.94rem;
  letter-spacing: 0;

  .row {
    display: grid;
    grid-template-columns: 2.9rem 1fr;
    align-items: center;
    gap: 0.45rem;
    margin-bottom: 0.45rem;
  }
  .label {
    text-transform: capitalize;
  }
  .options {
    display: flex;
    border: 1px solid #e3eee33d;
  }
  .options button {
    flex: 1;
    font-size: 0.86rem;
  }
  .options button:hover:enabled {
    background: #e3eee31c;
  }
  .options button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .options button[aria-pressed='true'] {
    background: #eeeade;
    color: #122630;
  }
  .actions {
    border-top: 1px solid #e3eee333;
    margin-top: 0.7rem;
    padding-top: 0.35rem;
    display: flex;
    justify-content: space-between;
    font-size: 0.87rem;
  }
  .compare {
    font-size: 0.92rem;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .reset {
    color: #c6d4d6;
  }
`

const Exhibition = ({ effects, arrangement }) => {
  const [open, setOpen] = useState(false)
  const toolbar = useRef(null)
  const trigger = useRef(null)

  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }
  useEffect(() => {
    if (!open) return
    const dismiss = (event) => {
      if (!toolbar.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  const reset = () => {
    for (const key of Object.keys(choices))
      effects.set[key](Object.keys(choices[key])[0])
  }

  return (
    <Toolbar
      ref={toolbar}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') close()
      }}
    >
      <LayoutControl
        value={arrangement.layout.name}
        onChange={arrangement.choose}
        saved={arrangement.saved}
      />
      <button
        type="button"
        className="trigger"
        ref={trigger}
        aria-label="Exhibition effects"
        aria-expanded={open}
        aria-controls={open ? 'exhibition' : undefined}
        onClick={() => setOpen(!open)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden="true"
        >
          <path d="M1 5h4m4 0h10M1 15h10m4 0h4" />
          <circle cx="7" cy="5" r="2" />
          <circle cx="13" cy="15" r="2" />
        </svg>
        <span>Effects</span>
      </button>
      {open && (
        <Panel id="exhibition" role="group" aria-label="Exhibition">
          {Object.entries(choices).map(([key, options]) => (
            <div role="group" aria-label={key} className="row" key={key}>
              <span className="label">{key}</span>
              <div className="options">
                {Object.entries(options).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    disabled={
                      effects.unavailable &&
                      (value === 'tiles' || value === 'on')
                    }
                    aria-pressed={effects[key] === value}
                    onClick={() => effects.set[key](value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {effects.unavailable && (
            <p role="status">
              Tiles and ripples couldn’t load. Reload to try again.
            </p>
          )}
          <a className="compare" href="/?compare=mobile" target="_top">
            Compare designs
          </a>
          <div className="actions">
            <button type="button" className="reset" onClick={reset}>
              Reset effects
            </button>
            <button type="button" onClick={close}>
              <span>Done</span>
            </button>
          </div>
        </Panel>
      )}
    </Toolbar>
  )
}

export default Exhibition
