// A double click on a filter. The test has no real page: `window` keeps the listeners, and click() calls them.

import { beforeEach, expect, test, vi } from 'vitest'

let handleClick
let FilterLink
let opened

beforeEach(async () => {
  vi.stubGlobal('window', {
    addEventListener: (type, listener) => {
      if (type === 'click') {
        handleClick = listener
      }
    },
  })
  vi.resetModules()
  ;({ FilterLink } = await import('./FilterLink.jsx'))
  opened = []
})

// A click on a filter of the menu at the left, as the browser brings it: first secondPress.js, then the link.
function click(label, { at, y = 300, detail = 1 }) {
  const filter = {
    label,
    kind: 'drink',
    group: '',
    section: 'drink',
    isWord: true,
    count: 3,
    most: 3,
  }
  const link = FilterLink({
    filter,
    next: filter,
    choices: { query: '', lazy: '', tried: '' },
    onChange: () => opened.push(label),
  })
  let isStopped = false
  handleClick({
    timeStamp: at,
    clientX: 100,
    clientY: y,
    detail,
    target: {
      closest: (selector) =>
        selector.startsWith('.side-menu ') &&
        !selector.includes(`:not([data-filter="${link.props['data-filter']}"])`),
    },
    preventDefault() {},
    stopPropagation: () => {
      isStopped = true
    },
  })
  if (!isStopped) {
    link.props.onOpen()
  }
}

test('the second click of a double click does not take the filter off again', () => {
  click('Drinks', { at: 1000 })
  click('Drinks', { at: 1200, detail: 2 })
  expect(opened).toEqual(['Drinks'])
})

test('a later press on the same filter counts, and so does a quick one on the filter under it', () => {
  click('Drinks', { at: 1000 })
  click('Coffee', { at: 1300, y: 336 })
  click('Coffee', { at: 3000, y: 336 })
  expect(opened).toEqual(['Drinks', 'Coffee', 'Coffee'])
})
