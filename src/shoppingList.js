// The shopping list: what to buy for the picked dishes, with the same food of two dishes on one line.
// Two foods are the same only when they have the same name. "Butter, melted" is butter too, because the words after the
// comma say what the cook does with it. Anything else that a shop could sell as another thing stays a line of its own.

import { addIngredients, splitIngredient } from './amounts/amounts.js'
import { servingsText } from './amounts/servings.js'

export const SHOPPING_SLUG = 'shopping-list'
export const SHOPPING_TITLE = 'Shopping list'

// It comes from the tap: "water, for the rice", "hot water", "water of 80 °C". Not "cold sparkling water".
const TAP_WATER = /^(?:(?:cold|hot|boiling) )?water\b/

// "pinch(es) of salt" is salt, with no amount worth writing down.
const PINCH_OF = /^(?:a )?pinch(?:\(es\))? (?:of )?/

// What the cook does with it, at the end of the name.
const COOKS_WORDS =
  /, (?:for [^,()]+|to dip|melted|chopped|whipped|sliced|crushed|in thin slices|cold)$/

// The same food under two names in the recipes: the first one becomes the second one.
export const SAME_FOOD = {
  'baking soda': 'baking soda (natron)',
  bananas: 'banana(s)',
  'black tea bags': 'black tea bag(s)',
  breadcrumbs: 'breadcrumbs (strøkavring)',
  'chicken thigh fillet': 'chicken thighs, no bone and no skin (lårfilet)',
  'chicken thighs, no skin or bone (lårfilet)': 'chicken thighs, no bone and no skin (lårfilet)',
  'chili flakes (pul biber)': 'pul biber (Turkish chili flakes)',
  'cinnamon stick': 'cinnamon stick(s)',
  'cinnamon sticks': 'cinnamon stick(s)',
  'cocoa powder': 'cocoa powder, unsweetened',
  'cold whipping cream': 'whipping cream (kremfløte)',
  'cold whole milk': 'whole milk',
  cumin: 'ground cumin',
  'dried tomatoes in oil, from a jar': 'dried tomatoes in oil',
  egg: 'egg(s)',
  eggs: 'egg(s)',
  'fresh chives': 'fresh chives (gressløk)',
  'garlic cloves': 'garlic clove(s)',
  'grated cheddar': 'cheddar, grated',
  'grated parmesan': 'parmesan, grated',
  'hot chicken stock': 'chicken stock',
  'minced beef, not the lean one': 'minced beef, not a lean one',
  oregano: 'dried oregano',
  'red pepper paste, mild (tatlı biber salçası)':
    'Turkish red pepper paste, mild (tatlı biber salçası)',
  'soft butter': 'butter',
  'sour cream': 'sour cream (rømme)',
  sumac: 'sumac (sumak)',
  tomatoes: 'tomato(es)',
  'unsweetened cocoa powder': 'cocoa powder, unsweetened',
  'whipping cream': 'whipping cream (kremfløte)',
}

export function nameInShop(food) {
  const name = food.replace(PINCH_OF, '').replace(COOKS_WORDS, '')
  return SAME_FOOD[name] ?? name
}

const PART_SEPARATOR = '|'

// Another number of servings is another amount to buy, so it is another part, and its line loses the tick.
const partId = ({ recipe, servings }, text) => [recipe.slug, servings, text].join(PART_SEPARATOR)

// The id of a line that a person wrote.
export const ownId = (text) => `own|${text}`

export function withoutTicksOf(slug, ticked) {
  return ticked.filter((id) => !id.startsWith(slug + PART_SEPARATOR))
}

// `dishes` are { recipe, servings }, with null for a recipe that is not made in servings.
// Returns the lines of the list: { key, amount, name, slug, optional, bought, allergens, parts }. `parts` has an id for
// each ingredient in the line: a line is ticked when all of them are, so a dish that comes later brings it back.
export function listToBuy(dishes) {
  const slugs = dishes.map(({ recipe }) => recipe.slug)
  const items = dishes.flatMap((dish) =>
    dish.recipe.ingredients.map((ingredient) => {
      const { amount, food } = splitIngredient(ingredient.text)
      return {
        ingredient,
        food: nameInShop(food),
        amount: PINCH_OF.test(food) ? null : amount,
        factor: dish.servings ? dish.servings / dish.recipe.servings : 1,
        id: partId(dish, ingredient.text),
      }
    }),
  )
  const needed = items.filter(
    // Who makes the syrup too buys what goes in it, not the syrup.
    ({ food, ingredient }) => !TAP_WATER.test(food) && !slugs.includes(ingredient.slug),
  )
  const lines = Map.groupBy(needed, ({ food, ingredient }) => `${food} ${ingredient.slug}`)
  const list = [...lines].map(([key, same]) => {
    const [{ food, ingredient }] = same
    return {
      key,
      ...addIngredients(food, same),
      slug: ingredient.slug,
      optional: same.every((item) => item.ingredient.optional),
      bought: Boolean(ingredient.bought),
      allergens: same.flatMap((item) => item.ingredient.allergens),
      parts: same.map(({ id }) => id),
    }
  })
  // As on a recipe, what can be left out stands last.
  return list.sort((a, b) => Number(a.optional) - Number(b.optional))
}

export function amountOfDish({ recipe, servings }) {
  return servings ? servingsText(servings) : recipe.makes
}

// What goes in a chat: what is still to buy. It says nothing about allergies, because those stay on the phone.
export function writeListText({ dishes, lines, own }) {
  const names = dishes.map((dish) => `${dish.recipe.name} (${amountOfDish(dish)})`)
  const foods = lines.map(({ amount, name, optional }) =>
    [amount, name, optional && '(optional)'].filter(Boolean).join(' '),
  )
  return [
    SHOPPING_TITLE,
    ...(names.length > 0 ? [`For ${names.join(', ')}`] : []),
    '',
    ...[...foods, ...own].map((text) => `- ${text}`),
  ].join('\n')
}
