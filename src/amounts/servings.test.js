import { expect, test } from 'vitest'
import { listFacts, timeText } from './servings.js'

test.each([
  [{ kind: 'dish', servings: 6, time: '~3 h', size: '' }, '6 servings, ~3 h'],
  [{ kind: 'dish', servings: 1, time: '' }, '1 serving'],
  [{ kind: 'dessert', makes: '1 loaf', servings: null, time: '' }, '1 loaf'],
  [{ kind: 'drink', servings: 1, time: '', size: '400 ml' }, '1 serving, 400 ml'],
  [{ kind: 'drink', servings: 4, time: '16 h', size: '350 ml' }, '4 servings, 16 h, 350 ml'],
])('%o is "%s" in the list', (recipe, expected) => {
  expect(listFacts(recipe)).toBe(expected)
})

test.each([
  [{ work: '25 min', time: '~2 h 30 min' }, '25 min work, ~2 h 30 min in total'],
  [{ work: '25 min', time: '' }, '25 min work'],
  [{ work: '', time: '16 h' }, '16 h'],
  [{ work: '', time: '' }, ''],
])('the time of %o is "%s"', (recipe, expected) => {
  expect(timeText(recipe)).toBe(expected)
})
