import { expect, test } from 'vitest'
import { removedText, undoAfter } from './undo.js'

// Takes `name` off `list` at the time `at`, and returns what "Undo" knows then.
function takeOff(undo, list, name, at) {
  const after = list.filter((other) => other !== name)
  return undoAfter(undo, { before: list, after, names: [name], at })
}

test('two quick removals share one undo that brings both back', () => {
  const first = takeOff(null, ['ribs', 'pilaf', 'soup'], 'ribs', 1000)
  const second = takeOff(first, ['pilaf', 'soup'], 'pilaf', 1300)
  expect(second.before).toEqual(['ribs', 'pilaf', 'soup'])
  expect(second.names).toEqual(['ribs', 'pilaf'])
})

test('each removal of a quick row counts from the one before it', () => {
  const first = takeOff(null, ['ribs', 'pilaf', 'soup'], 'ribs', 1000)
  const second = takeOff(first, ['pilaf', 'soup'], 'pilaf', 1900)
  const third = takeOff(second, ['soup'], 'soup', 2800)
  expect(third.before).toEqual(['ribs', 'pilaf', 'soup'])
})

test('a later removal has an undo of its own', () => {
  const first = takeOff(null, ['ribs', 'pilaf', 'soup'], 'ribs', 1000)
  const second = takeOff(first, ['pilaf', 'soup'], 'pilaf', 4000)
  expect(second.before).toEqual(['pilaf', 'soup'])
  expect(second.names).toEqual(['pilaf'])
})

test('a list that something else changed in between is not taken back', () => {
  const first = takeOff(null, ['ribs', 'pilaf'], 'ribs', 1000)
  const second = takeOff(first, ['pilaf', 'milk'], 'pilaf', 1300)
  expect(second.before).toEqual(['pilaf', 'milk'])
})

test('the note says how many went when it was more than one', () => {
  expect(removedText(['Ribs'])).toBe('Removed: Ribs')
  expect(removedText(['Ribs', 'Pilaf'])).toBe('Removed 2: Ribs, Pilaf')
})
