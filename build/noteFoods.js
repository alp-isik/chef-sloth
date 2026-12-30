// Finds the foods that a note names, such as "Tuna works in place of the chicken", with their allergens. The page
// gives such a note the sign of an ingredient.
// A food that is not in foodAllergens.js gives no sign, and the build does not stop at it: a note is full of
// words that are no food. So look a new food up when you write a note.

import { NUTS } from '../src/allergens.js'
import { isOilOfList, readFoods } from './readFoods.js'

// Foods in a note that nobody eats with the dish, by the name in the table ("eggs" for "egg").
const NO_FOOD_HERE = {
  // "It holds without the egg too."
  kofte: ['eggs'],
  // "Overmix = tough bread": the bread is the dish itself.
  'nutty-banana-bread-with-ferrero-rocher': ['bread'],
  // The wrong one: "Caramel sauce is too thin."
  'banoffee-pie': ['caramel sauce'],
  'caramel-slice': ['caramel sauce'],
  // The shelf in the shop: "with the ice cream toppings".
  'salted-caramel-hot-chocolate': ['ice cream'],
  // "Read the label of the breadcrumbs when you can not have milk or egg."
  fiskegrateng: ['milk', 'eggs'],
  // "No bacon? Fried mushrooms are good too."
  'loaded-fries': ['bacon'],
}

// "Allergic to nuts? Read the label of the pesto: many have cashews" is the warning itself.
const NUT_HINT = 'Allergic to nuts?'

export function readNote(text, slug, ingredients) {
  const isHint = (id) => text.startsWith(NUT_HINT) && NUTS.includes(id)
  const allergens = readFoods(text).allergens.filter(
    ({ id, source }) =>
      !isHint(id) && !isOilOfList(source, ingredients) && !NO_FOOD_HERE[slug]?.includes(source),
  )
  return { text, allergens }
}
