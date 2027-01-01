// The second press of a double press. The test has no real page: `window` keeps the listeners, and press() calls them.

import { beforeEach, expect, test, vi } from 'vitest'

let listeners
let address
let noteMove

beforeEach(async () => {
  listeners = []
  vi.stubGlobal('window', {
    addEventListener: (type, listener) => listeners.push({ type, listener }),
    scrollTo() {},
    location: { pathname: '/' },
    history: { state: null, pushState() {}, replaceState() {}, back() {} },
  })
  vi.resetModules()
  address = await import('./address.js')
  ;({ noteMove } = await import('./secondPress.js'))
})

// Returns if the press reached the page.
function press({ at, x = 200, y = 300, detail = 1, target }) {
  let isStopped = false
  const event = {
    timeStamp: at,
    clientX: x,
    clientY: y,
    detail,
    target,
    preventDefault() {},
    stopPropagation: () => {
      isStopped = true
    },
  }
  for (const { type, listener } of listeners) {
    if (type === 'click') {
      listener(event)
    }
  }
  return !isStopped
}

test('a quick second tap on a tile does not reach the new page, also when the phone counts it as a first one', () => {
  press({ at: 1000 })
  address.openPage('/bbq-ribs/')
  expect(press({ at: 1200, x: 206, y: 295 })).toBe(false)
})

test('a slow double click of a mouse does not reach it either', () => {
  press({ at: 1000 })
  address.openPage('/bbq-ribs/')
  expect(press({ at: 1700, detail: 2 })).toBe(false)
})

test('a quick press on another place of the new page, or a later one, does', () => {
  press({ at: 1000 })
  address.openPage('/bbq-ribs/')
  expect(press({ at: 1200, y: 600 })).toBe(true)
  press({ at: 5000 })
  address.openPage('/rice-pilaf/')
  expect(press({ at: 5600 })).toBe(true)
})

test('quick presses on one button that opens nothing all count', () => {
  expect(press({ at: 1000 })).toBe(true)
  expect(press({ at: 1100, detail: 2 })).toBe(true)
  expect(press({ at: 1200, detail: 3 })).toBe(true)
})

test('the second tap on the button of a dialog does not reach the dialog', () => {
  press({ at: 1000 })
  address.openDialog('picture')
  expect(press({ at: 1200 })).toBe(false)
})

test('a row of quick taps at one place stays away from what the first one opened', () => {
  press({ at: 1000 })
  address.openPage('/bbq-ribs/')
  expect([1180, 1360, 1540, 1720].map((at) => press({ at }))).toEqual([false, false, false, false])
  expect(press({ at: 2300 })).toBe(true)
})

test('when a row moved up, a quick second tap counts on its X and on nothing else', () => {
  const nextX = { closest: (selector) => (selector === '.x' ? nextX : null) }
  const tickBox = { closest: () => null }
  press({ at: 1000 })
  noteMove('.x')
  expect(press({ at: 1200, target: nextX })).toBe(true)
  press({ at: 5000 })
  noteMove('.x')
  expect(press({ at: 5200, target: tickBox })).toBe(false)
})

test('the Enter key always counts', () => {
  press({ at: 1000 })
  address.openPage('/bbq-ribs/')
  expect(press({ at: 1100, detail: 0, x: 0, y: 0 })).toBe(true)
})
