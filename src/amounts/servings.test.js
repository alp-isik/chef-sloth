import { expect, test } from 'vitest'
import { listFacts, timeText, servingsToKeep } from './servings.js'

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

test('servings go along to another version, but not over those on the shopping list', () => {
  expect(servingsToKeep({ shown: 2, listed: undefined, written: 4 })).toBe(2)
  expect(servingsToKeep({ shown: 4, listed: undefined, written: 4 })).toBe(null)
  expect(servingsToKeep({ shown: 3, listed: 4, written: 1 })).toBe(4)
  expect(servingsToKeep({ shown: 3, listed: 1, written: 1 })).toBe(null)
})
