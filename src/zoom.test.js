import { expect, test } from 'vitest'
import { followFingers, largestScale, moveBy, pressAt, WHOLE, zoomAt } from './zoom.js'

const PHONE = { windowWidth: 400, windowHeight: 800, width: 400, height: 400, naturalWidth: 960 }
const DESKTOP = { windowWidth: 1400, windowHeight: 960, width: 960, height: 960, naturalWidth: 960 }

test('the zoom stops where the picture gets soft: earlier on a large window', () => {
  expect(largestScale(PHONE)).toBe(3)
  expect(largestScale(DESKTOP)).toBe(1.75)
  expect(zoomAt(WHOLE, { x: 0, y: 0 }, 100, DESKTOP).scale).toBe(1.75)
})

test('the picture is never smaller than the whole one', () => {
  expect(zoomAt({ scale: 2, x: 50, y: 0 }, { x: 0, y: 0 }, 0.1, PHONE)).toEqual(WHOLE)
})

test('what is under the point stays there', () => {
  expect(zoomAt(WHOLE, { x: 100, y: 0 }, 2, PHONE)).toEqual({ scale: 2, x: -100, y: 0 })
})

test('a drag stops at the end of the picture, and a side that fits does not move', () => {
  expect(moveBy({ scale: 1.5, x: 0, y: 0 }, 900, 900, PHONE)).toEqual({ scale: 1.5, x: 100, y: 0 })
  expect(moveBy(WHOLE, 900, 900, PHONE)).toEqual(WHOLE)
})

test('one press zooms in, the next one shows the whole picture', () => {
  const zoomed = pressAt(WHOLE, { x: 0, y: 0 }, PHONE)
  expect(zoomed.scale).toBe(2.5)
  expect(pressAt(zoomed, { x: 80, y: 20 }, PHONE)).toEqual(WHOLE)
})

test('two fingers that go twice as far apart make it twice as large, one finger only moves it', () => {
  const before = [
    { x: -50, y: 0 },
    { x: 50, y: 0 },
  ]
  const after = [
    { x: -100, y: 0 },
    { x: 100, y: 0 },
  ]
  const zoomed = followFingers(WHOLE, before, after, PHONE)
  expect(zoomed).toEqual({ scale: 2, x: 0, y: 0 })
  expect(followFingers(zoomed, [{ x: 0, y: 0 }], [{ x: 30, y: 0 }], PHONE)).toEqual({
    scale: 2,
    x: 30,
    y: 0,
  })
})

test('a picture that did not load yet has no size, and stays whole', () => {
  const nothing = { ...PHONE, width: 0, height: 0, naturalWidth: 0 }
  expect(zoomAt(WHOLE, { x: 0, y: 0 }, 2, nothing)).toEqual(WHOLE)
})
