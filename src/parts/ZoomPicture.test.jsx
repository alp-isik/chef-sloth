// The way of the large picture through the history of the browser, and what a screen reader gets. The test has
// no real page, so `window` is a small copy with a history, and the dialog itself is not opened here.

import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'

let steps
let address

beforeEach(async () => {
  steps = [{ from: 'rice-pilaf' }]
  vi.stubGlobal('window', {
    addEventListener() {},
    scrollTo() {},
    location: { pathname: '/rice-pilaf/' },
    history: {
      get state() {
        return steps.at(-1)
      },
      pushState: (state) => steps.push(state),
      replaceState: (state) => steps.splice(-1, 1, state),
      back: () => steps.pop(),
    },
  })
  vi.resetModules()
  address = await import('../browser/address.js')
})

test('the large picture is one step in the history, and to close it goes back to the recipe', () => {
  address.openDialog('picture')
  expect(steps).toEqual([{ from: 'rice-pilaf' }, { from: 'rice-pilaf', dialog: 'picture' }])
  address.closeDialog('picture')
  expect(steps).toEqual([{ from: 'rice-pilaf' }])
})

test('a link in a dialog takes its place, so back does not open the dialog again', () => {
  address.openDialog('pick')
  address.openPage('/bbq-ribs/')
  expect(steps).toEqual([{ from: 'rice-pilaf' }, { from: 'rice-pilaf' }])
})

test('after the back button closed it, nothing goes back a second time', () => {
  address.openDialog('picture')
  window.history.back()
  address.closeDialog('picture')
  expect(steps).toEqual([{ from: 'rice-pilaf' }])
})

test('the button, the dialog and its two buttons have clear names', async () => {
  // Without a browser, React can not read the history.
  vi.doMock('../browser/address.js', () => ({ ...address, useIsDialogOpen: () => false }))
  vi.resetModules()
  const { ZoomPicture } = await import('./ZoomPicture.jsx')
  const html = renderToStaticMarkup(
    <ZoomPicture recipe={{ slug: 'bbq-ribs', name: 'BBQ ribs', picture: '/bbq-ribs.webp' }} />,
  )
  expect([...html.matchAll(/aria-label="([^"]+)"/g)].map(([, name]) => name)).toEqual([
    'Enlarge the picture of BBQ ribs',
    'Picture of BBQ ribs',
    'Zoom in',
    'Close the picture',
  ])
})
