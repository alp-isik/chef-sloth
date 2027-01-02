import { expect, test } from 'vitest'
import { sortForWall } from './kinds.js'

const BEANS = { name: 'Beans', kind: 'dish', group: 'Turkish', picture: 'beans' }
const BREAD = { name: 'Banana bread', kind: 'dessert', group: '', picture: '' }
const TEA = { name: 'Black tea', kind: 'drink', group: 'Matcha and tea', picture: '' }
const COLD_BREW = { name: 'Cold brew', kind: 'drink', group: 'Coffee', picture: 'cold-brew' }
const SYRUP = { name: 'Vanilla syrup', kind: 'drink', group: 'Syrups and sauces', picture: '' }
const ALL = [SYRUP, TEA, BREAD, BEANS, COLD_BREW]

test('pictures come first, and then the order of the kinds and the groups', () => {
  expect(sortForWall(ALL)).toEqual([BEANS, COLD_BREW, BREAD, TEA, SYRUP])
})

test('the kitchens stay mixed in what a search finds', () => {
  const soup = { name: 'A soup', kind: 'dish', group: 'Indian', picture: 'soup' }
  expect(sortForWall([soup, BEANS])).toEqual([soup, BEANS])
})
