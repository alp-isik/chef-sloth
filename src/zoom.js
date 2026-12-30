// The math of a picture that a person zooms and moves. A view is { scale, x, y }: how much larger than the
// whole picture, and how far its middle is from the middle of the window, in px. Each point also counts from
// the middle of the window. `room` holds the sizes: { windowWidth, windowHeight, width, height, naturalWidth },
// with `width` and `height` of the whole picture as it fits in the window.

export const WHOLE = { scale: 1, x: 0, y: 0 }

// One pixel of the file covers at most this many px of the page. Above it the picture looks soft.
const MOST_PER_PIXEL = 1.75
const MOST = 3
const ONE_PRESS = 2.5

export function largestScale({ width, naturalWidth }) {
  // The picture did not load yet, so there is nothing to zoom.
  if (width === 0) {
    return 1
  }
  return Math.max(1, Math.min(MOST, (naturalWidth * MOST_PER_PIXEL) / width))
}

function between(least, value, most) {
  return Math.min(most, Math.max(least, value))
}

// No empty edge: a side that fits in the window stays in the middle, a longer one stops at its end.
function keepInside({ scale, x, y }, { windowWidth, windowHeight, width, height }) {
  const mostX = Math.max(0, (width * scale - windowWidth) / 2)
  const mostY = Math.max(0, (height * scale - windowHeight) / 2)
  return { scale, x: between(-mostX, x, mostX), y: between(-mostY, y, mostY) }
}

export function moveBy(view, x, y, room) {
  return keepInside({ scale: view.scale, x: view.x + x, y: view.y + y }, room)
}

// What is under the point stays under it.
export function zoomAt(view, point, factor, room) {
  const scale = between(1, view.scale * factor, largestScale(room))
  const grown = scale / view.scale
  return keepInside(
    {
      scale,
      x: point.x - (point.x - view.x) * grown,
      y: point.y - (point.y - view.y) * grown,
    },
    room,
  )
}

// One press zooms in on that point, and the next one shows the whole picture again.
export function pressAt(view, point, room) {
  return view.scale > 1 ? WHOLE : zoomAt(WHOLE, point, ONE_PRESS, room)
}

// One finger moves the picture, two also zoom it. `before` and `after` hold the point of each finger.
export function followFingers(view, before, after, room) {
  const from = middleOf(before)
  const to = middleOf(after)
  const factor = before.length === 2 ? distanceOf(after) / Math.max(1, distanceOf(before)) : 1
  return moveBy(zoomAt(view, from, factor, room), to.x - from.x, to.y - from.y, room)
}

function middleOf(points) {
  return {
    x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
    y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
  }
}

function distanceOf([one, other]) {
  return Math.hypot(one.x - other.x, one.y - other.y)
}
