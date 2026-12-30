import { expect, test } from 'vitest'
import { emptyListText } from './emptyList.js'

const NOTHING = { query: '', place: '', lazy: '', tried: '' }

// `shows` are the filters with which the list has a recipe, as "lazy,tried".
function textFor(choices, shows) {
  return emptyListText({ ...NOTHING, ...choices }, ({ lazy, tried }) =>
    shows.includes(`${lazy},${tried}`),
  )
}

test('a search that finds nothing, also with no filter', () => {
  expect(textFor({ query: 'pizza', place: 'Drinks' }, [])).toBe(
    'No recipe found for “pizza” in “Drinks”.',
  )
  expect(textFor({ query: 'pizza', lazy: '5', tried: 'yes' }, [])).toBe(
    'No recipe found for “pizza”.',
  )
})

test('names the filter that hides them, and the way out', () => {
  expect(textFor({ place: 'Food', lazy: '5' }, [','])).toBe(
    'No recipe found in “Food” with 5 minutes of work at most. Move the sloth to the left.',
  )
  expect(textFor({ place: 'Drinks', tried: 'yes' }, [','])).toBe(
    'No tried recipe found in “Drinks”. Choose “All recipes” in place of “Tried by the cook”.',
  )
})

test('names the choice "Not tried yet" in the same way', () => {
  expect(textFor({ place: 'From the oven', tried: 'no' }, [','])).toBe(
    'No untried recipe found in “From the oven”. Choose “All recipes” in place of “Not tried yet”.',
  )
  expect(textFor({ lazy: '5', tried: 'no' }, ['5,', ',no', ','])).toBe(
    'No untried recipe found with 5 minutes of work at most. Move the sloth to the left, or choose “All recipes” in place of “Not tried yet”.',
  )
  expect(textFor({ query: 'pizza', tried: 'no' }, [])).toBe('No recipe found for “pizza”.')
})

test('with both filters on, it names only what helps', () => {
  const both = { place: 'Food', lazy: '10', tried: 'yes' }
  const start = 'No tried recipe found in “Food” with 10 minutes of work at most.'
  expect(textFor(both, [',yes', '10,', ','])).toBe(
    `${start} Move the sloth to the left, or choose “All recipes” in place of “Tried by the cook”.`,
  )
  expect(textFor(both, [','])).toBe(
    `${start} Move the sloth to the left, and choose “All recipes” in place of “Tried by the cook”.`,
  )
  expect(textFor(both, ['10,', ','])).toBe(
    'No tried recipe found in “Food”. Choose “All recipes” in place of “Tried by the cook”.',
  )
})
