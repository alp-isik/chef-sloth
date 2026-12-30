import { expect, test } from 'vitest'
import { correctQuery, searchRecipes } from './search.js'

const BEANS = {
  slug: 'slow-cooked-white-beans-with-beef',
  name: 'White beans with beef',
  also: 'Etli kuru fasulye',
  kind: 'dish',
  group: 'Turkish',
  tags: ['stovetop'],
  ingredients: [
    { text: '1 tbsp tatlı biber salçası', slug: '' },
    { text: '2 onion(s)', slug: '' },
  ],
}
const FIGS = {
  slug: 'incir-tatlisi',
  name: 'İncir tatlısı',
  also: '',
  kind: 'dessert',
  group: '',
  tags: ['Baking'],
  ingredients: [
    { text: '4 figs', slug: '' },
    { text: '~40 g walnuts', slug: '' },
  ],
}
const LATTE = {
  slug: 'iced-vanilla-latte',
  name: 'Vanilla latte',
  also: '',
  kind: 'drink',
  group: 'Coffee',
  page: 'Latte',
  choice: 'Iced',
  flavor: 'Vanilla',
  tags: [],
  ingredients: [{ text: '1 1/2 tbsp vanilla syrup', slug: 'vanilla-syrup' }],
}
const ALL = [BEANS, FIGS, LATTE]

test.each([
  ['', ALL],
  ['  ', ALL],
  // Both names, and the words that only the address has.
  ['white beans', [BEANS]],
  ['slow-cooked', [BEANS]],
  ['slow cooked', [BEANS]],
  ['fasulye', [BEANS]],
  ['fasulye beans', [BEANS]],
  // The section, the group and an ingredient with a recipe of its own.
  ['desserts', [FIGS]],
  ['coffee', [LATTE]],
  ['turkish', [BEANS]],
  ['iced vanilla', [LATTE]],
  ['vanilla syrup', [LATTE]],
  ['baking', [FIGS]],
  ['walnut', [FIGS]],
  ['onions', [BEANS]],
  // With and without the special letters, and in capitals.
  ['salcasi', [BEANS]],
  ['salçası', [BEANS]],
  ['SALÇASI', [BEANS]],
  ['incir', [FIGS]],
  ['INCIR', [FIGS]],
  // Small words do not count, but alone they are a search.
  ['beans with the beef', [BEANS]],
  ['with', [BEANS]],
  ['beef, onions', [BEANS]],
  // Every word counts, in any order.
  ['beans etli', [BEANS]],
  ['beans walnuts', []],
  ['pizza', []],
])('"%s"', (query, expected) => {
  expect(searchRecipes(ALL, query)).toEqual(expected)
})

test('other words for the same food find it', () => {
  const korma = { ...BEANS, ingredients: [{ text: '200 g yoghurt', slug: '' }] }
  const burger = { ...BEANS, ingredients: [{ text: '400 g minced beef', slug: '' }] }
  expect(searchRecipes([korma], 'yogurt')).toEqual([korma])
  expect(searchRecipes([burger], 'ground beef')).toEqual([burger])
  expect(searchRecipes(ALL, 'dinner')).toEqual([BEANS])
})

test('"vegetarian" and "veggie" find what the build marked, together with other words', () => {
  const beans = { ...BEANS, isVegetarian: false }
  const figs = { ...FIGS, isVegetarian: true }
  const latte = { ...LATTE, isVegetarian: true }
  const book = [beans, figs, latte]
  for (const query of ['vegetarian', 'Vegetarian', 'veggie', 'veggies', 'vegg', 'vegie', 'veggy']) {
    expect(searchRecipes(book, query), query).toEqual([figs, latte])
  }
  expect(searchRecipes(book, 'veggie desserts')).toEqual([figs])
  expect(correctQuery(book, 'vegetarain')).toBe('vegetarain')
  expect(correctQuery(book, 'vegetarin')).toBe('vegetarian')
  expect(correctQuery(book, 'vegitarian')).toBe('vegetarian')
  // "Veggie" is no word of the book, or a search for "egg" would find all of them.
  expect(searchRecipes(book, 'egg')).toEqual([])
})

test.each([
  // A letter that is missing, too many or wrong.
  ['walnts', 'walnuts'],
  ['wallnuts', 'walnuts'],
  ['vanolla latte', 'vanilla latte'],
  // Right words stay as they are typed, also half of one, and so does what is not in the book.
  ['Walnuts', 'Walnuts'],
  ['waln', 'waln'],
  ['pizza', 'pizza'],
  ['fgi', 'fgi'],
  // Too short to be sure: this can be another food.
  ['beaf', 'beaf'],
  // Another first letter is another word.
  ['manilla', 'manilla'],
  ['', ''],
])('"%s" is a search for "%s"', (typed, expected) => {
  expect(correctQuery(ALL, typed)).toBe(expected)
})
