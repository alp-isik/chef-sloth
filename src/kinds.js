// The kinds of recipes, the kitchens of the dishes and the groups of the drinks, in the order of the page.
// A recipe file names its kind, and a dish or a drink also names its "group". The group of a dish is its kitchen.
// The filters of the list are made of them, see filters.js.

export const KINDS = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'dish', label: 'Dishes' },
  { value: 'dessert', label: 'Desserts' },
  { value: 'drink', label: 'Drinks' },
]

const SYRUPS = 'Syrups and sauces'

const DRINK_GROUPS = ['Coffee', 'Matcha and tea', 'Treats', SYRUPS]

// The kinds that name a group in their files.
export const GROUPS = {
  dish: [
    'Turkish',
    'Italian',
    'Greek and Lebanese',
    'Indian',
    'Asian',
    'Mexican',
    'American',
    'Northern European',
  ],
  drink: DRINK_GROUPS,
}

// The versions of a drink that share one page, in the order of their buttons. The first one opens first.
export const DRINK_CHOICES = ['Hot', 'Iced', 'Strawberry']
export const FLAVORS = [
  'Plain',
  'Brown sugar',
  'White mocha',
  'Vanilla',
  'Vanilla cream',
  'Gingerbread',
  'Pumpkin spice',
  'Dark',
  'White',
  'Peppermint',
  'Caramel',
  'Mocha',
  'Mango',
  'Strawberry',
  'Strawberry coconut',
  'Lemon',
  'Peach',
  'Salted caramel',
]

export function kindLabel(kind) {
  return KINDS.find(({ value }) => value === kind).label
}

export function isSyrup({ group }) {
  return group === SYRUPS
}

const kindOrder = KINDS.map(({ value }) => value)

// The order of the tiles: recipes with a picture first, and then as the kinds and the groups of the drinks stand
// above. The kitchens are mixed in what a search finds, and splitInParts() in filters.js gives each one its place in
// the list.
export function sortForWall(recipes) {
  return recipes.toSorted(
    (a, b) =>
      Number(b.picture !== '') - Number(a.picture !== '') ||
      kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind) ||
      DRINK_GROUPS.indexOf(a.group) - DRINK_GROUPS.indexOf(b.group),
  )
}
