// What a person can say that they can not eat, in the order of the page.
// Never rename one: phones keep the name, and a choice that is not found gives no warning.

export const TREE_NUTS = [
  'almonds',
  'hazelnuts',
  'walnuts',
  'cashews',
  'pistachios',
  'pecans',
  'macadamias',
  'Brazil nuts',
  'pine nuts',
]

// Peanuts grow in the ground, but who reads "All nuts" counts on them.
export const NUTS = [...TREE_NUTS, 'peanuts']

export const OTHER_ALLERGENS = [
  'milk',
  'eggs',
  'wheat',
  'fish',
  'shellfish',
  'soy',
  'sesame',
  'mustard',
  'celery',
]

export const ALLERGENS = [...NUTS, ...OTHER_ALLERGENS]

export function hasAllNuts(allergies) {
  return NUTS.every((nut) => allergies.includes(nut))
}
