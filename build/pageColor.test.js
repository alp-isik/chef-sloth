// The page color stands in four files, because the empty page, the bar of the phone and the home screen need it
// before the styles are there. src/index.css is its home.

import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const hexColors = (text) => new Set(text.match(/#[0-9a-f]{6}\b/g))

const [day, night, paper] = Array.from(
  read('src/index.css').matchAll(/--color-page: (#[0-9a-f]{6});/g),
  ([, color]) => color,
)

test('paper has the page color of the day', () => {
  expect(paper).toBe(day)
})

test.each(['index.html', 'src/browser/theme.js'])('%s has the page colors of index.css', (path) => {
  expect(hexColors(read(path))).toEqual(new Set([day, night]))
})

test('the app on the home screen starts in the page color of the day', () => {
  expect(hexColors(read('build/appNamePlugin.js'))).toEqual(new Set([day]))
})
