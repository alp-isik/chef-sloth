// An ingredient with a recipe of its own, such as a syrup, takes over the allergens of that recipe.
// One that shops sell too also takes over what the label of a bought one can say.
// "Serve with" is not an ingredient, so it gives nothing.

import { readFoods } from './readFoods.js'

// The links that lead back to a recipe on the way, as slugs, or null. Such a circle has no end.
export function findCircle(recipe, recipes, path = []) {
  if (path.includes(recipe.slug)) {
    return [...path, recipe.slug]
  }
  for (const { slug } of recipe.ingredients) {
    const linked = recipes.find((other) => other.slug === slug)
    const circle = linked && findCircle(linked, recipes, [...path, recipe.slug])
    if (circle) {
      return circle
    }
  }
  return null
}

function takeOver({ id, level, source }, linkName) {
  // The label to read is on the food inside: "white chocolate in the white chocolate sauce".
  return { id, level, source: level === 'has' ? linkName : `${source} in the ${linkName}` }
}

// What a bought one can have, without what the homemade one has anyway.
function findBoughtAllergens({ name, bought }, homemade) {
  if (!bought) {
    return []
  }
  const inHomemade = homemade.filter(({ level }) => level === 'has').map(({ id }) => id)
  return readFoods(name)
    .allergens.filter(({ id }) => !inHomemade.includes(id))
    .map((allergen) => ({ ...allergen, source: `bought ${name.toLowerCase()}` }))
}

export function withLinkedAllergens(recipe, recipes) {
  const ingredients = recipe.ingredients.map(({ linkName, ...ingredient }) => {
    if (ingredient.slug === '') {
      return ingredient
    }
    const linked = recipes.find(({ slug }) => slug === ingredient.slug)
    const { ingredients: inside, boughtAllergens } = withLinkedAllergens(linked, recipes)
    const taken = inside
      .flatMap(({ allergens }) => allergens)
      .map((allergen) => takeOver(allergen, linkName))
    return {
      ...ingredient,
      bought: linked.bought,
      allergens: [...ingredient.allergens, ...boughtAllergens, ...taken],
    }
  })
  const homemade = ingredients.flatMap(({ allergens }) => allergens)
  return { ...recipe, ingredients, boughtAllergens: findBoughtAllergens(recipe, homemade) }
}
