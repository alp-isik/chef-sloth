// Is a press next to something, such as on the dark page around a dialog?

export function isOutside({ clientX, clientY }, element) {
  const { left, right, top, bottom } = element.getBoundingClientRect()
  return clientX < left || clientX > right || clientY < top || clientY > bottom
}

// For the onClick of a <dialog>. A press on the dark page has the dialog itself as its target, and so does one on
// an empty spot in the dialog. The second press of a double press (`detail` is 2) was meant for the button that
// opened it: secondPress.js stops that one, also on a phone that does not count.
export function closeOnBackdrop(event) {
  const dialog = event.currentTarget
  if (event.target === dialog && isOutside(event, dialog) && event.detail < 2) {
    dialog.close()
  }
}
