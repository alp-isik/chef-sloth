// The quick next presses at one place, when the first one put something else there, such as a page, a dialog or
// "Undo": they were meant for what stood there before. All other presses go through at once.
// A mouse counts its presses in `detail`, but an iPhone says 1 for each tap. So the time and the place count too.

const SOON_MS = 500
const NEAR_PX = 40

let lastPress = null
let pressThatMoved = null
let stillMeant = null

// For each press that puts something else under the finger. `selector` says what still gets a quick next press, such as
// the X of the row that moved up.
export function noteMove(selector = null) {
  pressThatMoved = lastPress
  stillMeant = selector
}

function isSecondPress(event) {
  // The keyboard has 0 in `detail`. It follows the focus, not a place.
  if (event.detail === 0 || !lastPress || lastPress !== pressThatMoved) {
    return false
  }
  if (stillMeant && event.target.closest(stillMeant)) {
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
    // A third quick tap counts from this one.
    lastPress.time = event.timeStamp
    return
  }
  lastPress =
    event.detail === 0 ? null : { time: event.timeStamp, x: event.clientX, y: event.clientY }
}

// Before React and before a link of the browser itself.
window.addEventListener('click', handleClick, { capture: true })
