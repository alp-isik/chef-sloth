import { expect, test } from 'vitest'
import { readRecipes } from '../build/readRecipes.js'
import { ALLERGENS, NUTS } from './allergens.js'
import { listTraces, listWarnings, markOf, signOf } from './allergyWarnings.js'

const recipes = readRecipes('recipes')
const find = (slug) => recipes.find((recipe) => recipe.slug === slug)

function warningsOf(slug, allergies) {
  return listWarnings(find(slug), allergies).map(({ title, text }) =>
    text ? `${title}: ${text}` : title,
  )
}

const tracesOf = (slug, allergies) => listTraces(find(slug), allergies)

// The words on the tile of a recipe with one version.
const tileOf = (slug, allergies) => signOf(find(slug), [find(slug)], allergies)?.text ?? ''

test('korma: what can be left out comes first, then the label to read', () => {
  expect(warningsOf('chicken-korma', ['almonds'])).toEqual([
    'Leave out the almond flakes',
    'Read the label of the korma sauce: may have almonds',
  ])
  expect(tracesOf('chicken-korma', ['almonds'])).toEqual([])
  expect(tileOf('chicken-korma', ['almonds'])).toBe(
    'Leave out the almond flakes, read the label: korma sauce',
  )
  expect(tileOf('chicken-korma', ['cashews'])).toBe('Read the label: korma sauce')
  expect(tileOf('chicken-korma', ['milk', 'celery'])).toBe('Has milk')
  expect(tileOf('chicken-korma', ['almonds', 'milk'])).toBe('Has milk, may have more')
})

test('somebody who picked all nuts reads "nuts"', () => {
  expect(warningsOf('chicken-korma', NUTS)).toEqual([
    'Leave out the almond flakes',
    'Read the label of the korma sauce: may have almonds and cashews',
  ])
  expect(tracesOf('chicken-korma', NUTS)).toEqual([
    'Traces of other nuts are possible: korma sauce',
  ])
  expect(tracesOf('vanilla-latte', NUTS)).toEqual([
    'Traces of nuts are possible: bought vanilla syrup',
  ])
})

test('"all nuts" also warns of peanuts', () => {
  expect(warningsOf('dumpling-bake', NUTS).join()).toContain('peanut butter')
})

test('an ingredient that is needed can not be left out, and all allergens show', () => {
  const slug = 'nutty-banana-bread-with-ferrero-rocher'
  expect(warningsOf(slug, ['hazelnuts', 'milk'])).toEqual([
    'Has milk: butter and Ferrero Rochers',
    'Leave out the Ferrero Rochers: hazelnuts',
  ])
  expect(tracesOf(slug, ['hazelnuts', 'milk'])).toEqual([
    'Traces of hazelnuts are possible: walnuts (optional)',
  ])
})

test('bolognese: the milk is only in the cheese on top, and maybe in the sauce', () => {
  expect(warningsOf('bolognese', ['milk'])).toEqual([
    'Leave out the parmesan: milk',
    'Read the label of the tomato sauce: may have milk',
  ])
  expect(tileOf('bolognese', ['milk'])).toBe('Leave out the parmesan, read the label: tomato sauce')
})

test('eggs with sucuk: the tile names the food of the label, so nobody reads the one of the bread', () => {
  expect(tileOf('eggs-with-sucuk', ['wheat'])).toBe('Leave out the bread, read the label: sucuk')
})

test('mini pancakes: the hazelnuts are in the dish, the almonds are only traces', () => {
  expect(warningsOf('mini-pancakes', ['hazelnuts'])).toEqual(['Has hazelnuts: Nutella'])
  expect(tileOf('mini-pancakes', ['hazelnuts'])).toBe('Has hazelnuts')

  expect(warningsOf('mini-pancakes', ['almonds'])).toEqual([])
  expect(tracesOf('mini-pancakes', ['almonds'])).toEqual([
    'Traces of almonds are possible: Nutella, coconut flakes',
  ])
  expect(tileOf('mini-pancakes', ['almonds'])).toBe('')
})

test('a bought syrup: its traces stand on the page of the drink and of the syrup, not on the tile', () => {
  for (const slug of ['vanilla-latte', 'vanilla-syrup']) {
    expect(warningsOf(slug, ['almonds'])).toEqual([])
    expect(tracesOf(slug, ['almonds'])).toEqual([
      'Traces of almonds are possible: bought vanilla syrup',
    ])
    expect(tileOf(slug, ['almonds'])).toBe('')
  }
  expect(tileOf('vanilla-latte', ['milk'])).toBe('Has milk')
})

test('a bought sauce has a label to read, also when the homemade one has nothing', () => {
  expect(warningsOf('mocha', ['soy'])).toContain(
    'Read the label of the bought chocolate sauce: may have soy',
  )
})

test('a food in a linked sauce has its place in the words', () => {
  expect(tracesOf('white-chocolate-mocha', ['almonds'])).toEqual([
    'Traces of almonds are possible: bought white chocolate sauce, white chocolate in the white chocolate sauce',
  ])
})

test('a drink has what its syrup or sauce has', () => {
  expect(warningsOf('blended-caramel-coffee', ['milk'])).toEqual([
    'Has milk: whole milk, caramel sauce and whipping cream',
  ])
})

test('what the homemade sauce has is not also "may have"', () => {
  expect(warningsOf('caramel-sauce', ['milk'])).toEqual(['Has milk: whipping cream and butter'])
})

test('a step with whipped cream and dark chocolate says once that it has milk', () => {
  const step = find('peppermint-mocha').steps.find(({ text }) => text.includes('whipped cream'))
  expect(markOf(step, ['milk'])).toEqual({ level: 'has', text: 'Has milk' })
  expect(markOf(step, ['milk', 'soy']).text).toBe('Has milk, may have soy')
})

test('one that shops do not sell has no label to read', () => {
  expect(find('chai-latte').ingredients.find(({ slug }) => slug).bought).toBe(false)
  expect(warningsOf('chai-latte', ['almonds'])).toEqual([])
  expect(tracesOf('chai-latte', ['almonds'])).toEqual([])
})

test('a dish to serve with it does not count', () => {
  expect(find('slow-cooked-white-beans-with-beef').serveWith).toContain('rice-pilaf')
  expect(warningsOf('rice-pilaf', ['wheat'])).toEqual(['Has wheat: orzo'])
  expect(warningsOf('slow-cooked-white-beans-with-beef', ['wheat'])).toEqual([])
  expect(tracesOf('slow-cooked-white-beans-with-beef', ['wheat'])).toEqual([
    'Traces of wheat are possible: white beans',
  ])
})

test('nothing to warn for says nothing', () => {
  expect(warningsOf('latte', ['almonds'])).toEqual([])
  expect(warningsOf('latte', [])).toEqual([])
  expect(tracesOf('latte', [])).toEqual([])
  expect(signOf(find('latte'), [find('latte')], ['almonds'])).toBeNull()
})

test('the sign on a tile names a kind that it does not open', () => {
  const oat = find('iced-vanilla-shaken-espresso')
  const milk = find('iced-caramel-shaken-espresso')
  expect(signOf(milk, [oat, milk], ['milk']).text).toBe('Has milk')
  expect(signOf(oat, [oat, milk], ['milk']).text).toBe('Some versions have milk')
})

test('more than one label is a number on the tile, and names on the page', () => {
  expect(warningsOf('beef-enchiladas', ['soy'])).toEqual([
    'Read the labels of the tortilla and the taco seasoning: may have soy',
  ])
  expect(tileOf('beef-enchiladas', ['soy'])).toBe('Read 2 labels')
})

// The level is read straight from the ingredients, not with the code of the warnings.
function strongestIn(recipe, id) {
  const hasIt = (list, level) =>
    list.some(({ allergens }) => allergens.some((each) => each.id === id && each.level === level))
  const bought = { allergens: recipe.boughtAllergens }
  const all = [...recipe.ingredients, bought]
  if (hasIt([...recipe.ingredients.filter(({ optional }) => !optional), bought], 'has')) {
    return 'has'
  }
  return ['leave out', 'check', 'trace'].find((level) =>
    hasIt(all, level === 'leave out' ? 'has' : level),
  )
}

test('over the whole book, the tile and the page say the same', () => {
  const TILE_WORDS = {
    has: /^Has /,
    'leave out': /^Leave out /,
    check: /^Read (the label|\d+ labels)/,
  }
  const counts = { has: 0, 'leave out': 0, check: 0, trace: 0 }
  for (const id of ALLERGENS) {
    for (const recipe of recipes) {
      const level = strongestIn(recipe, id)
      const sign = signOf(recipe, [recipe], [id])
      const [worst] = listWarnings(recipe, [id])
      const place = `${recipe.slug}, ${id}`
      if (level === undefined || level === 'trace') {
        expect(sign, place).toBeNull()
        expect(worst, place).toBeUndefined()
        expect(listTraces(recipe, [id]).length, place).toBe(level === 'trace' ? 1 : 0)
      } else {
        expect(sign.level, place).toBe(level)
        expect(sign.text, place).toMatch(TILE_WORDS[level])
        expect(worst.level, place).toBe(level)
      }
      if (level) {
        counts[level] += 1
      }
    }
  }
  expect(Object.values(counts).every((count) => count > 0)).toBe(true)
})

test('over the whole book, each allergen of each ingredient stands on the page', () => {
  for (const id of ALLERGENS) {
    for (const recipe of recipes) {
      const warnings = listWarnings(recipe, [id]).map(({ title, text }) => `${title}: ${text}`)
      const page = [...warnings, ...listTraces(recipe, [id])].join('\n')
      const all = [...recipe.ingredients.flatMap(({ allergens }) => allergens)]
      for (const { source } of [...all, ...recipe.boughtAllergens].filter(
        (each) => each.id === id,
      )) {
        expect(page, `${recipe.slug}, ${id}`).toContain(source)
      }
    }
  }
})
