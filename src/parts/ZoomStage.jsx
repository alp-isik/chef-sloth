// The large picture over the whole window. It zooms with two fingers, a double tap, a click, the wheel, the button or
// the keys + and -, and the arrow keys move it. useFingers.js follows the fingers, and src/zoom.js has the math.

import { useEffect, useRef, useState } from 'react'
import { isOutside } from '../browser/pressOutside.js'
import { followFingers, moveBy, pressAt, WHOLE, zoomAt } from '../zoom.js'
import { CloseIcon, ZoomInIcon, ZoomOutIcon } from './icons.jsx'
import { useFingers } from './useFingers.js'

const MIDDLE = { x: 0, y: 0 }
const KEY_ZOOM = { '+': 1.5, '=': 1.5, '-': 1 / 1.5 }
const KEY_MOVE = {
  ArrowLeft: [80, 0],
  ArrowRight: [-80, 0],
  ArrowUp: [0, 80],
  ArrowDown: [0, -80],
}
const WHEEL_SPEED = 0.002
// The browser sends a pinch on a touchpad as small wheel steps with the Ctrl key.
const TOUCHPAD_PINCH_SPEED = 0.01
const WHEEL_LINE_PX = 16

export function ZoomStage({ recipe, isOpen, onClose }) {
  const stageRef = useRef(null)
  const pictureRef = useRef(null)
  const [view, setView] = useState(WHOLE)
  // A press glides to its place. The picture under a finger or the wheel follows at once.
  const [isGliding, setIsGliding] = useState(false)
  const [wasOpen, setWasOpen] = useState(isOpen)
  const isZoomed = view.scale > 1

  // It starts whole each time. When it closes it fades out as it is, so the picture does not jump.
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen)
    if (isOpen) {
      setIsGliding(false)
      setView(WHOLE)
    }
  }

  function measureRoom() {
    return {
      windowWidth: stageRef.current.clientWidth,
      windowHeight: stageRef.current.clientHeight,
      width: pictureRef.current.offsetWidth,
      height: pictureRef.current.offsetHeight,
      naturalWidth: pictureRef.current.naturalWidth,
    }
  }

  function pointOf({ clientX, clientY }) {
    const { left, top, width, height } = stageRef.current.getBoundingClientRect()
    return { x: clientX - left - width / 2, y: clientY - top - height / 2 }
  }

  // `getNext` is one of the functions of zoom.js: it gets the view of now and the sizes, and returns the next view.
  function change(getNext, glides) {
    const room = measureRoom()
    setIsGliding(glides)
    setView((current) => getNext(current, room))
  }

  function handleWheel(event) {
    event.preventDefault()
    const steps = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE_PX : 1
    const speed = event.ctrlKey ? TOUCHPAD_PINCH_SPEED : WHEEL_SPEED
    const factor = Math.exp(-event.deltaY * steps * speed)
    const point = pointOf(event)
    change((current, room) => zoomAt(current, point, factor, room), false)
  }

  // React listens to the wheel in a way that can not stop the browser from zooming the whole page. With no list at
  // its end, this runs after each render, so the browser always has the newest handleWheel.
  useEffect(() => {
    const stage = stageRef.current
    const showWhole = () => setView(WHOLE)
    stage.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('resize', showWhole)
    return () => {
      stage.removeEventListener('wheel', handleWheel)
      window.removeEventListener('resize', showWhole)
    }
  })

  function pressPicture(event) {
    const point = pointOf(event)
    change((current, room) => pressAt(current, point, room), true)
  }

  const { readPress, handlers } = useFingers({
    pointOf,
    onFollow: (before, after) =>
      change((current, room) => followFingers(current, before, after, room), false),
    onDoubleTap: pressPicture,
  })

  function handleClick(event) {
    const { isTouch, hasMoved } = readPress()
    if (hasMoved) {
      return
    }
    if (isOutside(event, pictureRef.current)) {
      onClose()
      return
    }
    if (!isTouch) {
      pressPicture(event)
    }
  }

  function handleKey(event) {
    // Ctrl and + stay with the browser.
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return
    }
    const factor = KEY_ZOOM[event.key]
    const way = KEY_MOVE[event.key]
    if (factor) {
      change((current, room) => zoomAt(current, MIDDLE, factor, room), true)
    }
    if (way) {
      change((current, room) => moveBy(current, ...way, room), true)
    }
  }

  return (
    <div onKeyDown={handleKey}>
      <div
        ref={stageRef}
        className={isZoomed ? 'zoom-stage zoomed' : 'zoom-stage'}
        {...handlers}
        onClick={handleClick}
      >
        <img
          ref={pictureRef}
          src={recipe.picture}
          alt={recipe.name}
          draggable={false}
          className={isGliding ? 'gliding' : undefined}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <div className="zoom-buttons">
        <button
          type="button"
          className="round-button"
          aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
          title={isZoomed ? 'Zoom out' : 'Zoom in'}
          onClick={() => change((current, room) => pressAt(current, MIDDLE, room), true)}
        >
          {isZoomed ? <ZoomOutIcon /> : <ZoomInIcon />}
        </button>
        <button
          type="button"
          className="round-button"
          aria-label="Close the picture"
          title="Close the picture"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
    </div>
  )
}
