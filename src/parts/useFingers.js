// Follows the fingers, or the mouse, on the large picture: one finger drags, two pinch, and a double tap is a press.
// It only says what the fingers do. ZoomStage.jsx moves the picture.

import { useRef } from 'react'

const DOUBLE_TAP_MS = 300
// A finger never holds still: a shorter way than this is a press.
const PRESS_PX = 8

// `pointOf(event)` is the place of a finger in the window of the picture.
// `onFollow(before, after)` gets the places of all fingers, before and after one of them moved.
// `onDoubleTap(event)` is only for a finger: a mouse has its click.
// Returns the `handlers` for the element, and readPress(), which says what the last press was.
export function useFingers({ pointOf, onFollow, onDoubleTap }) {
  // The place of each finger that is down, by the id that the browser gives it. Two at most.
  const fingers = useRef(new Map())
  const press = useRef({ start: { x: 0, y: 0 }, isTouch: false, hasMoved: false })
  const lastTap = useRef(0)

  function handleDown(event) {
    const point = pointOf(event)
    if (event.isPrimary) {
      fingers.current.clear()
      press.current = { start: point, isTouch: event.pointerType !== 'mouse', hasMoved: false }
    } else {
      // A second finger: this is a pinch, and no press.
      press.current.hasMoved = true
    }
    if (fingers.current.size < 2) {
      fingers.current.set(event.pointerId, point)
      // The moves keep coming when the finger leaves the element.
      event.currentTarget.setPointerCapture(event.pointerId)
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
    onFollow(before, after)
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
      onDoubleTap(event)
    }
  }

  return {
    readPress: () => press.current,
    handlers: {
      onPointerDown: handleDown,
      onPointerMove: handleMove,
      onPointerUp: handleUp,
      onPointerCancel: dropFinger,
    },
  }
}
