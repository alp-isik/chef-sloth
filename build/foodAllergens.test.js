import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { NAME_GROUPS } from './foodAllergens.js'
import { parseRecipe } from './parseRecipe.js'
import { phraseOf, readFoods } from './readFoods.js'

function idsOf(text, level) {
  return readFoods(text)
    .allergens.filter((allergen) => allergen.level === level)
    .map(({ id }) => id)
    .sort()
}

describe('the names in the table', () => {
  const doublesIn = (list) => list.filter((name, index) => list.indexOf(name) !== index)

  // Of two entries with the same name, only the last one would count.
  test('each one stands there once', () => {
    expect(doublesIn(NAME_GROUPS.flat().map((name) => name.toLowerCase()))).toEqual([])
  })

  // "tortilla" and "tortillas" are the same name to the table, so both must be in one entry.
  test('one and more of a food are in the same entry', () => {
    const phrases = NAME_GROUPS.flatMap((names) => [...new Set(names.map(phraseOf))])
    expect(doublesIn(phrases)).toEqual([])
  })
})

describe('what is in a food', () => {
  test.each([
    ['2 tbsp almond flakes', ['almonds']],
    ['~40 g walnuts', ['walnuts']],
    ['4-5 Ferrero Rochers', ['hazelnuts', 'milk', 'soy', 'wheat']],
    ['2 tbsp Nutella', ['hazelnuts', 'milk', 'soy']],
    ['230 ml whole milk', ['milk']],
    ['30 ml whipping cream, whipped', ['milk']],
    ['200 g feta, one block', ['milk']],
    ['200 g thick yoghurt', ['milk']],
    ['8 slice(s) of cheddar', ['milk']],
    ['parmesan, grated', ['milk']],
    ['1 jar(s) of green pesto (one is about 190 g)', ['milk']],
    ['2 eggs', ['eggs']],
    ['100 g mayonnaise', ['eggs', 'mustard']],
    ['60 g orzo', ['wheat']],
    // Bought, in a recipe with no link to the homemade one.
    ['300 ml caramel sauce', ['milk']],
    ['400 g thick caramel', ['milk']],
    ['250 g ladyfingers, the dry ones', ['eggs', 'wheat']],
    ['2 celery stick(s)', ['celery']],
    ['600 g cod fillet, without skin and bones', ['fish']],
    ['350 g short pasta', ['wheat']],
    ['8 small tortilla(s) (about 15 cm)', ['wheat']],
    ['60 g panko', ['wheat']],
    ['1 tbsp dark soy sauce', ['soy', 'wheat']],
    ['1 tbsp fish sauce', ['fish']],
    ['1 tsp Worcestershire sauce', ['fish']],
    ['2 tbsp oyster sauce', ['shellfish']],
    ['200 g white chocolate, chopped', ['milk']],
    // A comma ends a name: this is no coconut milk, and no corn flour.
    ['the coconut milk, milk and sugar', ['milk']],
    ['sweet potatoes, coconut milk', []],
    ['200 g corn, flour', ['wheat']],
    ['1 1/2 dl milk', ['milk']],
    // The word "milk" or "butter" in a name can be something else.
    ['400 ml coconut milk', []],
    ['100 ml oat milk', []],
    ['100 ml oat drink', []],
    ['2 tbsp peanut butter', ['peanuts']],
    ['200 g rice noodles', []],
    ['1/4 tsp ground nutmeg', []],
    // Two foods in one line count both.
    ['100 g butter and 2 eggs', ['eggs', 'milk']],
  ])('%s', (text, has) => {
    expect(readFoods(text).unknown).toEqual([])
    expect(idsOf(text, 'has')).toEqual(has)
  })
})

test.each([
  ['100 g sour cream (rømme)', 'sour cream'],
  ['300 ml whipping cream (kremfløte), cold', 'whipping cream'],
  ['500 g wide pasta, such as pappardelle or tagliatelle', 'wide pasta'],
])('a food with two names in one line has one source: %s', (text, name) => {
  const sources = readFoods(text).allergens.map(({ source }) => source)
  expect([...new Set(sources)]).toEqual([name])
})

describe('what a label can say', () => {
  // What is often an ingredient, and what is only a trace.
  test.each([
    ['1 jar(s) of korma sauce', ['almonds', 'cashews', 'milk'], ['hazelnuts', 'peanuts']],
    ['1 jar(s) of green pesto', ['cashews', 'eggs', 'pine nuts'], ['peanuts']],
    ['4 tbsp red curry paste', ['fish', 'shellfish', 'soy'], ['almonds', 'peanuts']],
    ['3 tbsp hoisin sauce', ['sesame'], ['almonds', 'peanuts']],
    ['40 g dark chocolate, chopped', ['milk', 'soy'], ['almonds', 'hazelnuts', 'wheat']],
    ['200 g white chocolate, chopped', ['soy'], ['almonds', 'hazelnuts']],
    ['100 g milk chocolate', ['hazelnuts', 'soy'], ['almonds']],
    ['900 ml hot chicken stock', ['celery', 'eggs', 'milk', 'wheat'], ['mustard']],
    ['100 ml oat drink', [], ['almonds', 'soy', 'wheat']],
    ['2 tbsp cocoa powder', [], ['almonds', 'milk']],
    ['30 ml vanilla syrup', [], ['almonds', 'milk', 'peanuts']],
    ['4-5 Ferrero Rochers', [], ['almonds', 'walnuts', 'cashews', 'pecans', 'Brazil nuts']],
    ['2 tbsp Nutella', [], ['almonds', 'walnuts', 'cashews']],
    ['300 ml caramel sauce', ['soy', 'wheat'], ['almonds', 'eggs', 'peanuts']],
    ['1 scoop(s) of vanilla ice cream', ['eggs', 'soy'], ['almonds', 'peanuts', 'wheat']],
    ['100 g olives', ['almonds', 'fish'], []],
    ['150 g olives with the stone in, black and green', [], ['almonds', 'fish']],
    ['120 g bacon', ['celery', 'milk', 'mustard', 'soy', 'wheat'], []],
    ['200 g sucuk', ['milk', 'mustard', 'soy', 'wheat'], ['celery']],
    ['1 tsp sumac (sumak)', ['cashews', 'pistachios'], []],
  ])('%s', (text, check, traces) => {
    expect(idsOf(text, 'check')).toEqual(expect.arrayContaining(check))
    expect(idsOf(text, 'trace')).toEqual(expect.arrayContaining(traces))
  })

  test('an allergen of a food comes once, with its strongest level', () => {
    for (const name of NAME_GROUPS.flat()) {
      const ids = readFoods(name).allergens.map(({ id }) => id)
      expect(ids, name).toEqual([...new Set(ids)])
    }
  })
})

test('no pair of food and allergen that was looked up goes missing', () => {
  const lines = readFileSync(new URL('knownAllergens.txt', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((line) => line !== '' && !line.startsWith('#'))
  expect(lines.length).toBeGreaterThan(50)
  for (const line of lines) {
    const [names, ids] = line.split(': ').map((part) => part.split(', '))
    for (const name of names) {
      const found = readFoods(name).allergens.map(({ id }) => id)
      expect(found, name).toEqual(expect.arrayContaining(ids))
    }
  }
})

describe('a food that nobody looked at', () => {
  const problemsOf = (ingredient) =>
    parseRecipe(
      `# Soup\n\nkind: dish\ngroup: Turkish\nservings: 2\nwork: 5 min\n\n## Ingredients\n\n- ${ingredient}\n\n## Steps\n\n1. Eat it.\n`,
      'soup',
    ).problems

  test.each([
    '100 g tempeh',
    '100 g hazelnut spread',
    // A known word next to it does not hide it.
    '100 g butter cookies',
    '1 tbsp [chili oil](chili-oil), with crushed pralines',
    // Only an amount, with no food.
    '1 jar(s)',
  ])('stops the build, with its line and what to do: %s', (ingredient) => {
    expect(problemsOf(ingredient)).toEqual([
      {
        line: 10,
        message: expect.stringContaining('add its whole name to build/foodAllergens.js'),
      },
    ])
  })
})
