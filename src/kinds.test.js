import { expect, test } from 'vitest'
import { readRecipes } from '../build/readRecipes.js'
import { groupByPage } from './drinkVersions.js'
import {
  addressOf,
  chooseKind,
  isInFilter,
  listKinds,
  placeOf,
  sortForWall,
  splitInParts,
} from './kinds.js'

const BEANS = { name: 'Beans', kind: 'dish', group: 'Turkish', picture: 'beans' }
const BREAD = {
  name: 'Banana bread',
  kind: 'dessert',
  group: '',
  picture: '',
  versions: [{ tags: ['baking'] }],
}
const TEA = { name: 'Black tea', kind: 'drink', group: 'Matcha and tea', picture: '' }
const COLD_BREW = { name: 'Cold brew', kind: 'drink', group: 'Coffee', picture: 'cold-brew' }
const SYRUP = { name: 'Vanilla syrup', kind: 'drink', group: 'Syrups and sauces', picture: '' }
const ALL = [SYRUP, TEA, BREAD, BEANS, COLD_BREW]

const KIND_BUTTONS = listKinds(ALL)

function buttonTexts(filters) {
  return filters.map(({ label, count }) => `${label} ${count}`)
}

const book = groupByPage(readRecipes('recipes'))
const bookFilters = listKinds(book)
const partsOf = (word) =>
  bookFilters.filter(({ isWord, section }) => !isWord && section === word.section)

test('the words, and then a button for each part with a recipe', () => {
  expect(buttonTexts(KIND_BUTTONS)).toEqual([
    'All 5',
    'Food 1',
    'Desserts 1',
    'Drinks 3',
    'Turkish 1',
    'From the oven 1',
    'Coffee 1',
    'Matcha and tea 1',
    'Syrups and sauces 1',
  ])
})

test('breakfast is a part of the food, and comes first', () => {
  const pancakes = { name: 'Pancakes', kind: 'breakfast', group: '' }
  expect(buttonTexts(listKinds([BEANS, pancakes]))).toEqual([
    'All 2',
    'Food 2',
    'Breakfast 1',
    'Turkish 1',
  ])
})

test('the numbers of the words add up to "All", and those of the parts to their word', () => {
  const sum = (filters) => filters.reduce((total, { count }) => total + count, 0)
  const [all, ...words] = bookFilters.filter(({ isWord }) => isWord)
  expect(all.count).toBe(book.length)
  expect(sum(words)).toBe(all.count)
  for (const word of words) {
    expect(sum(partsOf(word)), word.label).toBe(word.count)
  }
})

test.each([
  [
    'Food',
    [
      'Breakfast',
      'Turkish',
      'Italian',
      'Greek and Lebanese',
      'Indian',
      'Asian',
      'Mexican',
      'American',
      'Northern European',
    ],
  ],
  ['Desserts', ['From the oven', 'No oven']],
  ['Drinks', ['Coffee', 'Matcha and tea', 'Treats', 'Syrups and sauces']],
])('the parts of %s, and each recipe of a part is in it', (label, expected) => {
  const word = bookFilters.find((filter) => filter.label === label)
  expect(partsOf(word).map((filter) => filter.label)).toEqual(expected)
  for (const filter of partsOf(word)) {
    const recipes = book.filter((recipe) => isInFilter(recipe, filter))
    expect(recipes.every((recipe) => isInFilter(recipe, word))).toBe(true)
  }
})

test.each([
  ['Banana bread', 'From the oven'],
  ['Apple crumble', 'From the oven'],
  ['Tiramisu', 'No oven'],
  ['Semolina halva', 'No oven'],
])('%s stands under "%s"', (name, label) => {
  const dessert = book.find((recipe) => recipe.name.startsWith(name))
  const [, ...parts] = bookFilters.filter(({ section }) => section === 'dessert')
  expect(parts.filter((filter) => isInFilter(dessert, filter)).map((f) => f.label)).toEqual([label])
})

test.each([
  ['', '', 'All'],
  ['food', '', 'Food'],
  ['dessert', '', 'Desserts'],
  ['drink', '', 'Drinks'],
  ['drink', 'Coffee', 'Coffee'],
  ['dish', 'Turkish', 'Turkish'],
  ['dessert', 'From the oven', 'From the oven'],
  // An old link to all dishes.
  ['dish', '', 'Food'],
  ['drink', 'Syrups and sauces', 'Syrups and sauces'],
  // A kind or a group with no recipe, or one that does not exist.
  ['breakfast', '', 'All'],
  ['pizza', '', 'All'],
  ['drink', 'Treats', 'Drinks'],
  ['dish', 'Asian', 'Food'],
  // Old links to the kitchens before the split.
  ['dish', 'American and Mexican', 'Food'],
  ['dish', 'Other', 'Food'],
  ['dish', 'Coffee', 'Food'],
  ['dessert', 'No oven', 'Desserts'],
])('the address kind=%s group=%s chooses %s', (kind, group, expected) => {
  expect(chooseKind(KIND_BUTTONS, kind, group).label).toBe(expected)
})

test.each([
  // A link with only a part stands under its own section.
  ['dish', 'Turkish', '', 'Turkish', 'food'],
  ['dish', 'Turkish', 'all', 'Turkish', ''],
  ['dish', 'Turkish', 'pizza', 'Turkish', 'food'],
  // A word stands under nothing, and a part that is not there opens its word.
  ['food', '', 'all', 'Food', 'food'],
  ['dish', 'Asian', 'all', 'Food', 'food'],
])('kind=%s group=%s under=%s is %s in the section "%s"', (kind, group, under, label, section) => {
  const chosen = chooseKind(KIND_BUTTONS, kind, group, under)
  expect([chosen.label, chosen.section]).toEqual([label, section])
  const address = addressOf(chosen)
  expect(chooseKind(KIND_BUTTONS, address.kind, address.group, address.under)).toEqual(chosen)
})

test.each([
  ['', '', ALL],
  ['drink', '', [SYRUP, TEA, COLD_BREW]],
  ['food', '', [BEANS]],
  ['dessert', '', [BREAD]],
  ['dessert', 'From the oven', [BREAD]],
  ['dessert', 'No oven', []],
  ['dish', 'Turkish', [BEANS]],
  ['drink', 'Matcha and tea', [TEA]],
  ['drink', 'Syrups and sauces', [SYRUP]],
])('kind "%s" and group "%s" show their recipes', (kind, group, expected) => {
  expect(ALL.filter((recipe) => isInFilter(recipe, { kind, group }))).toEqual(expected)
})

test('pictures come first, and then the order of the kinds and the groups', () => {
  expect(sortForWall(ALL)).toEqual([BEANS, COLD_BREW, BREAD, TEA, SYRUP])
})

test('the kitchens stay mixed in what a search finds', () => {
  const soup = { name: 'A soup', kind: 'dish', group: 'Indian', picture: 'soup' }
  expect(sortForWall([soup, BEANS])).toEqual([soup, BEANS])
})

const partsUnder = (label, tiles) =>
  splitInParts(
    tiles,
    bookFilters.find((filter) => filter.label === label),
  )

test('a word splits its recipes in the parts of the row, and no recipe is lost or doubled', () => {
  for (const word of bookFilters.filter(({ isWord }) => isWord)) {
    const recipes = book.filter((recipe) => isInFilter(recipe, word))
    const parts = partsUnder(word.label, recipes)
    const buttons = word.label === 'All' ? bookFilters.filter((f) => !f.isWord) : partsOf(word)
    expect(parts.map(({ label }) => label)).toEqual(buttons.map(({ label }) => label))
    expect(parts.map(({ tiles }) => tiles.length)).toEqual(buttons.map(({ count }) => count))
    expect(new Set(parts.flatMap(({ tiles }) => tiles))).toEqual(new Set(recipes))
  }
})

test('a part keeps the order of the tiles, and one with no tile is not there', () => {
  expect(partsUnder('Drinks', [SYRUP, TEA, COLD_BREW])).toEqual([
    { label: 'Coffee', tiles: [COLD_BREW] },
    { label: 'Matcha and tea', tiles: [TEA] },
    { label: 'Syrups and sauces', tiles: [SYRUP] },
  ])
  const soup = { name: 'Soup', kind: 'dish', group: 'Turkish' }
  expect(partsUnder('Food', [soup, BEANS])).toEqual([{ label: 'Turkish', tiles: [soup, BEANS] }])
  expect(partsUnder('All', [])).toEqual([])
})

test('a chosen part is one group with no name', () => {
  expect(partsUnder('Turkish', [BEANS])).toEqual([{ label: '', tiles: [BEANS] }])
})

test.each([
  ['', '', ''],
  ['drink', '', 'Drinks'],
  ['dish', '', 'Food'],
  ['dessert', 'From the oven', 'From the oven'],
])('a sentence says where kind "%s" and group "%s" are', (kind, group, expected) => {
  expect(placeOf(chooseKind(KIND_BUTTONS, kind, group))).toBe(expected)
})
