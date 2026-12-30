// What to tell a person about a recipe, from what they can not eat. The build puts the allergens on each
// ingredient, each with a level:
// - "has": it is in the food itself.
// - "check": a bought product where it is often a real ingredient, so the label decides.
// - "trace": only what can get in where the food is grown or packed.
// The tile, the page and "Just pick for me" all say what listWarnings() finds, so they never disagree.
// No warning is only that: never write that a recipe is safe or free of something.

import { hasAllNuts, NUTS, TREE_NUTS } from './allergens.js'
import { joinWords, startWithCapital } from './words.js'

function unique(values) {
  return [...new Set(values)]
}

const MOST_NUT_NAMES = 4

// Somebody who picked all nuts reads "nuts", not a line with ten names. A few nuts keep their names.
function namesOf(ids, allergies) {
  const nuts = ids.filter((id) => NUTS.includes(id))
  if (!hasAllNuts(allergies) || nuts.length <= MOST_NUT_NAMES) {
    return ids
  }
  const word = TREE_NUTS.every((nut) => nuts.includes(nut)) ? 'nuts' : 'other nuts'
  return [word, ...ids.filter((id) => !NUTS.includes(id))]
}

// Which allergies of the person this ingredient has at this level.
function idsOf({ allergens }, level, allergies) {
  return allergies.filter((id) => allergens.some((each) => each.id === id && each.level === level))
}

// The foods in this ingredient that bring them, such as "almond flakes".
function sourcesOf({ allergens }, level, ids) {
  const found = allergens.filter((each) => each.level === level && ids.includes(each.id))
  return unique(found.map(({ source }) => source))
}

// What can bring an allergen into a recipe: its ingredients, and a bought one in place of the homemade one.
function foodsOf({ ingredients, boughtAllergens }) {
  return [...ingredients, { optional: false, allergens: boughtAllergens }]
}

// What the person can not eat and what is in the dish itself, so leaving out an optional ingredient does not help.
export function listInTheDish(recipe, allergies) {
  const needed = foodsOf(recipe).filter(({ optional }) => !optional)
  return allergies.filter((id) => needed.some((each) => idsOf(each, 'has', [id]).length > 0))
}

// The recipes with nothing in the dish itself that the person can not eat. Some can still have a warning.
export function listFitting(recipes, allergies) {
  return recipes.filter((recipe) => listInTheDish(recipe, allergies).length === 0)
}

// What each ingredient has at this level, put together when it is the same: [{ ids, sources }].
function groupSources(ingredients, level, allergies) {
  const groups = new Map()
  for (const ingredient of ingredients) {
    const ids = idsOf(ingredient, level, allergies)
    if (ids.length === 0) {
      continue
    }
    const key = ids.join()
    const sources = sourcesOf(ingredient, level, ids).map((source) =>
      ingredient.optional ? `${source} (optional)` : source,
    )
    groups.set(key, { ids, sources: unique([...(groups.get(key)?.sources ?? []), ...sources]) })
  }
  return [...groups.values()]
}

// What the person avoids by leaving out this optional ingredient: it is not in the rest of the dish.
function idsToLeaveOut(ingredient, inTheDish, allergies) {
  if (!ingredient.optional) {
    return []
  }
  return idsOf(ingredient, 'has', allergies).filter((id) => !inTheDish.includes(id))
}

// The foods that stay in the dish of this person. Who leaves one out has no label to read, and no traces.
function listKeptFoods(recipe, allergies) {
  const inTheDish = listInTheDish(recipe, allergies)
  return foodsOf(recipe).filter((food) => idsToLeaveOut(food, inTheDish, allergies).length === 0)
}

// The warnings above the ingredients, the worst first: what is in the dish, what can be left out, and which labels
// to read. Each one is { level, ids, sources, title, text }, with the level "has", "leave out" or "check".
export function listWarnings(recipe, allergies) {
  const ingredients = foodsOf(recipe)
  const inTheDish = listInTheDish(recipe, allergies)

  const has = inTheDish.map((id) => {
    const sources = unique(ingredients.flatMap((each) => sourcesOf(each, 'has', [id])))
    return { level: 'has', ids: [id], sources, title: `Has ${id}`, text: joinWords(sources) }
  })

  const leaveOut = ingredients
    .map((ingredient) => ({ ingredient, ids: idsToLeaveOut(ingredient, inTheDish, allergies) }))
    .filter(({ ids }) => ids.length > 0)
    .map(({ ingredient, ids }) => {
      const sources = sourcesOf(ingredient, 'has', ids)
      const food = joinWords(sources)
      // "Leave out the almond flakes" says already what is in them.
      const unsaid = ids.filter((id) => !food.includes(id.replace(/s$/, '')))
      const title = `Leave out the ${food}`
      return { level: 'leave out', ids, sources, title, text: joinWords(unsaid) }
    })

  const kept = listKeptFoods(recipe, allergies)
  const check = groupSources(kept, 'check', allergies).map(({ ids, sources }) => {
    const label = sources.length > 1 ? 'labels' : 'label'
    const title = `Read the ${label} of ${joinWords(sources.map((source) => `the ${source}`))}`
    const text = `may have ${joinWords(namesOf(ids, allergies))}`
    return { level: 'check', ids, sources, title, text }
  })
  return [...has, ...leaveOut, ...check]
}

// The quiet lines under the warnings, such as "Traces of almonds are possible: oat drink, cocoa powder".
export function listTraces(recipe, allergies) {
  return groupSources(listKeptFoods(recipe, allergies), 'trace', allergies).map(
    ({ ids, sources }) =>
      `Traces of ${joinWords(namesOf(ids, allergies))} are possible: ${sources.join(', ')}`,
  )
}

// The words at one ingredient, step or note as { level, text }, or null when there is nothing to say. Traces stand
// above the list.
export function markOf(ingredient, allergies) {
  const has = idsOf(ingredient, 'has', allergies)
  // A step or a note can name two foods: one that has milk, and one that may have it.
  const check = idsOf(ingredient, 'check', allergies).filter((id) => !has.includes(id))
  const words = [
    has.length > 0 && `has ${joinWords(has)}`,
    check.length > 0 && `may have ${joinWords(namesOf(check, allergies))}`,
  ]
  const text = words.filter(Boolean).join(', ')
  if (text === '') {
    return null
  }
  return { level: has.length > 0 ? 'has' : 'check', text: startWithCapital(text) }
}

// The sign on a tile as { level, text }, or null: the worst of what the page says. Traces give no sign.
// `versions` are all recipes of the tile, `shown` is the one that it opens.
export function signOf(shown, versions, allergies) {
  const idsIn = (warnings) => allergies.filter((id) => warnings.some(({ ids }) => ids.includes(id)))
  const words = (ids) => joinWords(namesOf(ids, allergies))

  const warnings = listWarnings(shown, allergies)
  const inTheDish = listInTheDish(shown, allergies)
  if (inTheDish.length > 0) {
    const hasMore = idsIn(warnings).length > inTheDish.length
    return { level: 'has', text: `Has ${words(inTheDish)}${hasMore ? ', may have more' : ''}` }
  }
  const inOthers = allergies.filter((id) =>
    versions.some((recipe) => listInTheDish(recipe, [id]).length > 0),
  )
  if (inOthers.length > 0) {
    return { level: 'leave out', text: `Some versions have ${words(inOthers)}` }
  }
  const sourcesAt = (level) =>
    unique(warnings.filter((each) => each.level === level).flatMap(({ sources }) => sources))
  const leaveOut = sourcesAt('leave out')
  const labels = sourcesAt('check')
  const read = labels.length === 1 ? `read the label: ${labels[0]}` : `read ${labels.length} labels`
  if (leaveOut.length > 0) {
    const more = labels.length > 0 ? `, ${read}` : ''
    return { level: 'leave out', text: `Leave out the ${joinWords(leaveOut)}${more}` }
  }
  if (labels.length > 0) {
    return { level: 'check', text: startWithCapital(read) }
  }
  const inOtherLabels = idsIn(versions.flatMap((recipe) => listWarnings(recipe, allergies)))
  return inOtherLabels.length > 0
    ? { level: 'check', text: `Some versions may have ${words(inOtherLabels)}` }
    : null
}

// "milk or eggs", for the line about the recipes that are not in the list.
export function eitherOf(ids, allergies) {
  return joinWords(namesOf(ids, allergies), 'or')
}
