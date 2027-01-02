// The steps of the browser's history. The test has no real page, so `window` is a small copy with a history.

import { beforeEach, expect, test, vi } from 'vitest'

let steps
let address

beforeEach(async () => {
  steps = [{ path: '/', state: null }]
  vi.stubGlobal('window', {
    addEventListener() {},
    scrollTo() {},
    get location() {
      return { pathname: steps.at(-1).path, search: '' }
    },
    history: {
      get state() {
        return steps.at(-1).state
      },
      pushState: (state, _, path) => steps.push({ path, state }),
      replaceState: (state, _, path) => steps.splice(-1, 1, { path, state }),
    },
  })
  vi.resetModules()
  address = await import('./address.js')
})

test('a link to the page that is open adds no step, so one press on "Back" leaves it', () => {
  address.openPage('/shopping-list/')
  address.openPage('/shopping-list/')
  expect(steps).toEqual([
    { path: '/', state: null },
    { path: '/shopping-list/', state: { from: '' } },
  ])
})

// Else the page keeps its canonical address, and a phone shares the iced drink from the page of the hot one.
test('another version of a drink is a page change too, with no step for the back button', () => {
  steps = [{ path: '/iced-latte/', state: null }]
  expect(address.hasMoved()).toBe(false)
  address.replacePage('/latte/')
  expect(address.hasMoved()).toBe(true)
  expect(steps).toEqual([{ path: '/latte/', state: null }])
})
