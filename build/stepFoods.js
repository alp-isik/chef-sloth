// Finds a food that only a step names, such as "Eat it with bread" with no bread in the list. The warnings read
// the ingredients, so what is in that food would give none.
// The notes can name such a food, and get a sign for it: see noteFoods.js.

import { isOilOfList, readFoods } from './readFoods.js'

const STRENGTH = { trace: 1, check: 2, has: 3 }

// Words that look like a food in a step, and are none that has to be in the list.
const NO_FOOD_HERE = {
  // The dish itself, or the tortilla under it.
  'puffy-fried-bread': ['bread'],
  'quick-lahmacun': ['bread'],
  // "No milk."
  'turkish-tea': ['milk'],
}

function strongestOf(ingredients, id) {
  return Math.max(
    0,
    ...ingredients
      .flatMap(({ allergens }) => allergens)
      .filter((allergen) => allergen.id === id)
      .map(({ level }) => STRENGTH[level]),
  )
}

// Returns { step, food } for each one, with the number of the step. Traces do not count, as on the tiles.
export function findFoodsOnlyInSteps({ slug, ingredients, steps }) {
  const isKnown = (food) => isOilOfList(food, ingredients) || NO_FOOD_HERE[slug]?.includes(food)

  return steps.flatMap(({ name, text }, index) => {
    const foods = readFoods(`${name} ${text}`)
      .allergens.filter(({ level }) => level !== 'trace')
      .filter(({ id, level }) => STRENGTH[level] > strongestOf(ingredients, id))
      .map(({ source }) => source)
      .filter((food) => !isKnown(food))
    return [...new Set(foods)].map((food) => ({ step: index + 1, food }))
  })
}
