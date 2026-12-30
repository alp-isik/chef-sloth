// Says if a recipe is vegetarian, from its ingredients and those of the recipes that it links to. The optional ones
// count too, and so does each choice in a line such as "vodka, or chicken stock". The lists of the foods are in
// vegetarianFoods.js.

import { phraseOf, readFoods } from './readFoods.js'
import { CHEESE_WITH_RENNET, NOT_VEGETARIAN, VEGETARIAN } from './vegetarianFoods.js'

const phrasesOf = (names) => new Set(names.map(phraseOf))
const CHEESE = phrasesOf(CHEESE_WITH_RENNET)
const FINE = phrasesOf([...VEGETARIAN, ...CHEESE_WITH_RENNET])
const LISTED = phrasesOf([...VEGETARIAN, ...CHEESE_WITH_RENNET, ...NOT_VEGETARIAN])

const CHEESE_TEXT =
  'Vegetarian? Look for a cheese that says so on its label: many are made with rennet from calves.'
// With the allergens of the cheese, as in every other note.
const CHEESE_NOTE = { text: CHEESE_TEXT, allergens: readFoods(CHEESE_TEXT).allergens }

export function findFoodsNotListed(foods) {
  return foods.filter((food) => !LISTED.has(phraseOf(food)))
}

// The bought one of a syrup counts as well as the homemade one.
function listFoods({ name, bought, ingredients }, recipes) {
  const boughtFoods = bought ? readFoods(name).foods : []
  return ingredients.reduce((foods, { text, slug, linkName }) => {
    if (slug === '') {
      return [...foods, ...readFoods(text).foods]
    }
    const linked = recipes.find((other) => other.slug === slug)
    const around = readFoods(text.replace(linkName, '')).foods
    return [...foods, ...around, ...listFoods(linked, recipes)]
  }, boughtFoods)
}

// Adds `isVegetarian`, and a note for the cheese when it is.
export function withVegetarian(recipe, recipes) {
  const foods = listFoods(recipe, recipes).map(phraseOf)
  const isVegetarian = foods.every((food) => FINE.has(food))
  const hasCheese = foods.some((food) => CHEESE.has(food))
  const notes = isVegetarian && hasCheese ? [CHEESE_NOTE, ...recipe.notes] : recipe.notes
  return { ...recipe, isVegetarian, notes }
}
