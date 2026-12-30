// The picture on the page of a recipe. A press shows it over the whole window, and there it zooms: with two
// fingers, a double tap, a click, the wheel, the button or the keys + and -. src/zoom.js has the math.
// All ways to close it end in the close event of the dialog, so it goes back in the history only once.

import { useEffect, useRef, useState } from 'react'
import { closeDialog, openDialog, useIsDialogOpen } from '../browser/address.js'
import { isOutside } from '../browser/pressOutside.js'
import { followFingers, moveBy, pressAt, WHOLE, zoomAt } from '../zoom.js'
import { CloseIcon, ZoomInIcon, ZoomOutIcon } from './icons.jsx'
import './zoom-picture.css'

const DOUBLE_TAP_MS = 300
// A finger never holds still: a shorter way than this is a press.
const PRESS_PX = 8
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

export function ZoomPicture({ recipe }) {
  const isOpen = useIsDialogOpen('picture')
  const buttonRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog.open) {
      const page = document.documentElement
      page.style.setProperty('--scroll-bar', `${window.innerWidth - page.clientWidth}px`)
      dialog.showModal()
    }
    if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Safari does not give a pressed button the focus, so the browser alone would not bring it back.
  function handleClose() {
    buttonRef.current.focus({ preventScroll: true })
    closeDialog('picture')
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="picture picture-button"
        aria-haspopup="dialog"
        aria-label={`Enlarge the picture of ${recipe.name}`}
        onClick={() => openDialog('picture')}
      >
        <img key={recipe.slug} src={recipe.picture} alt="" />
        <span className="zoom-sign">
          <ZoomInIcon />
        </span>
      </button>
      <dialog
        ref={dialogRef}
        className="picture-dialog"
        aria-label={`Picture of ${recipe.name}`}
        onClose={handleClose}
      >
        <Zoom
          key={recipe.slug}
          recipe={recipe}
          isOpen={isOpen}
          onClose={() => dialogRef.current.close()}
        />
      </dialog>
    </>
  )
}

function Zoom({ recipe, isOpen, onClose }) {
  const stageRef = useRef(null)
  const pictureRef = useRef(null)
  const fingers = useRef(new Map())
  const press = useRef({ start: MIDDLE, isTouch: false, hasMoved: false })
  const lastTap = useRef(0)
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

  // React listens to the wheel in a way that can not stop the browser from zooming the whole page.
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

  function handleDown(event) {
    const point = pointOf(event)
    if (event.isPrimary) {
      fingers.current.clear()
      press.current = { start: point, isTouch: event.pointerType !== 'mouse', hasMoved: false }
    } else {
      press.current.hasMoved = true
    }
    if (fingers.current.size < 2) {
      fingers.current.set(event.pointerId, point)
      stageRef.current.setPointerCapture(event.pointerId)
    }
  }

  function handleMove(event) {
    if (!fingers.current.has(event.pointerId)) {
      return
    }
    const point = pointOf(event)
    const { start } = press.current
    if (Math.hypot(point.x - start.x, point.y - start.y) > PRESS_PX) {
      press.current.hasMoved = true
    }
    if (!press.current.hasMoved) {
      return
    }
    const before = [...fingers.current.values()]
    fingers.current.set(event.pointerId, point)
    const after = [...fingers.current.values()]
    change((current, room) => followFingers(current, before, after, room), false)
  }

  function dropFinger(event) {
    fingers.current.delete(event.pointerId)
  }

  // Not from the click: a phone sends no click for a tap that comes right after a drag.
  function handleUp(event) {
    dropFinger(event)
    const { isTouch, hasMoved } = press.current
    if (!isTouch || hasMoved) {
      return
    }
    const isSecondTap = event.timeStamp - lastTap.current < DOUBLE_TAP_MS
    lastTap.current = isSecondTap ? 0 : event.timeStamp
    if (isSecondTap) {
      pressPicture(event)
    }
  }

  function pressPicture(event) {
    const point = pointOf(event)
    change((current, room) => pressAt(current, point, room), true)
  }

  function handleClick(event) {
    const { isTouch, hasMoved } = press.current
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
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={dropFinger}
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
