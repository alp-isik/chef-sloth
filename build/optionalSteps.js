// Matches the optional ingredients with the part of a step that a cook can skip:
// "With almonds: put 2 tbsp almond flakes on top."

import { scaleIngredient } from '../src/amounts/amounts.js'
import { wordKey } from './stepAmounts.js'

const WITH_PART = /\bWith ([^.:]+):/g

function wordsOf(text) {
  return text
    .split(/[\s,]+/)
    .filter((word) => word.length > 2)
    .map(wordKey)
}

function findOptionalsIn(text, ingredients) {
  const named = [...text.matchAll(WITH_PART)].flatMap(([, words]) => wordsOf(words))
  return ingredients.filter(
    (ingredient) =>
      ingredient.optional &&
      wordsOf(scaleIngredient(ingredient.text, 1).name).some((word) => named.includes(word)),
  )
}

export function findOptionalsNotInSteps(ingredients, steps) {
  const inSteps = steps.flatMap(({ text }) => findOptionalsIn(text, ingredients))
  return ingredients.filter((ingredient) => ingredient.optional && !inSteps.includes(ingredient))
}

// Gives each step the allergens of the optional ingredients that go in there.
export function withOptionalAllergens({ steps, ingredients }) {
  return steps.map((step) => ({
    ...step,
    allergens: findOptionalsIn(step.text, ingredients).flatMap(({ allergens }) => allergens),
  }))
}
