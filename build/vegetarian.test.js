import { describe, expect, test } from 'vitest'
import { NAME_GROUPS, OTHER_WORDS } from './foodAllergens.js'
import { phraseOf, readFoods } from './readFoods.js'
import { readRecipes } from './readRecipes.js'
import { findFoodsNotListed, withVegetarian } from './vegetarian.js'
import { CHEESE_WITH_RENNET, NOT_VEGETARIAN, VEGETARIAN } from './vegetarianFoods.js'

function recipeOf(slug, lines, bought = false) {
  const ingredients = lines.map((line) => {
    const [, linkName = '', linkSlug = ''] = line.match(/\[(.+)\]\((.+)\)/) ?? []
    return { text: line.replace(/\[(.+)\]\(.+\)/, '$1'), slug: linkSlug, linkName }
  })
  return { slug, name: slug.replaceAll('-', ' '), bought, ingredients, notes: [] }
}

const isVegetarian = (lines, others = []) => {
  const recipe = recipeOf('dish', lines)
  return withVegetarian(recipe, [recipe, ...others]).isVegetarian
}

describe('the lists of foods', () => {
  const listed = [...VEGETARIAN, ...CHEESE_WITH_RENNET, ...NOT_VEGETARIAN]

  test('every food of the allergy table is in one of them, and only once', () => {
    const foods = NAME_GROUPS.filter((names) => names !== OTHER_WORDS).flat()
    expect(findFoodsNotListed(foods)).toEqual([])
    const once = (names) => names.map((name) => name.toLowerCase()).sort()
    expect(once(listed)).toEqual(once(foods))
    // "tomato" and "tomatoes" are one name to the code, so both must say the same.
    const no = new Set(NOT_VEGETARIAN.map(phraseOf))
    const yes = [...VEGETARIAN, ...CHEESE_WITH_RENNET].filter((name) => no.has(phraseOf(name)))
    expect(yes).toEqual([])
  })

  test('no food that has fish or shellfish, or may have it on the label, is vegetarian', () => {
    const withFish = listed.filter((name) =>
      readFoods(name).allergens.some(
        ({ id, level }) => ['fish', 'shellfish'].includes(id) && level !== 'trace',
      ),
    )
    expect(NOT_VEGETARIAN).toEqual(expect.arrayContaining(withFish))
  })
})

test.each([
  [['400 g penne', '200 ml whipping cream', '2 egg(s)'], true],
  [['200 ml vegetable stock'], true],
  [['400 g minced beef'], false],
  [['900 ml hot chicken stock'], false],
  [['200 ml stock'], false],
  // Both names are of one entry in the allergy table, and the second one counts too.
  [['200 ml vegetable stock or chicken stock'], false],
  [['80 ml vodka, or chicken stock'], false],
  [['1 tsp Worcestershire sauce'], false],
  [['1 tbsp fish sauce'], false],
  [['150 g olives, black and green'], false],
  [['150 g olives with the stone in, black and green'], true],
  [['4 slice(s) of bread', '80 g sucuk, in thin slices'], false],
])('%s: %s', (lines, expected) => {
  expect(isVegetarian(lines)).toBe(expected)
})

describe('a recipe with a link', () => {
  const gravy = recipeOf('gravy', ['200 ml beef stock', '1 tbsp flour'])
  const pie = recipeOf('pie-sauce', ['200 ml [gravy](gravy)'])
  const syrup = recipeOf('vanilla-syrup', ['200 g sugar'], true)

  test('meat in the linked sauce counts, also two links away', () => {
    expect(isVegetarian(['1 kg potatoes', '200 ml [gravy](gravy)'], [gravy])).toBe(false)
    expect(isVegetarian(['200 ml [pie sauce](pie-sauce)'], [pie, gravy])).toBe(false)
  })

  test('a linked syrup without meat is fine, and the words around the link count', () => {
    expect(isVegetarian(['1 tbsp [vanilla syrup](vanilla-syrup)'], [syrup])).toBe(true)
    expect(isVegetarian(['1 tbsp [vanilla syrup](vanilla-syrup) and bacon'], [syrup])).toBe(false)
  })

  test('the bought one counts too', () => {
    const sauce = recipeOf('BBQ-sauce', ['200 g sugar'], true)
    expect(isVegetarian(['1 tbsp [BBQ sauce](BBQ-sauce)'], [sauce])).toBe(false)
  })
})

test('the page says to look for a vegetarian cheese, and only when the rest is vegetarian', () => {
  const notesOf = (lines) => {
    const recipe = recipeOf('dish', lines)
    return withVegetarian(recipe, [recipe]).notes.map(({ text }) => text)
  }
  expect(notesOf(['400 g penne', '50 g parmesan'])).toEqual([
    expect.stringContaining('Look for a cheese that says so on its label'),
  ])
  expect(notesOf(['400 g minced beef', '50 g parmesan'])).toEqual([])
  expect(notesOf(['400 g penne'])).toEqual([])
})

describe('the book', () => {
  const recipes = readRecipes('recipes')
  const vegetarian = recipes.filter((recipe) => recipe.isVegetarian)
  const slugs = vegetarian.map(({ slug }) => slug)

  test('has dishes of both kinds', () => {
    expect(slugs).toEqual(
      expect.arrayContaining([
        'red-lentil-soup',
        'creamy-tomato-chickpeas',
        'red-lentil-dal',
        'chickpea-curry',
        'feta-borek',
        'turkish-breakfast',
      ]),
    )
    // The sausage is optional, the fish is in the sriracha too, and the stock is only the second choice.
    for (const slug of ['pressed-cheese-toast', 'lime-fish-tacos', 'pink-vodka-pasta']) {
      expect(slugs).not.toContain(slug)
    }
  })

  test('a recipe with the tag "vegan" or "no meat" is vegetarian', () => {
    const tagged = recipes.filter(({ tags }) => tags.includes('vegan') || tags.includes('no meat'))
    expect(tagged.length).toBeGreaterThan(0)
    expect(slugs).toEqual(expect.arrayContaining(tagged.map(({ slug }) => slug)))
  })

  // Written by hand in each file, so it is held against the ingredients.
  test('a recipe with the tag "vegan" has no milk, egg or honey', () => {
    for (const { slug, tags, ingredients } of recipes) {
      if (!tags.includes('vegan')) {
        continue
      }
      const { foods, allergens } = readFoods(ingredients.map(({ text }) => text).join(', '))
      const inIt = allergens.filter(({ level }) => level === 'has').map(({ id }) => id)
      expect(inIt, slug).not.toContain('milk')
      expect(inIt, slug).not.toContain('eggs')
      expect(foods, slug).not.toContain('honey')
    }
  })

  // "Stock" in a step is the one of the ingredients.
  test('no step of a vegetarian recipe names meat or fish', () => {
    for (const { slug, steps } of vegetarian) {
      const foods = steps.flatMap(({ name, text }) => readFoods(`${name} ${text}`).foods)
      const wrong = foods.filter((food) => food !== 'stock' && NOT_VEGETARIAN.includes(food))
      expect(wrong, slug).toEqual([])
    }
  })
})

test('a food that is in none of the lists is found', () => {
  expect(findFoodsNotListed(['milk', 'tempeh'])).toEqual(['tempeh'])
})
