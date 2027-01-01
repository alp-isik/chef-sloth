import { expect, test } from 'vitest'
import { addressOfChoices, NO_CHOICES, readChoices } from './choices.js'

const read = (text) => readChoices(new URLSearchParams(text))

test('the address says what somebody chose', () => {
  expect(read('q=white beans&lazy=10&tried=no')).toEqual({
    query: 'white beans',
    lazy: '10',
    tried: 'no',
  })
})

test('with nothing in the address, or a word that is no choice, it is off', () => {
  expect(read('')).toEqual(NO_CHOICES)
  expect(read('lazy=7&tried=maybe')).toEqual(NO_CHOICES)
})

test('what goes in the address comes back the same', () => {
  const choices = { query: 'beans', lazy: '25', tried: 'yes' }
  expect(read(addressOfChoices(choices))).toEqual(choices)
})
