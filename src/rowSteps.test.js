// A row of ten pills of 100 px with no gap, seen through 400 px, with an arrow over 50 px at each end.

import { expect, test } from 'vitest'
import { nextPlace } from './rowSteps.js'

const pills = Array.from({ length: 10 }, (_, index) => ({
  start: index * 100,
  end: index * 100 + 100,
}))
const row = { width: 400, room: 50, pills }

test('to the right, the pill that is cut comes next to the left arrow', () => {
  // The arrow covers from 350, so the pill from 300 to 400 is cut.
  expect(nextPlace('right', { ...row, left: 0 })).toBe(250)
  expect(nextPlace('right', { ...row, left: 250 })).toBe(550)
})

test('to the left, the pill that is cut comes next to the right arrow', () => {
  // The arrow covers up to 650, so the pill from 600 to 700 is cut. It ends at 350 of the 400.
  expect(nextPlace('left', { ...row, left: 600 })).toBe(350)
})

test('each pill is in full sight at one of the stops, both ways', () => {
  const last = 600
  const inSight = (left) =>
    pills.filter(
      ({ start, end }) =>
        start >= left + (left > 0 ? 50 : 0) && end <= left + 400 - (left < last ? 50 : 0),
    )
  for (const [way, begin, stop] of [
    ['right', 0, last],
    ['left', last, 0],
  ]) {
    const seen = new Set(inSight(begin))
    let left = begin
    while (left !== stop) {
      left = Math.min(Math.max(nextPlace(way, { ...row, left }), 0), last)
      inSight(left).forEach((pill) => seen.add(pill))
    }
    expect(seen.size, way).toBe(10)
  }
})

test('a pill that is wider than the row does not stop it', () => {
  const wide = { ...row, pills: [{ start: 0, end: 900 }], left: 100 }
  expect(nextPlace('right', wide)).toBe(140)
  expect(nextPlace('left', { ...wide, left: 500 })).toBe(460)
})
