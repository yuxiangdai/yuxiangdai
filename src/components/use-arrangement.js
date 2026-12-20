import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import offsetColumns from '../utils/offset-columns'
import galleryMode from '../utils/gallery-mode'
import {
  titles,
  parseArrangement,
  readArrangement,
} from '../utils/arrangements'

const keys = Object.keys(titles)
const useBeforePaint =
  typeof window === 'undefined' ? useEffect : useLayoutEffect
const read = () => {
  const { editor, suffix } = galleryMode()
  return editor
    ? readArrangement(keys, parseArrangement, suffix)
    : { layout: parseArrangement('default', keys), saved: null }
}
const round = (value) => Math.round(value * 100) / 100
const directions = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

// Read a preset or a scaled composition once, from back to front.
function measure(wall, bounds) {
  const prints = Array.from(wall.querySelectorAll('figure'))
  const order = (figure) => Number(getComputedStyle(figure).zIndex) || 0
  prints.sort((a, b) => order(a) - order(b))
  const positions = {}
  for (const figure of prints) {
    const { left, top, width } = figure.getBoundingClientRect()
    positions[figure.dataset.print] = [
      Math.max(0, left - bounds.left),
      Math.max(0, top - bounds.top),
      width,
    ]
  }
  return positions
}

const clamp = (value, min, max) => Math.max(min, Math.min(value, max))

function editPrint(figure, wall, layout, corner) {
  const bounds = wall.getBoundingClientRect()
  const origin = figure.parentElement.getBoundingClientRect()
  const size = round(bounds.width) + 'x' + round(bounds.height)
  // Reuse saved coordinates so repeated edits never accumulate browser rounding.
  const positions =
    layout.size === size ? layout.positions : measure(wall, bounds)
  const name = figure.dataset.print
  const [x, y, width] = positions[name]
  const ratio = name === 'tree' || name === 'sunset' ? 1.5 : 2 / 3
  const west = corner?.includes('w')
  const north = corner?.includes('n')
  let changed

  // Anchor the opposite corner (or the center for keyboard edits). At the
  // edge of the wall, slide the print just enough to keep it in view.
  function resize(delta) {
    const w = clamp(
      width + delta,
      Math.min(44, bounds.width / 10, width),
      Math.min(bounds.width, bounds.height / ratio)
    )
    const h = w * ratio
    const left = x + (width - w) * (corner ? Number(west) : 0.5)
    const top = y + (width - w) * ratio * (corner ? Number(north) : 0.5)
    const newX = clamp(left, 0, bounds.width - w)
    const newY = clamp(top, 0, bounds.height - h)
    changed = [newX, newY, w]
    figure.dataset.resizing = Math.round(w) + ' × ' + Math.round(h)
    figure.style.inset = `${newY + bounds.top - origin.top}px auto auto ${newX + bounds.left - origin.left}px`
    figure.style.width = w + 'px'
  }

  return {
    resize,
    move(dx, dy) {
      if (corner) {
        // Project the drag onto the diagonal so both axes resize proportionally.
        const horizontal = west ? -dx : dx
        const vertical = north ? -dy : dy
        resize((horizontal + vertical * ratio) / (1 + ratio * ratio))
        return
      }
      const newX = clamp(x + dx, 0, bounds.width - width)
      const newY = clamp(y + dy, 0, bounds.height - width * ratio)
      changed = [newX, newY, width]
      figure.dataset.moving = 'true'
      figure.style.transform = `translate(${newX - x}px, ${newY - y}px)`
    },
    snapshot() {
      const stack = { ...positions }
      delete stack[name]
      stack[name] = changed
      const prints = Object.entries(stack).map(([id, coords]) =>
        [id, ...coords.map(round)].join('-')
      )
      return parseArrangement(
        ['v1', layout.base, size, ...prints].join('~'),
        keys
      )
    },
    clear() {
      delete figure.dataset.moving
      delete figure.dataset.resizing
      figure.style.removeProperty('inset')
      figure.style.removeProperty('width')
      figure.style.removeProperty('transform')
    },
  }
}

export default function useArrangement(frame, mobile) {
  const [{ layout, saved }, setChoice] = useState(read)
  const measureWidths = layout.name === 'custom' || mobile === 'evergreen'
  const [widths, setWidths] = useState(null)
  const [editing, setEditing] = useState(false)
  const [steps, setSteps] = useState([])
  const [status, setStatus] = useState('')
  const [manualLink, setManualLink] = useState('')
  const wall = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)

  useBeforePaint(() => {
    const element = wall.current
    const observer = new ResizeObserver(() => {
      // Update responsive sources after a committed edit or viewport change,
      // without fetching intermediate sizes as a corner moves.
      if (measureWidths) {
        const sizes = {}
        for (const print of element.querySelectorAll('figure')) {
          const { width } = print.getBoundingClientRect()
          sizes[print.dataset.print] = Math.round(width)
        }
        setWidths(sizes)
      }
      offsetColumns(element)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [layout, frame, mobile])

  useEffect(() => {
    const mode = galleryMode()
    if (!mode.editor) return
    if (mode.mobile && window.top !== window) setEditing(true)
    const restore = () => {
      setChoice(read())
      setSteps([])
      setManualLink('')
      setStatus('')
    }
    window.addEventListener('hashchange', restore)
    return () => window.removeEventListener('hashchange', restore)
  }, [])

  const apply = (next, undoing = false) => {
    if (!next || next.code === layout.code) return
    if (!undoing) setSteps((prev) => [...prev.slice(-49), layout])
    const custom = next.name === 'custom'
    setChoice({ layout: next, saved: custom ? next : saved })
    setManualLink('')
    try {
      const { suffix } = galleryMode()
      if (custom) localStorage.setItem('alpine-custom' + suffix, next.code)
      localStorage.setItem('alpine-layout' + suffix, next.name)
      setStatus(custom ? 'Saved on this device' : '')
    } catch {
      setStatus('Copy the layout to keep it')
    }
    // Keep refreshes and the address bar in sync without a history entry per move.
    window.history.replaceState(
      window.history.state,
      '',
      '#layout=' + next.code
    )
  }
  const choose = (name) =>
    apply(name === 'custom' ? saved : parseArrangement(name, keys))
  const undo = () => {
    if (!steps.length) return
    apply(steps[steps.length - 1], true)
    setSteps(steps.slice(0, -1))
  }
  const copy = async () => {
    const url =
      window.location.origin +
      window.location.pathname +
      window.location.search +
      '#layout=' +
      layout.code
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Layout copied')
      setManualLink('')
    } catch {
      setManualLink(url)
    }
  }
  const finish = (edit) => {
    const next = edit.snapshot()
    edit.clear()
    setEditing(true)
    apply(next)
  }
  const cancel = () => {
    drag.current?.clear()
    drag.current = null
  }
  const photoEvents = {
    draggable: false,
    onDragStart: (event) => event.preventDefault(),
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0 || drag.current) return
      suppressClick.current = false
      const target = event.currentTarget
      const figure = target.closest('figure')
      const corner = target.dataset.corner
      if (corner) {
        event.preventDefault()
        figure.querySelector('a').focus({ preventScroll: true })
      }
      drag.current = {
        ...editPrint(figure, wall.current, layout, corner),
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      }
      target.setPointerCapture(event.pointerId)
    },
    onPointerMove(event) {
      const active = drag.current
      if (!active || active.id !== event.pointerId) return
      const x = event.clientX - active.x
      const y = event.clientY - active.y
      if (!suppressClick.current && Math.hypot(x, y) < 4) return
      suppressClick.current = true
      active.move(x, y)
    },
    onPointerUp(event) {
      const active = drag.current
      if (!active || active.id !== event.pointerId) return
      drag.current = null
      if (suppressClick.current) {
        active.move(event.clientX - active.x, event.clientY - active.y)
        finish(active)
      }
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onClick(event) {
      if (editing || (suppressClick.current && event.detail))
        event.preventDefault()
      suppressClick.current = false
    },
    onKeyDown(event) {
      if (!editing || drag.current || event.ctrlKey || event.metaKey) return
      const direction = directions[event.key]
      const grow = event.key === '+' || event.key === '='
      if (!direction && !grow && event.key !== '-') return
      event.preventDefault()
      const edit = editPrint(
        event.currentTarget.closest('figure'),
        wall.current,
        layout
      )
      if (direction) {
        const step = event.shiftKey ? 10 : 1
        edit.move(direction[0] * step, direction[1] * step)
      } else {
        edit.resize((grow ? 1 : -1) * (event.altKey ? 1 : 8))
      }
      finish(edit)
    },
  }
  const toggle = () => {
    cancel()
    setEditing(!editing)
    setManualLink('')
    setStatus('')
  }
  const onKeyDown = (event) => {
    if (event.key === 'Escape' && drag.current) return cancel()
    if (
      !editing ||
      event.defaultPrevented ||
      event.target.closest('select, input, #exhibition')
    )
      return
    if (event.key === 'Escape') toggle()
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key === 'z' &&
      !event.shiftKey
    ) {
      event.preventDefault()
      undo()
    }
  }
  return {
    layout,
    widths: measureWidths ? widths : null,
    saved,
    choose,
    undo,
    canUndo: steps.length > 0,
    reset: () => choose(layout.base),
    wall,
    editing,
    photoEvents,
    onKeyDown,
    copy,
    toggle,
    status,
    manualLink,
  }
}
