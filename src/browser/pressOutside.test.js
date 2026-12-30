import { expect, test } from 'vitest'
import { closeOnBackdrop } from './pressOutside.js'

// A dialog from 100 to 500 px in both directions. Returns if the press closed it.
function isClosedBy({ x, y, detail = 1, target }) {
  let isClosed = false
  const dialog = {
    getBoundingClientRect: () => ({ left: 100, right: 500, top: 100, bottom: 500 }),
    close: () => {
      isClosed = true
    },
  }
  closeOnBackdrop({
    clientX: x,
    clientY: y,
    detail,
    target: target ?? dialog,
    currentTarget: dialog,
  })
  return isClosed
}

test('a press on the dark page closes the dialog', () => {
  expect(isClosedBy({ x: 50, y: 300 })).toBe(true)
  expect(isClosedBy({ x: 300, y: 550 })).toBe(true)
})

test('a press between two things in the dialog, or next to a box, does not', () => {
  expect(isClosedBy({ x: 110, y: 300 })).toBe(false)
})

test('the second press of a double press on the button that opened it does not', () => {
  expect(isClosedBy({ x: 50, y: 300, detail: 2 })).toBe(false)
})

// The Enter key sends a click at 0, 0.
test('the Enter key on a button in the dialog does not', () => {
  expect(isClosedBy({ x: 0, y: 0, detail: 0, target: 'a button' })).toBe(false)
})
