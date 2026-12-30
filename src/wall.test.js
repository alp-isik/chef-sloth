import { expect, test } from 'vitest'
import { isLargeTile } from './wall.js'

const COLUMNS = [4, 3, 2]

function tilesWith(pictures, total) {
  return Array.from({ length: total }, (_, index) => ({ picture: index < pictures ? 'photo' : '' }))
}

const listLarge = (tiles, isInPart) =>
  tiles.flatMap((_, index) => (isLargeTile(tiles, index, isInPart) ? [index] : []))

// Puts the tiles in a grid as the browser does with `grid-auto-flow: dense`, and draws it: "#" is full, "." is empty.
function drawWall(tiles, columns) {
  const full = new Set()
  tiles.forEach((_, index) => {
    const size = isLargeTile(tiles, index, true) ? 2 : 1
    const cellsAt = (place) =>
      Array.from(
        { length: size * size },
        (__, i) => place + (i % size) + columns * Math.floor(i / size),
      )
    let place = 0
    while ((place % columns) + size > columns || cellsAt(place).some((cell) => full.has(cell))) {
      place += 1
    }
    cellsAt(place).forEach((cell) => full.add(cell))
  })
  return Array.from({ length: Math.max(...full) + 1 }, (_, cell) =>
    full.has(cell) ? '#' : '.',
  ).join('')
}

test('the first and the seventh of a long part are large, and none near its end', () => {
  expect(listLarge(tilesWith(14, 14), true)).toEqual([0, 6, 10])
  expect(listLarge(tilesWith(13, 13), true)).toEqual([0, 6])
})

test('a part with four recipes or fewer has only small tiles', () => {
  expect(listLarge(tilesWith(4, 4), true)).toEqual([])
  expect(listLarge(tilesWith(5, 5), true)).toEqual([0])
})

test('the only recipe of the page is large, the only one of a part is not', () => {
  expect(listLarge(tilesWith(1, 1), false)).toEqual([0])
  expect(listLarge(tilesWith(1, 1), true)).toEqual([])
})

test('a recipe with no picture is never large', () => {
  expect(listLarge(tilesWith(6, 14), true)).toEqual([0])
})

test.each(COLUMNS)('no part has a hole before its last tile, on %i columns', (columns) => {
  for (let total = 1; total <= 60; total += 1) {
    for (let pictures = 0; pictures <= total; pictures += 1) {
      const wall = drawWall(tilesWith(pictures, total), columns)
      expect(wall, `${pictures} of ${total} with a picture`).not.toContain('.')
    }
  }
})
