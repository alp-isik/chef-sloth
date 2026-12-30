// The second press of a double press, when the first one opened or closed a page or a dialog: it was meant for
// what stood there before, so nothing on the new page gets it. All other presses go through at once.
// A mouse counts its presses in `detail`, but an iPhone says 1 for each tap. So the time and the place count too.

const SOON_MS = 500
const NEAR_PX = 40

let lastPress = null
let pressThatMoved = null

// address.js calls this each time that something else comes in view, and RowArrows.jsx when its arrow goes away.
export function noteMove() {
  pressThatMoved = lastPress
}

function isSecondPress(event) {
  // The keyboard has 0 in `detail`. It follows the focus, not a place.
  if (event.detail === 0 || !lastPress || lastPress !== pressThatMoved) {
    return false
  }
  const isSoon = event.timeStamp - lastPress.time < SOON_MS
  const isNear = Math.hypot(event.clientX - lastPress.x, event.clientY - lastPress.y) < NEAR_PX
  return event.detail > 1 || (isSoon && isNear)
}

function handleClick(event) {
  if (isSecondPress(event)) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  lastPress =
    event.detail === 0 ? null : { time: event.timeStamp, x: event.clientX, y: event.clientY }
}

// Before React and before a link of the browser itself.
window.addEventListener('click', handleClick, { capture: true })
